import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { registerHooks } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { test } from 'node:test';

const root = path.dirname(fileURLToPath(import.meta.url));
const manifestPath = process.argv[2] ?? process.env.DSH_HOST_PACKAGE
  ?? (process.env.APPDATA && path.join(process.env.APPDATA, 'npm/node_modules/@deepseek-ai/dsh/package.json'));
assert.ok(manifestPath && existsSync(manifestPath), 'Supply the absolute path of the installed @deepseek-ai/dsh/package.json.');
const hostManifest = pathToFileURL(path.resolve(manifestPath)).href;
const host = JSON.parse(readFileSync(path.resolve(manifestPath), 'utf8'));
assert.equal(host.name, '@deepseek-ai/dsh');
console.log('Testing workflow packages with DSH', host.version, 'and', process.version);

// Reuse the host ESM dependency tree when a published package requests a peer.
// Relative imports must resolve inside the package being tested.
registerHooks({
  resolve(specifier, context, nextResolve) {
    try {
      return nextResolve(specifier, context);
    } catch (error) {
      if (error.code !== 'ERR_MODULE_NOT_FOUND' || !/^[@a-zA-Z]/.test(specifier)) throw error;
      return nextResolve(specifier, { ...context, parentURL: hostManifest });
    }
  },
});

function moduleUnderRoot(relativePath) {
  return import(pathToFileURL(path.join(root, relativePath)).href);
}

function* scriptsIn(directory) {
  for (const item of readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, item.name);
    if (item.isDirectory() && item.name !== 'node_modules') yield* scriptsIn(file);
    if (item.isFile() && /\.(?:js|mjs|cjs)$/.test(item.name)) yield file;
  }
}

for (const item of readdirSync(root, { withFileTypes: true }).filter(item => item.isDirectory())) {
  const directory = path.join(root, item.name, 'package');
  if (!existsSync(path.join(directory, 'package.json'))) continue;
  const manifest = JSON.parse(readFileSync(path.join(directory, 'package.json'), 'utf8'));
  test(manifest.name + '@' + manifest.version + ' manifest, module and JavaScript syntax', async () => {
    const source = JSON.parse(readFileSync(path.join(root, item.name, 'SOURCE.json'), 'utf8'));
    assert.equal(source.name, manifest.name);
    assert.equal(source.version, manifest.version);
    assert.ok(existsSync(path.join(directory, 'LICENSE')));
    assert.ok(existsSync(path.join(directory, manifest.dsh.bundle.patch)));
    for (const hook of ['preinstall', 'install', 'postinstall', 'prepare', 'prepack', 'postpack']) {
      assert.equal(manifest.scripts?.[hook], undefined);
    }
    const rootExport = manifest.exports?.['.'];
    const entry = typeof rootExport === 'string' ? rootExport : rootExport?.default ?? rootExport?.import ?? manifest.main;
    const target = manifest.name === 'dsh-task-planning-preset' ? 'plugins/token-estimator/index.js' : entry;
    assert.equal(typeof target, 'string');
    assert.equal(typeof (await import(pathToFileURL(path.join(directory, target)).href)).apply, 'function');
    for (const file of scriptsIn(directory)) {
      const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
      assert.equal(result.status, 0, file + '\n' + result.stderr);
    }
  });
}

test('skill evaluation aggregates tool failures and rejects a memorized expected output', async () => {
  const { aggregate, scoreSkill } = await moduleUnderRoot('dsh-skill-eval/package/lib/score.js');
  const { reviewSkillEdit } = await moduleUnderRoot('dsh-skill-eval/package/lib/critic.js');
  const stats = aggregate([{ ok: true, window: { toolCalls: 2, errors: 1 } }, { ok: false }]);
  assert.deepEqual([stats.loads, stats.loadOkRate, stats.toolCalls, stats.errRate], [2, 0.5, 2, 0.5]);
  const score = scoreSkill({ stats });
  assert.equal(score.samples, 2);
  assert.equal(score.provisional, true);
  assert.ok(score.total >= 0 && score.total <= 100);
  const review = reviewSkillEdit({ diff: 'Insert the correct answer in the template', hypothesis: 'Improve accuracy' });
  assert.equal(review.verdict, 'reject');
  assert.ok(review.reasons.some(reason => reason.code === 'hardcoded-answer'));
});

test('YAML workflow interpolates a local print step, completes and rejects an empty workflow', async () => {
  const { parseWorkflowDocument, computeStepTransition } = await moduleUnderRoot('lukstei-dsh-yaml-workflow/package/dist/index.js');
  const doc = parseWorkflowDocument('name: release-note\nsteps:\n  - print: "Hello {{args.team}}"');
  const invocation = { resolvedArgs: { team: 'Docs' } };
  const first = computeStepTransition({ doc, invocation, state: { status: 'running', stepIndex: 0 } });
  assert.equal(first.effect.type, 'print');
  assert.equal(first.effect.text, 'Hello Docs');
  const last = computeStepTransition({ doc, invocation, state: first.nextState });
  assert.equal(last.effect.type, 'complete');
  assert.equal(last.nextState.status, 'completed');
  assert.throws(() => parseWorkflowDocument('steps: []'));
});

test('code review handles the worktree scope, structured findings and line links', async () => {
  const { parseTarget, reviewPrompt } = await moduleUnderRoot('michengai-dsh-code-review/package/lib/request.js');
  const { parseReport, renderReport } = await moduleUnderRoot('michengai-dsh-code-review/package/lib/report.js');
  assert.equal(parseTarget('  Check layout  ').instructions, 'Check layout');
  assert.match(await reviewPrompt({ mode: 'worktree' }), /staged, unstaged, and untracked/);
  const report = parseReport(JSON.stringify({
    findings: [{ title: 'Missing date', body: 'The summary omits the report date.', priority: 'P2', file: 'report.ts', line: 7 }],
    overall_correctness: 'patch is incorrect',
    overall_explanation: 'One reporting issue.',
  }));
  assert.equal(report.format, 'structured');
  assert.equal(report.findings[0].priority, 2);
  assert.match(renderReport(report, 'en'), /report\.ts#L7/);
});

test('skill boxes parse frontmatter and workspace groups validate names', async () => {
  const boxes = await moduleUnderRoot('lihuu-dsh-skill-bundle/package/lib/box.js');
  assert.equal(boxes.parseSkillFile('---\nname: report-writing\ndescription: Write a report\n---\nBody').name, 'report-writing');
  const groups = await moduleUnderRoot('lanfeng97-dsh-skill-groups/package/lib/groups.js');
  assert.ok(groups.isValidGroupName('产品文档'));
  assert.equal(groups.isValidGroupName('default'), false);
});
