import { Buffer } from 'node:buffer'
import { lookup } from 'node:dns/promises'
import { request as httpRequest } from 'node:http'
import { request as httpsRequest } from 'node:https'
import { isIP } from 'node:net'

const sizes = {
  '1:1': '1024x1024', '16:9': '1280x720', '4:3': '1152x864', '3:2': '1536x1024',
  '2:3': '1024x1536', '3:4': '864x1152', '9:16': '720x1280', '21:9': '1344x576',
}
export const ratios = Object.keys(sizes)

function internalAddress(address) {
  const family = isIP(address)
  if (family === 6) return address === '::1' || /^f[cd]/i.test(address)
  if (family !== 4) return false
  const [a, b] = address.split('.').map(Number)
  return a === 10 || a === 127 || a === 172 && b >= 16 && b <= 31 || a === 192 && b === 168
}

export function normalizeSettings(value) {
  if (value?.protocol !== 'minimax' && value?.protocol !== 'images') throw new Error('请选择支持的生图接口格式。')
  const model = typeof value.model === 'string' ? value.model.trim() : ''
  if (!model || model.length > 180 || /[\r\n]/.test(model)) throw new Error('请填写有效的模型 ID。')
  const endpoint = typeof value.endpoint === 'string' ? value.endpoint.trim() : ''
  let url
  try { url = new URL(endpoint) } catch { throw new Error('请填写内网 API 地址。') }
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password
      || /[?#]/.test(url.href) || endpoint.length > 1000) {
    throw new Error('API 地址仅接受 HTTP 或 HTTPS，且不能包含账号、查询参数或片段。')
  }
  const host = url.hostname.replace(/^\[|\]$/g, '')
  if (isIP(host) && !internalAddress(host)) throw new Error('API 地址必须是内网地址。')
  return { endpoint: url.href.replace(/\/+$/, ''), model, protocol: value.protocol }
}

export function createImageRequest(settings, prompt, ratio = '1:1') {
  const native = settings.protocol === 'minimax'
  if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > (native ? 1500 : 32000)) {
    throw new Error('提示词为空或超出接口长度限制。')
  }
  if (!Object.hasOwn(sizes, ratio)) throw new Error('所选画幅不受支持。')
  const suffix = native ? '/image_generation' : '/images/generations'
  const url = new URL(settings.endpoint.endsWith(suffix) ? settings.endpoint : settings.endpoint + suffix)
  const payload = {
    model: settings.model, prompt: prompt.trim(), n: 1,
    ...(native ? { aspect_ratio: ratio, response_format: 'base64' }
      : { size: sizes[ratio], response_format: 'b64_json' }),
  }
  return { url, payload }
}

export async function resolveInternal(url, resolve = lookup) {
  const host = url.hostname.replace(/^\[|\]$/g, '')
  const family = isIP(host)
  let records
  try { records = family ? [{ address: host, family }] : await resolve(host, { all: true, verbatim: true }) }
  catch { throw new Error('无法解析配置的内网 API 地址。') }
  if (!records.length || records.some(record => !internalAddress(record.address))) {
    throw new Error('API 地址必须只解析到内网地址。')
  }
  return records.find(record => record.family === 4) ?? records[0]
}

async function readResponse(response, maxBytes) {
  if (response.statusCode < 200 || response.statusCode >= 300) {
    response.destroy()
    throw new Error('生图接口返回 HTTP ' + response.statusCode + '。')
  }
  const chunks = []
  let bytes = 0
  for await (const chunk of response) {
    bytes += chunk.byteLength
    if (bytes > maxBytes) throw new Error('生图接口返回的数据超过大小限制。')
    chunks.push(chunk)
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')) }
  catch { throw new Error('生图接口未返回有效 JSON。') }
}

function send(url, pinned, payload, key, limit, signal) {
  const request = url.protocol === 'https:' ? httpsRequest : httpRequest
  const body = JSON.stringify(payload)
  return new Promise((resolve, reject) => {
    const outgoing = request(url, {
      agent: false, method: 'POST', signal,
      headers: {
        'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body),
        ...(key ? { Authorization: 'Bearer ' + key } : {}),
      },
      lookup: (_host, options, done) => {
        if (options.all) done(null, [pinned])
        else done(null, pinned.address, pinned.family)
      },
    }, response => { readResponse(response, limit).then(resolve, reject) })
    outgoing.once('error', () => reject(new Error('无法访问该内网生图接口。请核对地址、连通性及 HTTPS 证书。')))
    outgoing.end(body)
  })
}

function imageType(data) {
  if (data.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))) return 'image/png'
  if (data.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex'))) return 'image/jpeg'
  if (data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP') return 'image/webp'
  throw new Error('生图接口返回了不受支持的图片格式。')
}

export async function generate(settings, { prompt, ratio, key, maxImageBytes, signal }) {
  const { url, payload } = createImageRequest(settings, prompt, ratio)
  const timeout = AbortSignal.timeout(120000)
  const requestSignal = signal ? AbortSignal.any([timeout, signal]) : timeout
  requestSignal.throwIfAborted()
  const pinned = await resolveInternal(url)
  requestSignal.throwIfAborted()
  const result = await send(url, pinned, payload, key, Math.ceil(maxImageBytes / 3) * 4 + 65536, requestSignal)
  const status = result?.base_resp?.status_code
  if (typeof status === 'number' && status !== 0) throw new Error('MiniMax 生图返回错误码 ' + status + '。')
  const inline = settings.protocol === 'minimax' ? result?.data?.image_base64 : result?.data?.[0]?.b64_json
  const base64 = Array.isArray(inline) ? inline[0] : inline
  if (typeof base64 !== 'string' || !/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) {
    throw new Error('生图接口没有返回 Base64 图片。')
  }
  const data = Buffer.from(base64, 'base64')
  if (data.byteLength > maxImageBytes) throw new Error('图片超过 DSH 附件大小限制。')
  return { data, mediaType: imageType(data) }
}
