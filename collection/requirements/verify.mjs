import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { registerHooks } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { test } from 'node:test';

const root = path.dirname(fileURLToPath(import.meta.url));
const host =
  process.argv[2] ||
  process.env.DSH_HOST_PACKAGE ||
  path.join(process.env.APPDATA || '', 'npm/node_modules/@deepseek-ai/dsh/package.json');
assert.equal(
  JSON.parse(fs.readFileSync(host)).name,
  '@deepseek-ai/dsh',
  'Pass an installed DSH package.json',
);
registerHooks({
  resolve(name, context, next) {
    try {
      return next(name, context);
    } catch (err) {
      if (err.code !== 'ERR_MODULE_NOT_FOUND' || !/^[@a-zA-Z]/.test(name)) throw err;
      return next(name, { ...context, parentURL: pathToFileURL(path.resolve(host)).href });
    }
  },
});
const json = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const load = (f) => import(pathToFileURL(path.join(root, f)).href);
const cards = json(path.join(root, 'cards.json'));
const pkgdirs = fs
  .readdirSync(root, { withFileTypes: true })
  .filter((x) => x.isDirectory() && fs.existsSync(path.join(root, x.name, 'package/package.json')));
assert.equal(cards.length, pkgdirs.length);
assert.equal(new Set(cards.map((c) => c.id)).size, cards.length);
for (const { name: slug } of pkgdirs) {
  const dir = path.join(root, slug, 'package'),
    m = json(path.join(dir, 'package.json')),
    src = json(path.join(root, slug, 'SOURCE.json'));
  test(m.name + ' ' + m.version + ' release metadata, bundle and host entry', async () => {
    assert.ok(cards.some((c) => c.id === m.name && c.use && c.title && c.summary && c.access));
    assert.equal(m.name, src.name);
    assert.equal(m.version, src.version);
    assert.match(src.integrity, /^sha512-/);
    assert.ok(fs.existsSync(path.join(dir, 'LICENSE')));
    assert.ok(fs.existsSync(path.join(dir, m.dsh.bundle.patch)));
    for (const k of ['preinstall', 'install', 'postinstall', 'prepare', 'prepack'])
      assert.equal(m.scripts?.[k], undefined);
    const exp = m.exports?.['.'];
    const ent = (typeof exp === 'string' ? exp : (exp?.import ?? exp?.default)) ?? m.main ?? 'index.js';
    const entry = await import(pathToFileURL(path.join(dir, ent)).href);
    assert.ok(
      typeof entry.apply === 'function' || typeof entry.default?.apply === 'function',
      'entry exports a DSH plugin',
    );
  });
}

test('三阶段技能加载、用户故事和审核资料完整性', async () => {
  const { apply } = await load('dsh-requirement-review/package/src/index.js');
  const seen = new Map();
  let dispose;
  apply({
    effect: (fn) => {
      dispose = fn();
    },
    skills: {
      register: (s) => {
        seen.set(s.name, s);
        return () => seen.delete(s.name);
      },
    },
  });
  assert.equal(seen.size, 3);
  assert.match(seen.get('generate-business-assertions').content, /可观察结果/);
  assert.match(seen.get('test-case-generate').content, /作为【角色】/);
  for (const skill of json(path.join(root, 'dsh-requirement-review/package/skills/registry.json'))
    .skills)
    for (const file of skill.files) {
      const bytes = fs.readFileSync(path.join(root, 'dsh-requirement-review/package/skills', file.path));
      assert.equal(createHash('sha256').update(bytes).digest('hex'), file.sha256);
    }
  dispose();
  assert.equal(seen.size, 0);
});

test('临时工作目录将会话隔离在项目内并拒绝父路径', async () => {
  const { scratchDirectory } = await load('lukstei-dsh-scratch-dir/package/dist/index.js');
  const base = path.resolve('qa-project');
  assert.equal(scratchDirectory(base, 'review-1'), path.join(base, '.agents', 'scratch', 'review-1'));
  assert.equal(scratchDirectory(base, '../outside'), undefined);
});

test('工作流画布解析图定义并约束循环执行次数', async () => {
  const graph = await load('dsh-workflow-canvas/package/lib/graph.js');
  const data = {
    enabled: true,
    nodes: [{ id: 'draft' }, { id: 'review' }],
    edges: [{ source: 'draft', target: 'review' }],
  };
  assert.deepEqual(graph.parsePayload(encodeURIComponent(JSON.stringify(data))), data);
  assert.equal(graph.parsePayload('[]').enabled, false);
  assert.equal(graph.normalizeMaxIterations(100), graph.MAX_LOOP_ITERATIONS);
  assert.equal(graph.normalizeMaxIterations(0), 1);
});

test('调试转录保留事件顺序及正文中的换行', async () => {
  const { serializeEventsToJsonl } = await load('lukstei-dsh-debug/package/dist/index.js');
  const events = [
    { type: 'turn/start', data: { id: 'doc-pass' } },
    { type: 'assistant/message', data: { text: '第一段\n第二段' } },
  ];
  const serialized = serializeEventsToJsonl(events);
  assert.deepEqual(
    serialized
      .trimEnd()
      .split('\n')
      .map((v) => JSON.parse(v)),
    events,
  );
});

test('会话交接的模型选择与中断恢复', async () => {
  const { parseModelArg } = await load('lukstei-dsh-session-handoff/package/dist/index.js');
  assert.deepEqual(parseModelArg('intranet/model-a'), { provider: 'intranet', model: 'model-a' });
  assert.equal(parseModelArg('missing-provider'), undefined);
  const { detectInterjection } = await load('dsh-task-anchor/package/lib/policy.js');
  const message = {
    role: 'user',
    source: { kind: 'user' },
    content: [{ type: 'text', text: '请保留原定的审批范围' }],
  };
  assert.equal(detectInterjection({ step: 1, messages: [message] }), false);
  assert.equal(detectInterjection({ step: 2, messages: [message] }), true);
});

test('技能管理器在独立 DSH_HOME 新建本地技能，保留正文并拒绝重名覆盖', async () => {
  const { tmpdir } = await import('node:os');
  const dir = fs.mkdtempSync(path.join(tmpdir(), 'dsh-skill-manager-qa-'));
  const previous = process.env.DSH_HOME;
  try {
    process.env.DSH_HOME = dir;
    const { createSkill, parseSkillDoc } = await load('michengai-dsh-skills-manager/package/lib/core.js');
    const input = { name: 'proofread-release', description: '校核版本说明', body: '复核版本号、变更范围与负责人。' };
    const created = await createSkill(input);
    assert.equal(created.name, input.name);
    assert.equal(created.path, path.join(dir, 'skills', input.name, 'SKILL.md'));
    const parsed = parseSkillDoc(fs.readFileSync(created.path, 'utf8'));
    assert.equal(parsed.map.name, input.name);
    assert.equal(parsed.body.trim(), input.body);
    assert.equal((await createSkill({ ...input, body: '重复提交' })).code, 'error.create.conflict');
  } finally {
    if (previous === undefined) delete process.env.DSH_HOME;
    else process.env.DSH_HOME = previous;
    assert.equal(path.dirname(dir), tmpdir());
    fs.rmSync(dir, { recursive: true });
  }
});

test('公共技能市场保留空结果结构，远程详情、安装或 Git 拉取不能发起连接', async () => {
  const base = 'michengai-dsh-skills-manager/package/lib/';
  const claw = await load(base + 'clawhub-catalog.js');
  const search = await load(base + 'skills-sh-catalog.js');
  const catalog = await load(base + 'catalog-skill.js');
  const git = await load(base + 'repository-git.js');
  assert.deepEqual(await claw.listClawHub(), { items: [], nextCursor: null });
  assert.deepEqual(await claw.searchClawHub('review'), { results: [] });
  assert.deepEqual(await search.searchSkillsSh('review'), { skills: [] });
  for (const method of [catalog.readCatalogSkill, catalog.loadCatalogPackage, git.fetchGitRepository, git.probeGitRemote]) {
    assert.throws(() => method({ name: 'example' }), /远程市场与仓库下载已关闭/);
  }
});

test('归档整理依据闲置天数筛选，保护运行与收藏项，可恢复已归档会话', async () => {
  const { createSessionOrganizer } = await load('michengai-dsh-archive-manager/package/lib/archive-organizer.js');
  const old = new Date(Date.now() - 30 * 86400000).toISOString();
  const archived = new Set();
  const byId = Object.fromEntries(['finished', 'running', 'favorite'].map(id => [id, { id, updatedAt: old }]));
  byId.running.running = true;
  const workspace = () => ({ archivedSessionIds: [...archived] });
  const organize = createSessionOrganizer({
    workspaces: { getSnapshot: workspace }, sessions: { getSnapshot: () => ({ byId }) },
    archive: id => archived.add(id), restore: id => { archived.delete(id); return workspace(); },
    getFavorites: () => ({ favoriteSessionIds: ['favorite'] }), currentSessionId: () => undefined,
  });
  const batch = await organize('archive', ['finished', 'running', 'favorite', 'finished'], { idleDays: 7 });
  assert.deepEqual(batch.succeeded, ['finished']);
  assert.deepEqual(batch.skipped, ['running', 'favorite']);
  assert.deepEqual((await organize('restore', ['finished'])).succeeded, ['finished']);
  assert.deepEqual([...archived], []);
});

