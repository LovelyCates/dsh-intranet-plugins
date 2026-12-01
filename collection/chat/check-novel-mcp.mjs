import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

const entry = fileURLToPath(new URL('./dsh-novel-forge/package/mcp/server.mjs', import.meta.url));
const workspace = await mkdtemp(join(tmpdir(), 'dsh-novel-mcp-'));
const child = spawn(process.execPath, [entry], {
  cwd: workspace,
  env: { NOVEL_FORGE_ROOT: workspace, SystemRoot: process.env.SystemRoot ?? '' },
  stdio: ['pipe', 'pipe', 'pipe'],
  windowsHide: true,
});
const lines = createInterface({ input: child.stdout })[Symbol.asyncIterator]();
const exited = new Promise((resolve, reject) => {
  child.once('error', reject);
  child.once('exit', resolve);
});
let nextId = 0;
const watchdog = setTimeout(() => child.kill(), 15000);
function send(message) {
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', ...message }) + '\n');
}
async function request(method, params = {}) {
  const id = ++nextId;
  send({ id, method, params });
  const { value, done } = await lines.next();
  assert.equal(done, false, 'MCP ended before a reply');
  const response = JSON.parse(value);
  assert.equal(response.id, id);
  assert.ok(!response.error, JSON.stringify(response.error));
  return response.result;
}
async function project(action, book) {
  return request('tools/call', { name: 'novel_project', arguments: { action, book } });
}
try {
  const handshake = await request('initialize', {
    protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'offline-check', version: '1' },
  });
  assert.equal(handshake.serverInfo.name, 'dsh-novel-forge');
  send({ method: 'notifications/initialized' });
  const { tools } = await request('tools/list');
  assert.ok(tools.some(tool => tool.name === 'novel_project'));
  for (const action of ['init', 'status']) {
    const reply = await project(action, 'journal-fixture');
    assert.ok(!reply.isError, reply.content[0].text);
    const record = JSON.parse(reply.content[0].text);
    assert.equal(record.action, action);
    assert.equal(record.book, 'journal-fixture');
  }
  assert.ok((await readdir(workspace)).includes('journal-fixture'));
  const rejected = await project('status', '../outside-fixture');
  assert.equal(rejected.isError, true);
  console.log(JSON.stringify({ server: handshake.serverInfo, tools: tools.length, actions: ['init','status'], invalidBookRejected: true }));
} finally {
  child.stdin.end();
  await exited;
  clearTimeout(watchdog);
  await rm(workspace, { recursive: true, force: true });
}
