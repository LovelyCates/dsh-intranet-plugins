// Repack reviewed release trees. All inputs and dependency archives are local.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import crypto from 'node:crypto'
import { gzipSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'

const root = fileURLToPath(new URL('../', import.meta.url))
const read = file => JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''))
const write = (file, value) => fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n')
const hash = (data, algorithm, format) => crypto.createHash(algorithm).update(data).digest(format)
const vendor = new Map(read(path.join(root, 'vendor/lock.json')).map(p => [p.name, p]))
const destination = path.resolve(process.env.DSH_BUILD_OUTPUT || path.join(root, 'packages'))
const requested = new Set(process.argv.slice(2))
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-pack-build-'))
const tar = process.platform === 'win32' ? 'tar.exe' : 'tar'
const built = []
// Set stable timestamps for the tar headers, including files generated in this run.
const releaseTime = new Date('2000-01-01T00:00:00Z')
function normalizeTimes(dir) {
  for (const child of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, child.name)
    if (child.isSymbolicLink()) throw Error('Unexpected symbolic link in release: ' + file)
    if (child.isDirectory()) normalizeTimes(file)
    else fs.utimesSync(file, releaseTime, releaseTime)
  }
  fs.utimesSync(dir, releaseTime, releaseTime)
}
fs.mkdirSync(destination, { recursive: true })
try {
  for (const category of fs.readdirSync(path.join(root, 'collection'))) {
    const group = path.join(root, 'collection', category)
    if (!fs.statSync(group).isDirectory()) continue
    for (const slug of fs.readdirSync(group)) {
      const source = path.join(group, slug, 'package')
      if (!fs.existsSync(path.join(source, 'package.json'))) continue
      const manifest = read(path.join(source, 'package.json'))
      if (requested.size && !requested.has(manifest.name)) continue
      if (!manifest.dsh?.bundle) throw Error('Missing DSH bundle: ' + manifest.name)
      const stage = path.join(scratch, slug, 'package')
      fs.cpSync(source, stage, { recursive: true })
      for (const item of ['devDependencies', 'packageManager', 'scripts', 'publishConfig']) delete manifest[item]
      const upstream = manifest.version
      manifest.version = upstream.split('+')[0] + '+intranet.1'
      manifest.private = true
      const bundled = []
      for (const [name, range] of Object.entries(manifest.dependencies || {})) {
        const supplied = manifest.bundledDependencies || manifest.bundleDependencies || []
        if (Array.isArray(supplied) && supplied.includes(name)) {
          const packed = read(path.join(stage, 'node_modules', name, 'package.json'))
          if (packed.name !== name || packed.version !== range) throw Error('Unpinned upstream bundled dependency: ' + name)
          bundled.push(name)
          continue
        }
        if (name.startsWith('@deepseek-ai/')) {
          manifest.peerDependencies = { ...manifest.peerDependencies, [name]: range }
          delete manifest.dependencies[name]
          continue
        }
        const dep = vendor.get(name)
        if (!dep) throw Error('Unreviewed runtime dependency: ' + name)
        const archive = path.join(root, 'vendor', dep.archive)
        if ('sha512-' + hash(fs.readFileSync(archive), 'sha512', 'base64') !== dep.integrity) throw Error('Corrupt archive: ' + name)
        const dir = path.join(stage, 'node_modules', name)
        fs.mkdirSync(dir, { recursive: true })
        execFileSync(tar, ['-xf', archive, '--strip-components', '1', '-C', dir])
        const actual = read(path.join(dir, 'package.json'))
        if (actual.name !== name || actual.version !== dep.version || Object.keys(actual.dependencies || {}).length) throw Error('Review dependency tree: ' + name)
        manifest.dependencies[name] = dep.version
        bundled.push(name)
      }
      delete manifest.bundleDependencies
      if (bundled.length) manifest.bundledDependencies = bundled
      const sources = ['SOURCE.json','upstream.json'].map(n => path.join(group, slug, n))
      const localSource = sources.find(f => fs.existsSync(f))
      const provenance = localSource ? read(localSource) : read(path.join(group,'provenance.json')).find(p => p.name === manifest.name)
      const internal = provenance?.origin === 'intranet'
      if (provenance?.version !== upstream || (internal
        ? provenance.name !== manifest.name || !provenance.derivedFrom?.integrity?.startsWith('sha512-')
        : !provenance.integrity?.startsWith('sha512-'))) throw Error('Missing provenance record: ' + manifest.name)
      write(path.join(stage, internal ? 'PROVENANCE.json' : 'UPSTREAM.json'), provenance)
      write(path.join(stage, 'package.json'), manifest)
      normalizeTimes(stage)
      const archive = slug + '-' + manifest.version + '.tgz'
      const plainTar = path.join(path.dirname(stage), 'bundle.tar')
      execFileSync(tar, ['--format','gnutar','-cf', plainTar, '-C', path.dirname(stage), 'package'])
      fs.writeFileSync(path.join(destination, archive), gzipSync(fs.readFileSync(plainTar)))
      built.push({ name: manifest.name, category, ...(internal ? { origin: 'intranet', derivedFrom: provenance.derivedFrom }
        : { upstream, upstreamIntegrity: provenance.integrity }), version: manifest.version, archive, license:manifest.license,
        sha256: hash(fs.readFileSync(path.join(destination, archive)), 'sha256', 'hex'), bundled })
    }
  }
  if (requested.size && requested.size !== built.length) throw Error('One or more requested bundles are missing')
  built.sort((a,b) => a.name.localeCompare(b.name, 'en'))
  write(path.join(destination, 'catalog.json'), built)
  fs.writeFileSync(path.join(destination, 'SHA256SUMS'), built.map(p => p.sha256 + '  ' + p.archive).join('\n') + '\n')
  console.log('Built ' + built.length + ' local DSH archives in ' + destination)
} finally {
  fs.rmSync(scratch, { recursive: true, force: true })
}
