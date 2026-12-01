// Refresh from an unpacked, fixed catalog release. Network is used only to look
// up a missing calendar-month count during curation. The HTML reads local data.
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const marketDir = path.resolve(process.argv[2])
const read = file => JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''))
const marketFile = path.join(marketDir, 'plugins.json')
const market = read(marketFile)
const release = read(path.join(marketDir, 'package.json'))
const start = '2026-11-01'
const end = '2026-11-30'
const valid = n => Number.isSafeInteger(n) && n >= 0
const tally = new Map()
for (const p of market.plugins) {
  if (!p.npm || p.downloadsStart !== start || p.downloadsEnd !== end || !valid(p.downloads)) continue
  if (tally.has(p.npm) && tally.get(p.npm) !== p.downloads) throw Error('Conflicting counts for ' + p.npm)
  tally.set(p.npm, p.downloads)
}
const ranks = new Map()
const counts = [...tally.values()].sort((a, b) => b - a)
counts.forEach((n, i) => { if (!ranks.has(n)) ranks.set(n, i + 1) })
const rows = []
const queue = read(path.join(root, 'packages/catalog.json')).map(p => p.name)
async function worker() {
  while (queue.length) {
    const name = queue.shift()
    if (tally.has(name)) {
      const downloads = tally.get(name)
      rows.push({ name, downloads, rank: ranks.get(downloads), source: 'catalog' })
      continue
    }
    let downloads = null
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const response = await fetch('https://api.npmjs.org/downloads/point/' + start + ':' + end + '/' + encodeURIComponent(name), {signal: AbortSignal.timeout(10000)})
        if (response.status === 404) break
        if (!response.ok) throw Error(String(response.status))
        const data = await response.json()
        if (data.package !== name || data.start !== start || data.end !== end || !valid(data.downloads)) throw Error('Unexpected download response')
        downloads = data.downloads
        break
      } catch {
        if (attempt < 2) await new Promise(r => setTimeout(r, 700 * (attempt + 1)))
      }
    }
    rows.push({ name, downloads, rank: null, source: downloads === null ? 'unavailable' : 'npm' })
  }
}
await Promise.all(Array.from({ length: 5 }, worker))
rows.sort((a,b) => a.name.localeCompare(b.name,'en'))
const snapshot = { catalogPackage: release.name, catalogVersion: release.version,
  catalogSha256: crypto.createHash('sha256').update(fs.readFileSync(marketFile)).digest('hex'),
  start, end, catalogEntries: market.plugins.length, rankedPackages: tally.size,
  ranking: '同窗有效 npm 包名去重后按下载量降序，并列同名次。直接从 npm 补查的包仅提供下载量。',
  rows }
fs.writeFileSync(path.join(root, 'evidence/popularity.json'), JSON.stringify(snapshot, null, 2) + '\n')
console.log('Popularity records', rows.length, 'ranked', rows.filter(p => p.rank).length, 'top 100', rows.filter(p => p.rank && p.rank <= 100).length, 'missing counts', rows.filter(p => p.downloads === null).length)
