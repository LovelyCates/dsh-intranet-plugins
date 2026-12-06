import { createHash } from 'node:crypto'
import { mkdir, readFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { withFileLock, writeFileAtomic } from '@deepseek-ai/dsh-atomic-write'
import { credentialRef } from '@deepseek-ai/dsh-credentials'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { createImageRequest, generate, normalizeSettings, ratios } from './transport.mjs'

export const name = 'minimax-image-internal'
export const inject = ['attachments', 'credentials', 'tools']

const defaultSettings = { endpoint: '', model: 'image-01', protocol: 'minimax' }
const settingsRoute = '/api/minimax-image-internal/settings'

function keyRef(settings) {
  const { url } = createImageRequest(settings, 'key reference')
  const hash = createHash('sha256').update(url.href).digest('hex').slice(0, 32).toUpperCase()
  return credentialRef('DSH_INTERNAL_MINIMAX_' + hash)
}

function reply(value, status = 200) {
  return Response.json(value, { status, headers: { 'Cache-Control': 'no-store' } })
}

async function readSettings(file) {
  try { return normalizeSettings(JSON.parse(await readFile(file, 'utf8'))) }
  catch (error) {
    if (error.code === 'ENOENT') return defaultSettings
    throw error
  }
}

async function confirmGeneration(ctx, exec, settings, prompt, ratio) {
  const approval = ctx.get('approval')
  if (!approval || !exec.agent) throw new Error('需要在支持人工确认的 DSH 会话中使用 MiniMax 生图。')
  const subject = prompt.trim().slice(0, 180)
  const zh = '使用内源 MiniMax ' + settings.model + ' 生成一张 ' + ratio + ' 图片。提示词：' + subject
  const en = 'Generate one ' + ratio + ' image with internal MiniMax ' + settings.model + '. Prompt: ' + subject
  const answer = await approval.request({
    agent: exec.agent, toolName: exec.name, callId: exec.callId, signal: exec.signal,
    reason: zh, displayReason: { zh, en },
  })
  if (answer !== 'allowed-once') throw new Error('未获本次 MiniMax 生图确认。')
  exec.signal.throwIfAborted()
}

const attachmentOutput = {
  schema: {
    type: 'object',
    additionalProperties: false,
    properties: {
      attachmentId: { type: 'string', required: true },
      mediaType: { type: 'string', required: true },
      bytes: { type: 'integer', required: true },
      width: { type: 'integer', required: true },
      height: { type: 'integer', required: true },
      name: { type: 'string' },
    },
  },
  render: (_args, attachment) => [
    { type: 'text', text: '内源 MiniMax 已生成一张图片，结果已附在当前对话中。' },
    { type: 'image', attachment },
  ],
}

export function apply(ctx) {
  const home = process.env.DSH_HOME?.trim() || join(homedir(), '.dsh')
  const file = join(home, 'storages', name, 'settings.json')
  async function publicSettings() {
    const settings = await readSettings(file)
    const configured = settings.endpoint ? (await ctx.credentials.describe(keyRef(settings))).configured : false
    return { ...settings, keyConfigured: configured }
  }

  ctx.inject(['connection'], scope => scope.effect(() => scope.connection.fetch.register({
    path: settingsRoute, methods: ['GET', 'POST'], requestBody: 'buffered',
    fetch: async request => {
      try {
        if (request.method === 'GET') return reply(await publicSettings())
        const value = await request.json()
        const settings = normalizeSettings(value)
        const key = typeof value.key === 'string' ? value.key.trim() : ''
        if (key.length > 4096 || /\s/.test(key)) return reply({ error: 'Key 格式无效。' }, 400)
        await mkdir(dirname(file), { recursive: true, mode: 0o700 })
        await withFileLock(file, async () => {
          if (key) await ctx.credentials.set(keyRef(settings), key)
          else if (value.clearKey === true) await ctx.credentials.unset(keyRef(settings))
          await writeFileAtomic(file, JSON.stringify(settings, null, 2) + '\n', { mode: 0o600, dirMode: 0o700 })
        }, { waitMs: 5000 })
        return reply(await publicSettings())
      } catch (error) {
        return reply({ error: error.code ? '无法读取或保存内源 MiniMax 配置。' : String(error.message) }, 400)
      }
    },
  })))

  ctx.tools.register(defineTool({
    name: 'generate_minimax_image',
    description: 'Generate one image with the organization’s configured internal MiniMax image model. Use when the user asks to draw with MiniMax. The tool shows the requested prompt for one-time human approval before sending a request. The image is returned as a conversation attachment. Never retry after a rejected approval.',
    parameters: {
      prompt: { type: 'string', required: true, description: 'Description of the image to generate.' },
      ratio: { type: 'string', enum: ratios, description: 'Optional aspect ratio, defaults to 1:1.' },
    },
    output: attachmentOutput,
    timeoutMs: 300000,
    async execute(args, exec) {
      const settings = await readSettings(file)
      if (!settings.endpoint) throw new Error('请先在「插件 → 内源 MiniMax 生图」配置内网地址和模型。')
      const ratio = args.ratio ?? '1:1'
      createImageRequest(settings, args.prompt, ratio)
      await confirmGeneration(ctx, exec, settings, args.prompt, ratio)
      const key = (await ctx.credentials.resolve(keyRef(settings)))?.value
      const image = await generate(settings, {
        prompt: args.prompt, ratio, key, maxImageBytes: ctx.attachments.imageLimits.maxImageBytes, signal: exec.signal,
      })
      const { attachmentId, mediaType, bytes, width, height, name } = await ctx.attachments.saveImage({
        data: image.data, mediaType: image.mediaType, name: 'minimax-generated-image',
      })
      return { attachmentId, mediaType, bytes, width, height, ...(name ? { name } : {}) }
    },
  }))
}
