/** Exercise the offline entry points on synthetic content. Run with Node 24. */
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Readable } from 'node:stream'
import net from 'node:net'
import { apply as mountReferences } from './dsh-citelint/package/src/index.js'
import { apply as mountNumbers } from './dsh-numberlint/package/src/index.js'
import { apply as mountTables } from './dsh-tablelint/package/src/index.js'
import { apply as mountBilingual } from './dsh-plugin-bilingual-readme/package/lib/index.js'
import { apply as mountReadme } from './dsh-readme-polish/package/index.js'
import { analyzeStory } from './dsh-novel-quality-analyzer/package/index.js'
import { gtinValid, parseCsv, validateRows } from './dsh-pim-lint/package/lib/core/pim.js'
import { scanRepository } from './dsh-repo-scanner/package/src/index.mjs'

let networkAttempts = 0
function denyNetwork() {
  networkAttempts++
  throw new Error('Offline verification blocked a network attempt')
}
globalThis.fetch = denyNetwork
net.Socket.prototype.connect = denyNetwork
const root = path.dirname(fileURLToPath(import.meta.url))
const cards = JSON.parse(await fs.readFile(path.join(root, 'cards.json'), 'utf8'))
assert.equal(new Set(cards.map(c => c.id)).size, cards.length)
for (const card of cards) {
  const dir = path.join(root, card.id.replace(/^@/, '').replace('/', '-'))
  const manifest = JSON.parse(await fs.readFile(path.join(dir, 'package/package.json'), 'utf8'))
  const source = JSON.parse(await fs.readFile(path.join(dir, 'SOURCE.json'), 'utf8'))
  assert.equal(manifest.name, card.id)
  assert.equal(manifest.version, source.version)
  assert.match(source.integrity, /^sha512-/)
  await fs.access(path.join(dir, 'package', manifest.dsh.bundle.patch))
  await fs.access(path.join(dir, 'package/LICENSE'))
  assert.ok(!Object.keys(manifest.scripts || {}).some(n => /^(preinstall|install|postinstall|prepare|prepack|postpack)$/.test(n)))
}
console.log(cards.length + ' fixed-version bundles and licenses checked')

async function postToPlugin(mount, payload) {
  let handler
  mount({ effect: run => run(), webServer: { register: route => { handler = route.handler } } })
  const request = Readable.from([Buffer.from(JSON.stringify(payload))])
  request.method = 'POST'
  const response = { setHeader() {}, end(data) { this.result = JSON.parse(data) } }
  await handler(request, response)
  return response
}

const reportChecks = [
  [mountTables, '| Name | Count |\n| --- | --- |\n| bananas |', 'column-count'],
  [mountNumbers, 'Q1 sold 4,985 items. The total was 4985 items.', 'thousands-inconsistent'],
  [mountReferences, '[1]: refs/a.md\n[3]: refs/b.md\nSee [1] and [3].', 'numbering-gap'],
]
for (const [mount, text, rule] of reportChecks) {
  const response = await postToPlugin(mount, { text })
  assert.equal(response.statusCode, 200)
  assert.ok(response.result.findings.some(f => f.rule === rule), rule)
  assert.equal((await postToPlugin(mount, { path: 'outside.md' })).statusCode, 400)
}
console.log('Three report routes returned the expected findings and rejected host paths')

let command
mountBilingual({ commands: { register(value) { command = value } } })
const events = ['a/README.md', 'a/README.zh-CN.md', 'b/README.md'].map(p => ({ data: { path: p } }))
const checked = command.handler({ agent: { session: { events } }, rawInput: '--json' })
assert.deepEqual(JSON.parse(checked.text).missingZh, ['b/README.md'])
let provider
mountReadme({ skills: { registerProvider(factory) { provider = factory({ invalidate() {} }) } } })
const discovered = await provider.list({})
assert.equal(discovered.candidates[0].name, 'readme-polish')
assert.ok((await provider.get(discovered.candidates[0], {})).content.length > 300)
console.log('Bilingual README cross-check and packaged writing skill retrieval passed')

assert.equal(gtinValid('4006381333931'), true)
assert.equal(gtinValid('4006381333932'), false)
const rows = parseCsv('sku,title,gtin,price\nA,Item,4006381333931,5\nA,Item,4006381333932,7')
assert.match(JSON.stringify(validateRows(rows)), /duplicate/i)
const passage = 'The river carried the letter home. '.repeat(8)
assert.equal(analyzeStory(passage).characters, passage.length)
console.log('Product duplicates, barcode check digits and local prose analysis passed')

const workspace = await fs.mkdtemp(path.join(os.tmpdir(), 'dsh-collaboration-fixture-'))
try {
  await fs.writeFile(path.join(workspace, 'package.json'), '{"name":"fixture-project","version":"1.0.0","main":"index.js"}')
  await fs.writeFile(path.join(workspace, 'index.js'), 'export function describeFixture() { return 42 }\n')
  const facts = await scanRepository({ repoPath: workspace, modes: ['scan', 'symbols'] })
  assert.match(JSON.stringify(facts), /describeFixture/)
} finally {
  await fs.rm(workspace, { recursive: true, force: true })
}
assert.equal(networkAttempts, 0)
console.log('Repository fixture indexed; no connection attempts')
// Exercise four popular community packages with synthetic data and no external services.
const { nextRunAtMs, isValidCron } = await import('./linxin666-dsh-client-ui-task-board/package/src/core/schedule.ts')
assert.equal(isValidCron('90 * * * *'), false)
assert.equal(new Date(nextRunAtMs('0 9 * * 1-5', Date.parse('2026-12-04T10:00:00Z'), 'UTC')).toISOString(), '2026-12-07T09:00:00.000Z')

const { parseCodexPatch } = await import('./dsh-patch-edit-plus/package/lib/parse/codex.js')
const { parseUnifiedDiff } = await import('./dsh-patch-edit-plus/package/lib/parse/unified.js')
const proposed = parseCodexPatch('*** Begin Patch\n*** Add File: notes.txt\n+hello\n*** End Patch')
assert.deepEqual(proposed.ops[0].lines, ['hello'])
const edited = parseUnifiedDiff('--- a/notes.txt\n+++ b/notes.txt\n@@ -1 +1 @@\n-hello\n+updated\n')
assert.equal(edited.ops[0].path, 'notes.txt')
assert.match(JSON.stringify(edited), /updated/)

assert.equal(networkAttempts, 0)
console.log('Weekday scheduling and both patch grammars passed')
