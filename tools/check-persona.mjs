// Trace a synthetic DSH turn at an authenticated, loopback-only model endpoint.
// With DSH_QA_OPENAI_KEY set in the parent only, relay this one test to OpenAI.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import http from 'node:http'
import { randomUUID } from 'node:crypto'
import { spawn } from 'node:child_process'
const [bin, home, output] = process.argv.slice(2).map(p => path.resolve(p))
if (!fs.existsSync(path.join(home,'profiles/headless/node_modules/dsh-fish-mood/package.json'))) throw Error('Use an isolated headless profile with dsh-fish-mood installed')
const token = randomUUID()
const model = 'gpt-6-luna'
const marker = '银鳞工作搭档'
const requestText = '请用一句中文回应这个虚构场景：我的技能回归测试刚刚全部通过，你想说什么？不要调用工具。'
const key = process.env.DSH_QA_OPENAI_KEY
const report = { model, mode:key ? 'live-openai' : 'local-fixture', calls:0 }
const server = http.createServer(async (req,res) => {
  try {
    const apiPath = key ? '/v1/responses' : '/v1/chat/completions'
    if (req.method !== 'POST' || req.url !== apiPath || req.headers.authorization !== 'Bearer ' + token) {res.writeHead(403).end();return}
    const chunks = []
    for await (const chunk of req) chunks.push(chunk)
    const body = JSON.parse(Buffer.concat(chunks))
    const messages = body.input || body.messages
    if (body.model !== model || ++report.calls !== 1 || !JSON.stringify(messages).includes(requestText)) throw Error('unexpected model request')
    const system = JSON.stringify([body.instructions, ...messages.filter(m => ['system','developer'].includes(m.role))])
    report.moodRules = system.includes('心情 · 怎么用')
    report.personaIdentity = system.includes(marker)
    report.moodTools = (body.tools || []).map(t => t.name || t.function?.name).filter(n => n?.startsWith('mood_'))
    if (key) {
      const reply = await fetch('https://api.openai.com' + apiPath, {
        method:'POST', redirect:'error', headers:{'content-type':'application/json', authorization:'Bearer ' + key},
        body:JSON.stringify(body), signal:AbortSignal.timeout(50000) })
      report.providerHttpStatus = reply.status
      res.writeHead(reply.status, {'content-type': reply.headers.get('content-type') || 'application/json'})
      for await (const data of reply.body) res.write(data)
      res.end()
    } else {
      const common = { id:'chatcmpl-offline',object:'chat.completion.chunk',created:1,model }
      const chunk = (delta,reason) => 'data: ' + JSON.stringify({...common,choices:[{index:0,delta,finish_reason:reason}]}) + '\n\n'
      res.writeHead(200,{'content-type':'text/event-stream'})
      res.end(chunk({role:'assistant',content:'本地测试通过。'},null)+chunk({},'stop')+'data: [DONE]\n\n')
    }
  } catch (err) { report.failure=err.message; res.writeHead(502).end('synthetic test failed') }
})
await new Promise(done => server.listen(0,'127.0.0.1',done))
const gateway = 'http://127.0.0.1:' + server.address().port + '/v1'
const overlay = path.join(home,'synthetic-persona.yml')
// JSON is a valid YAML document.
fs.writeFileSync(overlay, JSON.stringify([
  { id:'session-title-llm',disabled:true },
  { id:'agent-default-model',config:{provider:'qa-local',model} },
  { id:'llm-pi-ai',config:{providers:{'qa-local':{api:key ? 'openai-responses' : 'openai-completions',apiKeyEnv:'QA_LOOPBACK_TOKEN',baseURL:gateway,models:[{id:model}],retryPolicy:{mode:'normal',maxRetries:0}}}} },
  { id:'fish-mood',config:{identity:marker,channels:{unknown:true,web:true,qq:false},heartbeat:{enabled:false}} }
]))
const sandbox = fs.mkdtempSync(path.join(os.tmpdir(),'dsh-synthetic-workspace-'))
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => /^(path|systemroot|windir|comspec|pathext|temp|tmp|systemdrive|number_of_processors|processor_architecture)$/i.test(k)))
Object.assign(env,{DSH_HOME:home,DSH_TELEMETRY_DISABLED:'1',HOME:sandbox,USERPROFILE:sandbox,
  APPDATA:sandbox,LOCALAPPDATA:sandbox,QA_LOOPBACK_TOKEN:token,HTTPS_PROXY:'http://127.0.0.1:1',HTTP_PROXY:'http://127.0.0.1:1',NO_PROXY:'localhost,127.0.0.1'})
const child = spawn(process.execPath,[bin,'headless','--patch',overlay,'--approval-policy','never',requestText],{env,cwd:sandbox,windowsHide:true,stdio:['ignore','pipe','pipe']})
const chunks=[], diagnostics=[]
child.stdout.on('data',s=>chunks.push(s))
child.stderr.on('data',s=>diagnostics.push(s))
const timer=setTimeout(()=>child.kill(),75000)
const code = await new Promise(done=>child.on('close',done))
clearTimeout(timer)
await new Promise(done=>server.close(done))
report.exitCode=code
report.reply=Buffer.concat(chunks).toString('utf8').trim().slice(-600)
if (code!==0) report.error=Buffer.concat(diagnostics).toString('utf8').replaceAll(token,'[redacted]').slice(-700)
fs.writeFileSync(output, JSON.stringify(report,null,2)+'\n')
console.log(JSON.stringify(report))
if (code!==0 || report.failure || report.calls!==1 || !report.moodRules || !report.personaIdentity || !report.reply) process.exitCode=1
