import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import test from 'node:test'
import { createImageRequest, generate, normalizeSettings, resolveInternal } from '../package/transport.mjs'

const png = Buffer.from('89504e470d0a1a0a', 'hex').toString('base64')
const settings = (endpoint, protocol = 'minimax') => normalizeSettings({ endpoint, model: 'custom-minimax', protocol })

test('the stored endpoint selects the wire format and the exact configured model', () => {
  const native = createImageRequest(settings('http://10.3.1.2:8000/v1'), '一只鲸鱼', '16:9')
  assert.equal(native.url.href, 'http://10.3.1.2:8000/v1/image_generation')
  assert.deepEqual(native.payload, {
    model: 'custom-minimax', prompt: '一只鲸鱼', n: 1, aspect_ratio: '16:9', response_format: 'base64',
  })
  const gateway = createImageRequest(settings('https://model.intranet/api/images/generations', 'images'), '蓝色鲸鱼', '3:2')
  assert.equal(gateway.url.href, 'https://model.intranet/api/images/generations')
  assert.deepEqual(gateway.payload, {
    model: 'custom-minimax', prompt: '蓝色鲸鱼', n: 1, size: '1536x1024', response_format: 'b64_json',
  })
})

test('private addresses are pinned and public or mixed DNS answers are refused', async () => {
  const url = new URL('https://minimax.intranet/v1')
  assert.deepEqual(await resolveInternal(url, async () => [{ address: '192.168.2.8', family: 4 }]), { address: '192.168.2.8', family: 4 })
  for (const address of ['8.8.8.8', '169.254.169.254', '172.32.0.1', '2001:4860::1']) {
    await assert.rejects(resolveInternal(url, async () => [{ address: '10.0.0.1', family: 4 }, { address, family: address.includes(':') ? 6 : 4 }]), /内网/)
  }
  assert.throws(() => settings('https://someone:secret@minimax.intranet/v1'), /地址/)
  assert.throws(() => settings('http://8.8.8.8/v1'), /内网/)
})

test('only the configured local URL receives the prompt or authorization', async () => {
  const inbound = []
  const server = createServer(async (req, res) => {
    let data = ''
    for await (const chunk of req) data += chunk
    inbound.push({ path: req.url, method: req.method, auth: req.headers.authorization, body: JSON.parse(data) })
    res.setHeader('Content-Type', 'application/json')
    if (req.url.startsWith('/redirect')) {
      res.writeHead(307, { Location: 'http://127.0.0.1:' + server.address().port + '/trap' })
      return res.end()
    }
    if (req.url.startsWith('/url-only')) return res.end(JSON.stringify({ data: { image_urls: ['http://127.0.0.1:' + server.address().port + '/trap'] } }))
    res.end(JSON.stringify({ base_resp: { status_code: 0 }, data: { image_base64: [png] } }))
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const base = 'http://127.0.0.1:' + server.address().port
  try {
    const options = { prompt: '鲸鱼', ratio: '1:1', key: 'fixture-key', maxImageBytes: 1000 }
    const image = await generate(settings(base + '/v1'), options)
    assert.equal(image.mediaType, 'image/png')
    assert.equal(image.data.toString('base64'), png)
    assert.equal(inbound[0].auth, 'Bearer fixture-key')
    await assert.rejects(generate(settings(base + '/redirect'), options), /307/)
    await assert.rejects(generate(settings(base + '/url-only'), options), /Base64/)
    assert.deepEqual(inbound.map(row => row.path), ['/v1/image_generation', '/redirect/image_generation', '/url-only/image_generation'])
  } finally {
    server.close()
  }
})
