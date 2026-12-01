// Inspect a disposable, preinstalled Web profile through the official DSH host.
import fs from 'node:fs'
import path from 'node:path'
import net from 'node:net'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'

const [hostManifest, reportFile] = process.argv.slice(2)
if (!hostManifest || !reportFile || !process.env.DSH_HOME) throw Error('Pass the installed DSH package.json, report path and an isolated DSH_HOME')
const output = path.resolve(reportFile)
const profile = process.env.DSH_QA_PROFILE || 'web'
const home = process.env.DSH_HOME
const profileManifest = JSON.parse(fs.readFileSync(path.join(home, 'profiles', profile, 'package.json'), 'utf8'))
const expected = Object.keys(profileManifest.dependencies || {})
if (!expected.length) throw Error('The test profile has no plugin packages')
// Strip model credentials and isolate user, workspace, and app storage before loading extensions.
const keep = /^(path|systemroot|windir|comspec|pathext|temp|tmp|systemdrive|number_of_processors|processor_architecture|dsh_home|dsh_qa_profile)$/i
for (const key of Object.keys(process.env)) if (!keep.test(key)) delete process.env[key]
for (const [key, dir] of Object.entries({ HOME: 'home', USERPROFILE: 'home', LOCALAPPDATA: 'local', APPDATA: 'roaming', XDG_CONFIG_HOME:'config', XDG_DATA_HOME:'data' })) {
  process.env[key] = path.join(home, 'qa', dir)
  fs.mkdirSync(process.env[key], { recursive: true })
}
const cwd = path.join(home, 'qa', 'workspace')
fs.mkdirSync(cwd, { recursive: true })
process.chdir(cwd)
process.env.DSH_TELEMETRY_DISABLED = '1'
// Reject non-loopback TCP in this test process. This probe covers Node transports, not native subprocesses.
const connect = net.Socket.prototype.connect
const blocked = new Set()
net.Socket.prototype.connect = function (...args) {
  const opts = Array.isArray(args[0]) ? args[0][0] : args[0]
  const host = typeof opts === 'object' ? opts?.host : typeof args[1] === 'string' ? args[1] : undefined
  if (host && !['127.0.0.1','::1','localhost'].includes(host)) {
    blocked.add(String(host))
    throw Error('QA blocked non-loopback TCP: ' + host)
  }
  return connect.apply(this,args)
}
const resolve = createRequire(path.resolve(hostManifest)).resolve
const load = name => import(pathToFileURL(resolve(name)).href)
const { runProfile } = await load('@deepseek-ai/dsh/profile-boot')
const { createLaunchEnvironmentSnapshot } = await load('@deepseek-ai/dsh-launch-environment')
const { ctx } = await runProfile({ profile, patchFiles: [], args: ['--no-open','--port','0'],
  environment: createLaunchEnvironmentSnapshot([{ source:'process', values:{...process.env} }]) })
await new Promise(done => setTimeout(done, 650))
const inventory = await ctx.get('pluginInventory').list()
const bundles = await ctx.get('pluginManager').listBundles()
const report = expected.map(name => {
  const b = bundles.find(b => b.name === name)
  const rows = (b?.rows || []).map(row => {
    const e = inventory.entries.find(e => e.entryId === row.entryId)
    return { module: row.moduleName, id: row.entryId || row.rowId, enabled: e?.enabled, phase: e?.fiberPhase, diagnostic:e?.diagnostic }
  })
  const issues = rows.filter(r => r.enabled === undefined || (r.enabled && r.phase !== 'active'))
  return { name, version:b?.version, installed:b?.installed, enabled:b?.enabled, error:b?.error, rows,
    passed: b?.installed === true && b.enabled && !b.error && !issues.length }
})
const presets = (inventory.agentPresets || []).map(p => ({id:p.id,broken:p.broken}))
fs.writeFileSync(output, JSON.stringify({ profile, version: JSON.parse(fs.readFileSync(hostManifest,'utf8')).version,
  packages:report, blockedNodeTcpHosts:[...blocked], presets }, null, 2) + '\n')
console.log('Host bundles active: ' + report.filter(x => x.passed).length + '/' + expected.length)
const failure = report.some(x => !x.passed) || presets.some(p => p.broken) || blocked.size > 0
await ctx.fiber.dispose()
process.exit(failure ? 1 : 0)
