const cards = [...document.querySelectorAll('.card')]
const grid = document.querySelector('#grid')
const search = document.querySelector('#search')
const batch = document.querySelector('#batch')
const sort = document.querySelector('#sort')
const reset = document.querySelector('#reset')
const filters = [...document.querySelectorAll('[data-filter]')]
const scenes = [...document.querySelectorAll('[data-scene]')]
const sets = {
  skill: ['@linxin666/dsh-client-ui-skill-explorer', '@lanfeng97/dsh-skill-groups', 'dsh-skill-eval', '@lukstei/dsh-yaml-workflow'],
  office: ['dsh-table-ingest', 'dsh-csv-analyst', 'dsh-plugin-mermaid-gb-svg', 'dsh-office-tools'],
  fish: ['dsh-dafeiyu', 'dsh-character-cards', 'dsh-fish-mood'],
}
const terms = new Map(cards.map(c => [c, [c.dataset.id, c.querySelector('h3').textContent, c.querySelector('.blurb').textContent, c.querySelector('dd').textContent].join(' ').toLocaleLowerCase()]))
let group = 'all'
let scene = ''
function render() {
  const words = search.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean)
  let count = 0
  for (const card of cards) {
    const d = card.dataset
    const matchesBatch = batch.value === 'all' || batch.value === d.batch || (batch.value === 'top' && Number(d.rank) > 0 && Number(d.rank) <= 100)
    card.hidden = !(matchesBatch && (group === 'all' || d.group === group) && (!scene || sets[scene].includes(d.id)) && words.every(w => terms.get(card).includes(w)))
    if (!card.hidden) count++
  }
  filters.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === group && !scene)))
  scenes.forEach(b => b.setAttribute('aria-pressed', String(scene === b.dataset.scene)))
  document.querySelector('#result').textContent = '显示 ' + count + ' / ' + cards.length + ' 个插件'
  document.querySelector('#empty').hidden = Boolean(count)
  reset.hidden = group === 'all' && !scene && !words.length && batch.value === 'all' && sort.value === 'downloads'
}
function order() {
  const field = sort.value
  cards.sort((a, b) => {
    if (field === 'title') return a.querySelector('h3').textContent.localeCompare(b.querySelector('h3').textContent, 'zh-CN')
    if (field === 'rank') return (Number(a.dataset.rank) || Infinity) - (Number(b.dataset.rank) || Infinity) || Number(b.dataset.downloads) - Number(a.dataset.downloads)
    return Number(b.dataset.downloads) - Number(a.dataset.downloads) || a.dataset.id.localeCompare(b.dataset.id, 'en')
  })
  cards.forEach(c => grid.append(c))
}
filters.forEach(b => b.addEventListener('click', () => { group = b.dataset.filter; scene = ''; render() }))
scenes.forEach(b => b.addEventListener('click', () => { scene = scene === b.dataset.scene ? '' : b.dataset.scene; group = 'all'; search.value = ''; batch.value = 'all'; render() }))
sort.addEventListener('change', () => { order(); render() })
batch.addEventListener('change', render)
search.addEventListener('input', render)
search.addEventListener('keydown', e => { if (e.key === 'Escape') { search.value = ''; render() } })
reset.addEventListener('click', () => { group = 'all'; scene = ''; search.value = ''; batch.value = 'all'; sort.value = 'downloads'; order(); render() })
grid.addEventListener('click', async e => {
  const b = e.target.closest('.copy')
  if (!b) return
  const code = b.previousElementSibling
  try {
    if (!navigator.clipboard?.writeText) throw Error()
    await navigator.clipboard.writeText(code.textContent)
    b.textContent = '已复制'
  } catch {
    const range = document.createRange()
    range.selectNodeContents(code)
    const selection = getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    b.textContent = '已选中'
  }
  setTimeout(() => { b.textContent = '复制' }, 1600)
})
render()
