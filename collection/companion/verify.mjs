import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

const base = new URL('./', import.meta.url)
const read = file => readFile(new URL(file, base), 'utf8')
const json = async file => JSON.parse(await read(file))
const load = file => import(new URL(file, base))
const entries = await readdir(base, { withFileTypes: true })
for (const entry of entries.filter(item => item.isDirectory() && item.name !== 'examples')) {
  const folder = entry.name + '/package/'
  const pkg = await json(folder + 'package.json')
  const main = pkg.exports?.['.'] || pkg.main
  const host = await load(folder + (typeof main === 'string' ? main : main.default))
  assert.equal(typeof host.apply, 'function', pkg.name)
  const client = pkg.exports?.['./client']
  if (client) {
    let registered
    const window = { __ModuleLoader__: { load(module) { registered = module } } }
    vm.runInNewContext(await read(folder + client), { window }, { filename: pkg.name })
    assert.equal(registered.id, pkg.name)
    assert.equal(typeof registered.factory, 'function')
  }
}

// The three hand-written client bundles keep their UI engines private. Expose their
// pure functions inside an isolated test VM without modifying shipped runtime files.
async function clientEngine(pkg, expression) {
  const spec = await json(pkg + '/package/package.json')
  const file = await read(pkg + '/package/' + spec.exports['./client'])
  const seam = /return \{\s*inject: \['slots', 'locale'\]/
  assert.ok(seam.test(file))
  let module
  const window = { __ModuleLoader__: { load(value) { module = value } } }
  const exposed = file.replace(seam, 'globalThis.sample = (' + expression + '); $&')
  const context = { window, console }
  vm.runInNewContext(exposed, context)
  module.factory(() => ({}))
  return context.sample
}

const rhythm = await clientEngine('desk-rhythm-dsh', 'completeFocus(createDefaults(), 1234)')
assert.ok(rhythm.events.some(event => event.kind === 'stand' && event.waterToo))
const box = await clientEngine('dsh-pomodoro-box', 'rollReward([])')
assert.ok(box.itemId && box.newItem)
const board = await clientEngine('dsh-plugin-2048', "shiftGrid({size:4,grid:[{id:1,value:2},{id:2,value:2},...Array(14).fill(null)]}, 'left', true)")
assert.equal(board.gained, 4)
assert.equal(board.grid[0].value, 4)

const card = await json('examples/蓝鲸同事.dshcd')
const cards = await load('dsh-character-cards/package/src/cards.js')
assert.equal(cards.inspectCard(card).card.id, card.id)
assert.ok(cards.renderCard(card).includes(card.voice.tone))

const source = await load('dsh-dafeiyu/package/src/plugin.js')
const events = new source.CompanionReducer().handle({ id: 'example-session' }, { type: 'turn/start', seq: 1 })
assert.ok(events.some(event => event.state === 'THINKING'))
const manifest = await json('dsh-dafeiyu/package/assets/pet-manifest.json')
for (const clip of Object.values(manifest.clips)) {
  for (const frame of clip.frames) {
    const bytes = await readFile(new URL('dsh-dafeiyu/package/assets/pet/' + frame, base))
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP')
  }
}

const { resolveEmotion, EMOTION_KEYS } = await load('dsh-fish-mood/package/lib/catalog.js')
assert.ok(EMOTION_KEYS.length >= 30)
assert.equal(resolveEmotion(EMOTION_KEYS[0]).key, EMOTION_KEYS[0])

const pack = { name: 'dsh-pomodoro-pet', version: '0.10.0', spec: 'file:/offline/bundle.tgz', installed: true, enabled: true }
const collect = await load('dsh-plugin-share/package/src/host/collect.mjs')
const codec = await load('dsh-plugin-share/package/src/host/codec.mjs')
const imp = await load('dsh-plugin-share/package/src/host/import.mjs')
const selection = collect.collectEntries({ bundles: [pack] }).entries
assert.equal(selection.length, 1)
const text = codec.encodeCode(selection.map(row => ({ name: row.value, version: row.version, enabled: row.enabled })))
const decoded = codec.decodeCode(text)
assert.ok(decoded.ok && !JSON.stringify(decoded.entries).includes('/offline'))
const exported = [{ name: pack.name, version: pack.version, enabled: true }]
assert.equal(imp.previewEntries(exported, { installed: [pack] })[0].action, 'skip')
assert.equal(imp.previewEntries(exported, { installed: [] })[0].verdict.reason, 'local-package-required')

const timer = await load('dsh-pomodoro-pet/package/pet-engine.js')
const running = timer.transition(timer.initialState(0), timer.START(5), { now: () => 100 }).state.running
assert.equal(running.endsAt, 300100)
const context = { window: {}, module: { exports: {} } }
vm.runInNewContext(await read('dsh-whale-musume/package/assets/whale-moe-core.js'), context)
const core = context.module.exports
const game = core.gameNewState(0, () => 0.1)
assert.equal(game.status, 'playing')
assert.ok(core.gameTick(game, 1000, () => 0.2).state.remainingMs < game.remainingMs)
console.log('PASS: host entries, all client IDs and individual sample checks for the 9 plugins.')
