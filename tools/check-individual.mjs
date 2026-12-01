// Install each archive as the only third-party bundle, using a separate empty store.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { execFile } from 'node:child_process'
const run = promisify(execFile)
const root = fileURLToPath(new URL('../',import.meta.url))
const host = path.resolve(process.argv[2])
const bin = path.join(path.dirname(host),'lib/bin.js')
const packages = path.join(root,'packages')
const catalog = JSON.parse(fs.readFileSync(path.join(packages,'catalog.json'),'utf8'))
const version = JSON.parse(fs.readFileSync(host,'utf8')).version
const reportFile = path.join(root,'evidence/individual.json')
const reuse = process.argv.includes('--reuse') && fs.existsSync(reportFile)
const previous = new Map((reuse ? JSON.parse(fs.readFileSync(reportFile,'utf8')) : []).map(row=>[row.name,row]))
const evidence = []
const queue = catalog.filter(pkg => {
  const row = previous.get(pkg.name)
  if (row?.passed && row.hostVersion === version && row.sha256 === pkg.sha256 && !row.blockedNodeTcpHosts?.length) {
    evidence.push(row)
    return false
  }
  return true
})
async function worker() {
  let pkg
  while ((pkg=queue.shift())) {
    const home = fs.mkdtempSync(path.join(os.tmpdir(),'dsh-single-'))
    const env={...process.env,DSH_HOME:home,DSH_TELEMETRY_DISABLED:'1'}
    let result={name:pkg.name,sha256:pkg.sha256,hostVersion:version}
    try {
      const archive=path.join(packages,pkg.archive)
      if (crypto.createHash('sha256').update(fs.readFileSync(archive)).digest('hex')!==pkg.sha256) throw Error('Hash mismatch')
      const opts={env,cwd:home,windowsHide:true,timeout:60000,maxBuffer:4*1024*1024}
      await run(process.execPath,[bin,'plugin','--profile','web','add','--offline','--ignore-scripts','--config.auto-install-peers=false','--registry=http://127.0.0.1:1/','--store-dir='+path.join(home,'store'),archive],opts)
      const snapshot=path.join(home,'host.json')
      await run(process.execPath,[path.join(root,'tools/check-host.mjs'),host,snapshot],opts)
      const hostReport=JSON.parse(fs.readFileSync(snapshot,'utf8'))
      const verified=hostReport.packages[0]
      result={...result,passed:hostReport.packages.length===1 && verified.name===pkg.name && verified.passed && !hostReport.blockedNodeTcpHosts.length,
        entries:verified.rows,blockedNodeTcpHosts:hostReport.blockedNodeTcpHosts}
    } catch (error) {
      result.passed=false
      result.diagnostic=String(error.stderr||error.stdout||error.message).replace(/\?token=[^\s]+/g,'').slice(-1200)
    }
    evidence.push(result)
    console.log((result.passed?'PASS ':'FAIL ')+pkg.name)
  }
}
await Promise.all(Array.from({length:5},worker))
evidence.sort((a,b)=>a.name.localeCompare(b.name,'en'))
fs.writeFileSync(reportFile,JSON.stringify(evidence,null,2)+'\n')
if (evidence.some(p=>!p.passed)) process.exitCode=1
