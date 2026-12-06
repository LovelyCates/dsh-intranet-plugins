import assert from 'node:assert/strict'
import { spawn, execFile } from 'node:child_process'
import { createServer } from 'node:http'
import { mkdtemp, readdir, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { pathToFileURL } from 'node:url'
import { promisify } from 'node:util'

const [anchor, archive] = process.argv.slice(2)
const bin = join(dirname(anchor), 'lib', 'bin.js')
const home = await mkdtemp(join(tmpdir(), 'dsh-internal-minimax-test-'))
const env = { ...process.env, DSH_HOME: home, DSH_TELEMETRY_DISABLED: '1', MINIMAX_TEST_CHAT_KEY: 'test-chat-token' }
const run = promisify(execFile)
const imageCalls = []
const approvalLog = join(home, 'approval.jsonl')
const png = 'iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAACLSURBVHhe7dAxAQAgEIDAT2cwM30/3akAwy2MzLn7zIbBpgEMNg1gsGkAg00DGGwawGDTAAabBjDYNIDBpgEMNg1gsGkAg00DGGwawGDTAAabBjDYNIDBpgEMNg1gsGkAg00DGGwawGDTAAabBjDYNIDBpgEMNg1gsGkAg00DGGwawGDTAAabBjDYfA/yskrScTG5AAAAAElFTkSuQmCC'
const server = createServer(async (request, response) => {
  let text = ''
  for await (const chunk of request) text += chunk
  const body = JSON.parse(text)
  if (request.url === '/v1/image_generation') {
    imageCalls.push({ authorization: request.headers.authorization, ...body })
    response.writeHead(200, { 'Content-Type': 'application/json' })
    response.end(JSON.stringify({ base_resp: { status_code: 0 }, data: { image_base64: [png] } }))
    return
  }
  const tools = body.tools ?? []
  const done = body.messages.some(message => message.role === 'tool') || !tools.some(tool => tool.function?.name === 'generate_minimax_image')
  const delta = done ? { role: 'assistant', content: 'Fixture completed.' } : {
    role: 'assistant',
    tool_calls: [{ index: 0, id: 'call_fixture_minimax', type: 'function', function: {
      name: 'generate_minimax_image', arguments: JSON.stringify({ prompt: '一只蓝色鲸鱼', ratio: '16:9' }),
    } }],
  }
  const chunk = (delta, finish_reason) => ({
    id: 'chat-fixture', object: 'chat.completion.chunk', created: 1, model: 'fixture',
    choices: [{ index: 0, delta, finish_reason }],
  })
  response.writeHead(200, { 'Content-Type': 'text/event-stream' })
  for (const item of [chunk(delta, null), chunk({}, done ? 'stop' : 'tool_calls')]) {
    response.write('data: ' + JSON.stringify(item) + '\n\n')
  }
  response.end('data: [DONE]\n\n')
})
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
const base = 'http://127.0.0.1:' + server.address().port

try {
  for (const profile of ['web', 'headless']) {
    await run(process.execPath, [bin, 'plugin', '--profile', profile, 'add', '--offline',
      '--ignore-scripts', '--config.auto-install-peers=false', '--registry=http://127.0.0.1:1/', archive],
    { env, cwd: home, timeout: 40000, windowsHide: true })
  }
  const gui = spawn(process.execPath, [bin, 'web', '--host', '127.0.0.1', '--port', '0', '--no-open'],
    { env, cwd: home, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] })
  try {
    let output = '', errors = ''
    gui.stdout.on('data', data => { output += data })
    gui.stderr.on('data', data => { errors += data })
    let homeUrl
    for (let attempt = 0; attempt < 60; attempt += 1) {
      homeUrl = output.match(/http:\/\/127\.0\.0\.1:\d+\/\?token=[\w-]+/)?.[0]
      if (homeUrl) break
      if (gui.exitCode !== null) throw new Error(errors.slice(-600))
      await delay(450)
    }
    assert.ok(homeUrl, 'DSH startup timed out')
    const origin = new URL(homeUrl).origin
    const endpoint = origin + '/api/minimax-image-internal/settings'
    assert.equal((await fetch(endpoint)).status, 401)
    const landing = await fetch(homeUrl, { redirect: 'manual' })
    const cookie = landing.headers.getSetCookie().map(line => line.split(';')[0]).join('; ')
    assert.ok(cookie)
    const headers = { Cookie: cookie, Origin: origin, 'Sec-Fetch-Site': 'same-origin' }
    const initial = await (await fetch(endpoint, { headers })).json()
    assert.equal(initial.endpoint, '')
    async function save(e, key) {
      const result = await fetch(endpoint, { method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ endpoint: e, protocol: 'minimax', model: 'team-minimax-v1', key }) })
      assert.ok(result.ok)
      const stored = await result.json()
      assert.ok(!JSON.stringify(stored).includes('fixture-image-key'))
      return stored
    }
    assert.equal((await save(base + '/v1', 'fixture-image-key')).keyConfigured, true)
    assert.equal((await save(base + '/other')).keyConfigured, false)
    assert.equal((await save(base + '/v1')).keyConfigured, true)
    assert.equal(imageCalls.length, 0)
  } finally {
    gui.kill()
  }

  const answerer = join(home, 'answerer.mjs')
  await writeFile(answerer, `
    import { appendFile } from 'node:fs/promises'
    export const name = 'minimax-fixture-approval'
    export function apply(ctx) {
      ctx.on('approval/request', async request => {
        if (request.toolName !== 'generate_minimax_image') throw new Error('Unexpected approval')
        await appendFile(process.env.MINIMAX_TEST_APPROVAL_LOG, process.env.MINIMAX_TEST_APPROVAL + '\\n')
        return process.env.MINIMAX_TEST_APPROVAL === 'allow' ? 'allowed-once' : 'rejected'
      })
    }
  `)
  const patch = join(home, 'fixture.patch.yml')
  await writeFile(patch, JSON.stringify([
    { id: 'session-persistence-jsonl', name: '@deepseek-ai/dsh-session-persistence-jsonl', config: { root: join(home, 'sessions'), compression: 'none' } },
    { id: 'llm-pi-ai', name: '@deepseek-ai/dsh-llm-pi-ai', config: { providers: {
      fixture: { api: 'openai-completions', baseURL: base + '/v1', apiKeyEnv: 'MINIMAX_TEST_CHAT_KEY', models: [{ id: 'fixture' }] },
    } } },
    { id: 'agent-default-model', name: '@deepseek-ai/dsh-agent-default-model', config: { provider: 'fixture', model: 'fixture' } },
    { insert: [{ id: 'fixture-credentials', name: '@deepseek-ai/dsh-credentials-local' },
      { id: 'fixture-approval', name: pathToFileURL(answerer).href }] },
  ]))
  for (const mode of ['deny', 'allow']) {
    const result = await run(process.execPath, [bin, 'headless', '--patch', patch, '--approval-policy', 'ask', '使用内源 MiniMax 生图'],
      { cwd: home, env: { ...env, MINIMAX_TEST_APPROVAL: mode, MINIMAX_TEST_APPROVAL_LOG: approvalLog }, timeout: 40000, windowsHide: true })
    assert.match(result.stdout, /Fixture completed\./)
    assert.equal(imageCalls.length, mode === 'allow' ? 1 : 0)
  }
  assert.deepEqual((await readFile(approvalLog, 'utf8')).trim().split('\n'), ['deny', 'allow'])
  assert.deepEqual(imageCalls, [{ authorization: 'Bearer fixture-image-key', model: 'team-minimax-v1',
    prompt: '一只蓝色鲸鱼', n: 1, aspect_ratio: '16:9', response_format: 'base64' }])
  const sessionFiles = (await readdir(join(home, 'sessions'), { recursive: true })).filter(file => file.endsWith('.jsonl'))
  const logs = await Promise.all(sessionFiles.map(file => readFile(join(home, 'sessions', file), 'utf8')))
  assert.ok(logs.some(log => log.includes('已生成一张图片') && log.includes('minimax-generated-image') && log.includes('attachmentId')),
    'Expected the approved image to be referenced by a native attachment in the session')
  console.log(JSON.stringify({ offlineInstall: true, webSettings: true, deniedRequests: 0, approvedRequests: 1, nativeAttachment: true }))
} finally {
  server.close()
}
