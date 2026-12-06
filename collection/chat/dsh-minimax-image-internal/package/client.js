window.__ModuleLoader__.load({
  id: 'dsh-minimax-image-internal',
  factory(require) {
    const { createElement: h, useEffect, useState } = require('react')
    const url = new URL('api/minimax-image-internal/settings', document.baseURI)
    const formStyle = { display: 'grid', gap: 14, maxWidth: 620, marginBlock: 18 }
    const inputStyle = {
      width: '100%', boxSizing: 'border-box', padding: '8px 10px', color: 'inherit',
      background: 'var(--dsw-alias-input-fill, transparent)',
      border: '1px solid var(--dsw-alias-border-l3, #aaa)', borderRadius: 6, font: 'inherit',
    }

    async function settings(body) {
      const response = await fetch(url, body === undefined ? {} : {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.error || '无法访问内源 MiniMax 配置。')
      return data
    }

    function Config() {
      const [draft, setDraft] = useState(null)
      const [busy, setBusy] = useState(false)
      const [message, setMessage] = useState('')
      const [key, setKey] = useState('')
      const [clearKey, setClearKey] = useState(false)

      useEffect(() => {
        let active = true
        settings().then(data => { if (active) setDraft(data) })
          .catch(error => { if (active) setMessage(error.message) })
        return () => { active = false }
      }, [])

      function change(field, value) {
        setDraft(current => ({ ...current, [field]: value }))
      }

      function label(text, child) {
        return h('label', { style: { display: 'grid', gap: 5 } }, h('span', null, text), child)
      }

      async function save(event) {
        event.preventDefault()
        setBusy(true)
        setMessage('')
        try {
          setDraft(await settings({ ...draft, key, clearKey }))
          setKey('')
          setClearKey(false)
          setMessage('配置已保存。可在对话中说「用内源 MiniMax 画一只鲸鱼」。')
        } catch (error) { setMessage(error.message) }
        finally { setBusy(false) }
      }

      return h('section', null,
        h('h2', null, '内源 MiniMax 生图'),
        h('p', null, '填写团队部署的接口。Agent 请求生图时会在对话中等待你确认。'),
        message && h('p', { role: 'status' }, message),
        draft && h('form', { onSubmit: save, style: formStyle },
          label('接口格式', h('select', {
            value: draft.protocol, style: inputStyle,
            onChange: event => change('protocol', event.target.value),
          }, h('option', { value: 'minimax' }, 'MiniMax 原生'), h('option', { value: 'images' }, 'Images 兼容'))),
          label('内网 API 地址', h('input', {
            value: draft.endpoint, style: inputStyle, placeholder: 'http://minimax.intranet:8000/v1', required: true,
            onChange: event => change('endpoint', event.target.value),
          })),
          label('模型 ID', h('input', {
            value: draft.model, style: inputStyle, required: true,
            onChange: event => change('model', event.target.value),
          })),
          label('API Key（可选）', h('input', {
            value: key, style: inputStyle, type: 'password', autoComplete: 'off',
            placeholder: draft.keyConfigured ? '已配置，留空继续使用' : '仅在内网网关需要鉴权时填写',
            onChange: event => setKey(event.target.value),
          })),
          draft.keyConfigured && h('label', null,
            h('input', { type: 'checkbox', checked: clearKey, onChange: event => setClearKey(event.target.checked) }),
            ' 清除该地址保存的 Key'),
          h('button', { type: 'submit', disabled: busy, style: { ...inputStyle, width: 'fit-content' } },
            busy ? '保存中…' : '保存')))
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({
          name: 'plugins.bundle.config', key: 'dsh-minimax-image-internal',
        }, Config))
      },
    }
  },
})
