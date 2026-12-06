import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const read = file => fs.readFileSync(path.join(root, file), 'utf8').replace(/^\uFEFF/, '')
const json = file => JSON.parse(read(file))
const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const catalog = json('packages/catalog.json')
const popularity = json('evidence/popularity.json')
const metrics = new Map(popularity.rows.map(x => [x.name, x]))
const groups = { workflow: 'Skill 与 Agent', productivity: '日常工作', companion: '陪伴与分享' }
const officeChat = new Set(['dsh-arrowkey-nav','dsh-sidebar-fold','dsh-composer-history','dsh-composer-live','dsh-chat-search','dsh-better-workspace','dsh-quick-replies','dsh-session-clock','dsh-session-title-stamp','dsh-date-wrapper','dsh-brief-sidebar','dsh-tidy-display'])
function groupFor(p) {
  if (groups[p.category]) return p.category
  if (p.category === 'requirements') return 'workflow'
  if (p.category === 'testing') return 'productivity'
  if (p.category === 'spotlight') return ({ 'dsh-soul-md':'companion','dsh-paste-dock':'productivity' })[p.name] || 'workflow'
  if (p.category === 'chat') return officeChat.has(p.name) ? 'productivity' : 'companion'
  throw Error(p.category)
}
const descriptions = new Map()
for (const category of new Set(catalog.map(x => x.category))) {
  for (const p of json('collection/'+category+'/cards.json')) {
    if (descriptions.has(p.id)) throw Error('Duplicate card: '+p.id)
    descriptions.set(p.id, p)
  }
}
const rows = catalog.map(p => {
  const d = descriptions.get(p.name)
  const m = metrics.get(p.name) ?? (p.origin === 'intranet' ? { downloads: null, rank: null, source: 'intranet' } : undefined)
  if (!d?.title || !d.summary || !d.use || !d.access || !m) throw Error('Missing directory data for '+p.name)
  return {...p, ...d, ...m, group:groupFor(p), batch:groups[p.category] ? 'original' : 'new'}
}).sort((a,b) => (b.downloads ?? -1) - (a.downloads ?? -1) || a.name.localeCompare(b.name,'en'))
const original = rows.filter(p => p.batch === 'original')
const firstRank = Math.min(...original.filter(p=>p.rank).map(p=>p.rank))
const num = n => n.toLocaleString('en-US')
const cards = rows.map(p => [
  '<article class="card '+p.group+'" data-id="'+esc(p.name)+'" data-group="'+p.group+'" data-batch="'+p.batch+'" data-rank="'+(p.rank??'')+'" data-downloads="'+(p.downloads??-1)+'">',
  '<div class="eyebrow"><span>'+groups[p.group]+'</span><span class="metric">'+(p.rank ? '可比榜 #'+num(p.rank) : '无同窗名次')+'</span></div>',
  '<div class="cardhead"><h3>'+esc(p.title)+'</h3></div><code class="pkg">'+esc(p.name)+'</code>',
  '<p class="blurb">'+esc(p.summary)+'</p><div class="downloads">'+(p.origin==='intranet'?'内源发布':p.downloads===null?'11 月下载量待核实':'11 月下载 <strong>'+num(p.downloads)+'</strong> 次')+'</div>',
  '<details><summary>用法与安装<span aria-hidden="true">＋</span></summary><div class="inner"><dl>',
  '<dt>试用方法</dt><dd>'+esc(p.use)+'</dd><dt>数据与权限</dt><dd>'+esc(p.access)+'</dd>',
  '<dt>内网安装命令</dt><dd class="command"><code>.\\Install-Plugin.ps1 -Name &#39;'+esc(p.name)+'&#39;</code><button class="copy" type="button">复制</button></dd>',
  '<dt>内网版本与许可</dt><dd>'+esc(p.version)+' · '+esc(p.license)+'</dd><dt>收录与热度来源</dt><dd>'+(p.batch==='original'?'首批保留':'后续新增')+' · '+({catalog:'社区市场固定快照',npm:'npm 同月下载统计补查',unavailable:'无同月观测值',intranet:'内源发布，无公开下载统计'})[p.source]+'</dd></dl></div></details></article>'
].join('')).join('\n')
const image = fs.readFileSync(path.join(root,'collection/companion/dsh-whale-musume/package/assets/generated/dsh-whale-state-work-review.webp')).toString('base64')
const buttons = Object.entries({all:'全部',...groups}).map(([key,title])=>'<button type="button" class="filter" data-filter="'+key+'" aria-pressed="'+(key==='all')+'">'+title+'<b>'+rows.filter(p=>key==='all'||p.group===key).length+'</b></button>').join('')
const html = [
  '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;; img-src data:; style-src &#39;unsafe-inline&#39;; script-src &#39;unsafe-inline&#39;; connect-src &#39;none&#39;"><title>DSH 内网插件目录</title><style>'+read('tools/directory.css')+'</style></head>',
  '<body><main class="shell"><header class="top"><div class="brand"><span class="monogram">DSH</span>DeepSeek Harness</div><div class="stamp">Web · 0.2.2-rc.5</div></header>',
  '<div class="hero"><div><h1>DSH 插件目录</h1><p class="lede">'+rows.length+' 个可独立安装的内网插件。开发团队 Skill、编排 Agent、整理日常工作，也给等任务的间隙留一点乐趣。</p><div class="routes" aria-label="按场景查看"><button class="route" data-scene="skill">Skill 开发组合 ↘</button><button class="route" data-scene="office">办公报告组合 ↘</button></div></div>',
  '<button class="feature" data-scene="fish"><span><b>大肥鱼拟人组合</b>桌宠动作、角色卡与心情<br>查看 3 个配套插件 ↘</span><img alt="" width="142" height="140" src="data:image/webp;base64,'+image+'"></button></div>',
  '<nav class="controls" aria-label="按用途筛选"><div class="tabs">'+buttons+'</div><label class="search"><span>搜索</span><input id="search" type="search" placeholder="插件名、包名或用途"></label></nav>',
  '<div class="selectors"><label>范围 <select id="batch"><option value="all">全部插件</option><option value="top">可比榜前 100</option><option value="original">首批保留 '+original.length+' 个</option><option value="new">后续新增</option></select></label><label>排序 <select id="sort"><option value="downloads">11 月下载量</option><option value="rank">市场可比名次</option><option value="title">中文名称</option></select></label>',
  '<details class="method"><summary>热度怎么算？</summary><p>统计期为 2026 年 11 月 1 至 30 日。按社区目录 '+esc(popularity.catalogVersion)+' 快照中有完整同月数据的 '+num(popularity.rankedPackages)+' 个 npm 包排名，按包名去重，相同下载量并列。快照缺项用 npm 同月统计补查，只显示下载量。下载次数可能包含 CI 和重复安装。</p>',
  '<p>首批保留项按用途和离线条件选入，可查名次中最高为 #'+firstRank+'。本次收录中有 '+rows.filter(p=>p.rank&&p.rank<=100).length+' 个位于可比榜前 100。点击「范围」可分别查看。</p></details></div>',
  '<div class="status"><span id="result" role="status" aria-live="polite">显示 '+rows.length+' / '+rows.length+' 个插件</span><button type="button" id="reset" class="reset" hidden>清除筛选</button></div>',
  '<div id="grid" class="grid">'+cards+'</div><p id="empty" class="empty" hidden>没有匹配的插件。可更换关键词，或清除筛选。</p>',
  '<footer class="foot">安装命令在解压后的离线包目录中运行。<details><summary>立绘署名与许可 · Sutera-Diffusus</summary><pre>'+esc(read('collection/companion/dsh-dafeiyu/package/assets/ARTWORK-LICENSE.txt'))+'</pre></details></footer></main><script>'+read('tools/directory-client.js')+'</script></body></html>'
].join('\n')
if (/https?:\/\//i.test(html)) throw Error('A public URL appeared in the offline directory')
fs.writeFileSync(path.join(root,'DSH-插件目录.html'), html+'\n')
console.log('Rendered',rows.length,'cards')
