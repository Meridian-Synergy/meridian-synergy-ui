<script setup lang="ts">
/**
 * MsConstellation: interactive "night sky" explorer for a list of organisations.
 * Each item is a star grouped by sector; shared providers are hubs linking their clients.
 * The figures, filters and table render server side (SEO); the canvas map is client only.
 * Colours come exclusively from the design-system tokens (navy sky, white/sky/gold stars,
 * orange providers).
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

export interface ConstellationSource {
  t: 'organisation' | 'presse' | 'hibp' | 'revendication'
  m: string
  u: string
  d: string | null
}
export interface ConstellationItem {
  n: string
  sub: string | null
  s: string
  l: 'A' | 'B' | 'C'
  zr: boolean
  k: string
  d: string
  p: string | null
  pd: string | null
  g: string | null
  f: 'oui' | 'incertain'
  ni: number
  c: boolean
  src: ConstellationSource[]
}

const props = withDefaults(defineProps<{
  items: ConstellationItem[]
  sectors: Record<string, string>
  natures?: Record<string, string>
  pageSize?: number
  /** Number of independent sources from which a star gets a halo. */
  haloFrom?: number
  /** First and last day of the timeline (YYYY-MM-DD). */
  start?: string
  end?: string
}>(), {
  natures: () => ({ fuite_donnees: 'fuite de données', rancongiciel: 'rançongiciel', indisponibilite: 'indisponibilité', autre: 'autre' }),
  pageSize: 50,
  haloFrom: 5,
  start: '2026-01-01',
  end: '2026-12-27',
})

const LEVEL_LABEL: Record<string, string> = {
  A: "Confirmée par l'organisation",
  B: 'Rapportée par la presse',
  C: 'Revendiquée seulement',
}
const SOURCE_LABEL: Record<string, string> = {
  organisation: "Communication de l'organisation",
  presse: 'Presse',
  hibp: 'Have I Been Pwned',
  revendication: 'Revendication des attaquants',
}
const MONTHS = ['', 'janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']

const levelText = (x: ConstellationItem) => (x.l === 'B' && x.zr ? 'Revendication relayée par ZATAZ' : LEVEL_LABEL[x.l])
const fmtDate = (d?: string | null) => (d ? d.split('-').reverse().join('/') : '')
const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, '') } catch { return '' } }
const safeUrl = (u?: string) => (/^https?:\/\//i.test(u ?? '') ? u! : '#')

// ---------- filters (shared by map and table) ----------
const query = ref('')
const sector = ref('')
const level = ref('')
const claimedOnly = ref(false)
const includeUncertain = ref(true)
const nature = ref('')
const month = ref('')
const multiSource = ref(false)
const viaProvider = ref(false)
const day = ref<string | null>(null) // null = whole year

const sectorKeys = computed(() => {
  const count = (s: string) => props.items.filter(x => x.s === s).length
  return Object.keys(props.sectors).filter(count).sort((a, b) => count(b) - count(a))
})
const sectorCount = (s: string) => props.items.filter(x => x.s === s).length
const natureKeys = computed(() => [...new Set(props.items.map(x => x.k))])
const monthKeys = computed(() => [...new Set(props.items.map(x => x.d.slice(0, 7)))].sort())

function matchesMap(x: ConstellationItem): boolean {
  const q = query.value.trim().toLowerCase()
  if (sector.value && x.s !== sector.value) return false
  if (!includeUncertain.value && x.f !== 'oui') return false
  if (claimedOnly.value && !x.c) return false
  if (level.value && !level.value.includes(x.l)) return false
  if (q && ![x.n, x.sub, x.p, x.g].some(v => (v ?? '').toLowerCase().includes(q))) return false
  return true
}
const lit = (x: ConstellationItem) => !day.value || x.d <= day.value
const visible = computed(() => props.items.filter(x => matchesMap(x) && lit(x)))

const rows = computed(() => visible.value.filter(x =>
  (!nature.value || x.k === nature.value) &&
  (!month.value || x.d.startsWith(month.value)) &&
  (!multiSource.value || x.ni >= 3) &&
  (!viaProvider.value || !!(x.p || x.g))))

type SortKey = 'n' | 's' | 'd' | 'l' | 'ni'
const sortKey = ref<SortKey>('n')
const sortDir = ref(1)
function sortBy(k: SortKey) {
  sortDir.value = sortKey.value === k ? -sortDir.value : (k === 'd' || k === 'ni' ? -1 : 1)
  sortKey.value = k
  page.value = 0
}
const sorted = computed(() => {
  const key: Record<SortKey, (x: ConstellationItem) => string | number> = {
    n: x => x.n.toLowerCase(), s: x => props.sectors[x.s] ?? x.s, d: x => x.d, l: x => x.l, ni: x => x.ni,
  }
  const f = key[sortKey.value]
  return [...rows.value].sort((a, b) => {
    const A = f(a), B = f(b)
    return (A < B ? -1 : A > B ? 1 : a.n.localeCompare(b.n, 'fr')) * sortDir.value
  })
})
const page = ref(0)
const pageCount = computed(() => Math.max(1, Math.ceil(sorted.value.length / props.pageSize)))
// Server render and hydration list every row so the static HTML is fully indexable;
// pagination starts once the component is mounted in the browser.
const mounted = ref(false)
const pageRows = computed(() => (mounted.value ? sorted.value.slice(page.value * props.pageSize, (page.value + 1) * props.pageSize) : sorted.value))
watch([query, sector, level, claimedOnly, includeUncertain, nature, month, multiSource, viaProvider, day], () => { page.value = 0 })
function clearTableFilters() { nature.value = ''; month.value = ''; multiSource.value = false; viaProvider.value = false }

// ---------- selection ----------
interface Hub { k: string, ids: number[], x: number, y: number, r: number }
const selected = ref<ConstellationItem | null>(null)
const selectedHub = ref<Hub | null>(null)
function selectProvider(name: string) { query.value = name; selected.value = null }

// ---------- canvas map (client only) ----------
const stage = ref<HTMLDivElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const tip = ref<{ x: number, y: number, title: string, text: string } | null>(null)
const playing = ref(false)
const dayIndex = ref(0)
const DAY_MS = 864e5
const t0 = Date.parse(props.start)
const dayCount = Math.round((Date.parse(props.end) - t0) / DAY_MS)
const dayLabel = computed(() => fmtDate(new Date(t0 + dayIndex.value * DAY_MS).toISOString().slice(0, 10)))

let cleanup: (() => void) | null = null
let redraw: () => void = () => {}

onMounted(async () => {
  mounted.value = true
  dayIndex.value = dayCount
  const [{ forceSimulation, forceX, forceY, forceCollide, forceLink }, { zoom, zoomIdentity }, { select }] = await Promise.all([
    import('d3-force'), import('d3-zoom'), import('d3-selection'),
  ])
  const cv = canvas.value!, st = stage.value!, ctx = cv.getContext('2d')!
  const css = getComputedStyle(st)
  const token = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback
  const C = {
    A: token('--ms-color-white', '#FFFFFF'),
    B: token('--ms-color-sky', '#00AAEF'),
    Cc: token('--ms-color-gold', '#C9A84C'),
    provider: token('--ms-color-orange', '#F05A28'),
    label: token('--ms-color-muted', '#8C95AA'),
  }
  const LEVEL_COLOR: Record<string, string> = { A: C.A, B: C.B, C: C.Cc }
  const NARROW = 440
  const LABEL_FONT = `700 13px ${token('--ms-font-condensed', 'Barlow Condensed, sans-serif')}`
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

  // layout: one anchor per sector on an ellipse
  const secs = sectorKeys.value, R = 420
  const anchor: Record<string, { x: number, y: number, lx?: number, ly?: number }> = {}
  secs.forEach((s, i) => { const a = i / secs.length * Math.PI * 2 - Math.PI / 2; anchor[s] = { x: Math.cos(a) * R, y: Math.sin(a) * R * 0.78 } })
  type Node = { i: number, x: number, y: number, r: number, halo: boolean, d: ConstellationItem }
  const nodes: Node[] = props.items.map((d, i) => ({
    i, d, x: anchor[d.s].x + (Math.random() - 0.5) * 60, y: anchor[d.s].y + (Math.random() - 0.5) * 60,
    r: 1.6 + Math.min(3.2, Math.sqrt(d.ni) * 0.9) + (d.l === 'A' ? 0.6 : 0), halo: d.ni >= props.haloFrom,
  }))
  const byProvider = new Map<string, number[]>()
  props.items.forEach((x, i) => { if (x.p) byProvider.set(x.p, [...(byProvider.get(x.p) ?? []), i]) })
  const hubs: (Hub & { hub: true })[] = [...byProvider.entries()].filter(([, ids]) => ids.length > 1).map(([k, ids]) => ({
    k, ids, hub: true, r: 3 + Math.sqrt(ids.length) * 1.6,
    x: ids.reduce((t, i) => t + nodes[i].x, 0) / ids.length, y: ids.reduce((t, i) => t + nodes[i].y, 0) / ids.length,
  }))
  const links = hubs.flatMap(h => h.ids.map(i => ({ source: h, target: nodes[i] })))
  const all: any[] = [...nodes, ...hubs]
  const sim = forceSimulation(all)
    .force('x', forceX((n: any) => (n.hub ? 0 : anchor[n.d.s].x)).strength((n: any) => (n.hub ? 0.002 : 0.09)))
    .force('y', forceY((n: any) => (n.hub ? 0 : anchor[n.d.s].y)).strength((n: any) => (n.hub ? 0.002 : 0.09)))
    .force('c', forceCollide((n: any) => n.r + 1.2))
    .force('l', forceLink(links as any).strength(0.03).distance(60))
    .stop()
  for (let k = 0; k < 260; k++) sim.tick()
  secs.forEach(s => {
    const xs = nodes.filter(n => n.d.s === s)
    anchor[s].lx = xs.reduce((t, n) => t + n.x, 0) / xs.length
    anchor[s].ly = Math.min(...xs.map(n => n.y)) - 14
  })
  const ext = all.reduce((e, n) => [Math.min(e[0], n.x), Math.max(e[1], n.x), Math.min(e[2], n.y - 30), Math.max(e[3], n.y)], [1e9, -1e9, 1e9, -1e9])
  const stars = Array.from({ length: 220 }, () => [Math.random(), Math.random(), Math.random() * 0.9 + 0.2])

  let W = 0, H = 0, T = { k: 1, x: 0, y: 0 }, Z = zoomIdentity
  const X = (n: { x: number }) => Z.x + Z.k * (n.x * T.k + T.x)
  const Y = (n: { y: number }) => Z.y + Z.k * (n.y * T.k + T.y)
  const RS = (r: number) => Math.min(14, Math.max(1.2, r * T.k * 1.4 * Z.k ** 0.35))
  const on = (n: Node) => matchesMap(n.d)
  const isLit = (n: Node) => lit(n.d)
  let hover: any = null

  function draw() {
    if (!W) return
    const now = performance.now()
    ctx.clearRect(0, 0, W, H)
    for (const [a, b, o] of stars) { ctx.fillStyle = `rgba(220,228,245,${o * 0.3})`; ctx.fillRect(a * W, b * H, 1, 1) }
    const act = hover
    ctx.lineWidth = 0.6
    for (const l of links) {
      if (!isLit(l.target)) continue
      const hl = act && (act === l.source || act === l.target || act?.d?.p === l.source.k) || selectedHub.value?.k === l.source.k
      ctx.strokeStyle = C.provider
      ctx.globalAlpha = hl ? 0.85 : on(l.target) ? 0.16 : 0.03
      ctx.beginPath(); ctx.moveTo(X(l.source), Y(l.source)); ctx.lineTo(X(l.target), Y(l.target)); ctx.stroke()
    }
    ctx.globalAlpha = 1
    for (const n of nodes) {
      if (!isLit(n)) continue
      const r = RS(n.r), x = X(n), y = Y(n), o = on(n)
      if (n.halo && o) {
        const ph = reduced ? 0.6 : 0.5 + 0.5 * Math.sin(now / 650 + n.i), hr = r * (2.6 + ph * 1.8)
        const g = ctx.createRadialGradient(x, y, r * 0.6, x, y, hr)
        g.addColorStop(0, `rgba(201,168,76,${0.45 + 0.25 * ph})`); g.addColorStop(1, 'rgba(201,168,76,0)')
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, hr, 0, 7); ctx.fill()
      }
      ctx.fillStyle = o ? LEVEL_COLOR[n.d.l] : 'rgba(140,149,170,.14)'
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill()
    }
    if (Z.k >= 3) {
      ctx.font = `12px ${token('--ms-font-body', 'Barlow, sans-serif')}`; ctx.fillStyle = 'rgba(236,238,243,.85)'
      for (const n of nodes) { if (!on(n) || !isLit(n)) continue; const x = X(n), y = Y(n); if (x < -50 || x > W || y < 0 || y > H) continue; ctx.fillText(n.d.n, x + RS(n.r) + 3, y + 4) }
    }
    for (const h of hubs) {
      if (day.value && !h.ids.some(i => isLit(nodes[i]))) continue
      ctx.fillStyle = C.provider; ctx.beginPath(); ctx.arc(X(h), Y(h), Math.max(2.5, h.r * T.k * 1.3 * Math.sqrt(Z.k)), 0, 7); ctx.fill()
      if (h.ids.length >= 5 || Z.k >= 3) {
        ctx.font = `600 12px ${token('--ms-font-body', 'Barlow, sans-serif')}`; ctx.fillStyle = '#FFD0C2'
        // Name on the right of the hub, or on its left when it would leave the frame.
        const right = X(h) + 7 + ctx.measureText(h.k).width <= W - 4
        ctx.textAlign = right ? 'start' : 'end'; ctx.fillText(h.k, right ? X(h) + 7 : X(h) - 7, Y(h) + 4); ctx.textAlign = 'start'
      }
    }
    ctx.font = LABEL_FONT; ctx.textAlign = 'center'
    // Sector labels stay inside the frame and never overlap: a label that would collide
    // with one already placed moves down one line at a time.
    const placed: { x0: number, x1: number, y0: number, y1: number }[] = []
    // On a narrow frame, 17 labels cannot fit around the sky: only the selected sector
    // is named until the reader zooms in.
    const labelled = W >= NARROW || Z.k >= 2 ? secs : secs.filter(s => s === sector.value)
    for (const s of labelled) {
      const a = anchor[s], w = ctx.measureText(props.sectors[s]!).width, half = w / 2 + 4
      const x = Math.min(Math.max(X({ x: a.lx! }), half), W - half)
      let y = Y({ y: a.ly! })
      for (let tries = 0; tries < 4 && placed.some(r => x - half < r.x1 && x + half > r.x0 && y - 12 < r.y1 && y + 2 > r.y0); tries++) y += 14
      placed.push({ x0: x - half, x1: x + half, y0: y - 12, y1: y + 2 })
      ctx.fillStyle = sector.value && sector.value !== s ? 'rgba(140,149,170,.3)' : C.label
      ctx.fillText(props.sectors[s]!, x, y)
    }
    ctx.textAlign = 'start'
    if (act) {
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(X(act), Y(act), Math.max(5, RS(act.r || 3) + 4), 0, 7); ctx.stroke(); ctx.lineWidth = 0.6
    }
  }
  redraw = draw

  function resize() {
    const r = st.getBoundingClientRect(), p = devicePixelRatio || 1
    W = r.width; H = r.height; cv.width = W * p; cv.height = H * p; ctx.setTransform(p, 0, 0, p, 0, 0)
    // keep the clusters clear of the zoom buttons (top) and the timeline (bottom)
    ctx.font = LABEL_FONT
    // Wide frames keep room for half the widest label on each side; narrow ones give
    // the whole width to the stars and show labels on demand (see draw).
    const side = W >= NARROW ? Math.max(...secs.map(s => ctx.measureText(props.sectors[s]!).width)) / 2 + 8 : 8
    const timeline = st.querySelector<HTMLElement>('.timeline')
    const top = 64, bottom = (timeline?.offsetHeight ?? 56) + 28, h = Math.max(120, H - top - bottom)
    const w = Math.max(120, W - 2 * side)
    const [a, b, c, d] = ext, k = Math.min(w / (b - a + 20), h / (d - c + 40))
    T = { k, x: W / 2 - (a + b) / 2 * k, y: top + h / 2 - (c + d) / 2 * k }
    draw()
  }
  function pick(e: PointerEvent | MouseEvent) {
    const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top
    let best: any = null, bd = (Z.k > 2 ? 10 : 14) ** 2
    for (const n of [...hubs, ...nodes.filter(n => on(n) && isLit(n))]) { const dx = X(n) - mx, dy = Y(n) - my, dd = dx * dx + dy * dy; if (dd < bd) { bd = dd; best = n } }
    return best
  }
  const zm = zoom<HTMLCanvasElement, unknown>().scaleExtent([0.6, 40]).clickDistance(4).on('zoom', (e: any) => { Z = e.transform; draw() })
  const sel = select(cv).call(zm as any).on('dblclick.zoom', null)
  const zoomBy = (f: number) => sel.call(zm.scaleBy as any, f)
  ;(st as any).__zoomBy = zoomBy
  ;(st as any).__zoomReset = () => sel.call(zm.transform as any, zoomIdentity)

  const onMove = (e: PointerEvent) => {
    const n = e.buttons ? null : pick(e)
    if (n !== hover) { hover = n; draw() }
    if (!n || e.pointerType === 'touch') { tip.value = null; return }
    const r = st.getBoundingClientRect()
    tip.value = n.hub
      ? { x: e.clientX - r.left, y: e.clientY - r.top, title: n.k, text: `Prestataire · ${n.ids.length} victimes` }
      : { x: e.clientX - r.left, y: e.clientY - r.top, title: n.d.n, text: `${props.sectors[n.d.s]} · ${fmtDate(n.d.d)} · ${levelText(n.d)}` }
  }
  const onLeave = () => { hover = null; tip.value = null; draw() }
  const onClick = (e: MouseEvent) => {
    const n = pick(e)
    tip.value = null
    if (!n) { selected.value = null; selectedHub.value = null } else if (n.hub) { selectedHub.value = n; selected.value = null } else { selected.value = n.d; selectedHub.value = null }
    draw()
  }
  cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerleave', onLeave); cv.addEventListener('click', onClick)
  const ro = new ResizeObserver(resize); ro.observe(st)
  let last = 0, raf = 0
  const loop = (t: number) => { raf = requestAnimationFrame(loop); if (t - last < 45) return; last = t; if (!reduced || playing.value) draw() }
  raf = requestAnimationFrame(loop)
  const stopWatch = watch([query, sector, level, claimedOnly, includeUncertain, day, selectedHub], draw)
  cleanup = () => { ro.disconnect(); cancelAnimationFrame(raf); stopWatch(); cv.removeEventListener('pointermove', onMove); cv.removeEventListener('pointerleave', onLeave); cv.removeEventListener('click', onClick) }
})
onBeforeUnmount(() => { cleanup?.(); stopPlay() })

// ---------- timeline ----------
let timer: ReturnType<typeof setInterval> | null = null
function setDay(i: number) {
  dayIndex.value = Math.max(0, Math.min(dayCount, i))
  day.value = dayIndex.value >= dayCount ? null : new Date(t0 + dayIndex.value * DAY_MS).toISOString().slice(0, 10)
}
function stopPlay() { playing.value = false; if (timer) clearInterval(timer); timer = null }
function togglePlay() {
  if (playing.value) { stopPlay(); return }
  if (dayIndex.value >= dayCount) setDay(0)
  playing.value = true
  timer = setInterval(() => { setDay(dayIndex.value + 1); if (dayIndex.value >= dayCount) stopPlay() }, 60)
}
// ---------- full screen ----------
// The Fullscreen API where the browser offers it on an element; elsewhere (iPhone Safari)
// the map and its panel cover the window instead. Escape leaves both modes.
const sky = ref<HTMLDivElement | null>(null)
const nativeFull = ref(false)
const expanded = ref(false)
const fullscreen = computed(() => nativeFull.value || expanded.value)
function setExpanded(on: boolean) {
  expanded.value = on
  document.documentElement.style.overflow = on ? 'hidden' : ''
}
async function toggleFullscreen() {
  if (document.fullscreenElement) { await document.exitFullscreen(); return }
  if (expanded.value) { setExpanded(false); return }
  const el = sky.value
  if (el?.requestFullscreen) {
    try { await el.requestFullscreen(); return } catch { /* refused: fall back to covering the window */ }
  }
  setExpanded(true)
}
const onFullscreenChange = () => { nativeFull.value = document.fullscreenElement === sky.value }
const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && expanded.value) setExpanded(false) }
onMounted(() => {
  document.addEventListener('fullscreenchange', onFullscreenChange)
  document.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  document.removeEventListener('fullscreenchange', onFullscreenChange)
  document.removeEventListener('keydown', onKey)
  if (expanded.value) setExpanded(false)
})

const zoomIn = () => (stage.value as any)?.__zoomBy?.(1.8)
const zoomOut = () => (stage.value as any)?.__zoomBy?.(1 / 1.8)
const zoomReset = () => (stage.value as any)?.__zoomReset?.()
const hubVictims = computed(() => selectedHub.value ? selectedHub.value.ids.map(i => props.items[i]) : [])
</script>

<template>
  <div class="ms-constellation">
    <div ref="sky" class="sky" :class="{ 'sky--expanded': expanded, 'sky--full': fullscreen }">
      <div ref="stage" class="stage">
        <canvas ref="canvas" class="canvas" role="img" :aria-label="`Constellation de ${items.length} organisations par secteur`" />
        <div class="zoom">
          <button type="button" aria-label="Zoomer" @click="zoomIn">+</button>
          <button type="button" aria-label="Dézoomer" @click="zoomOut">−</button>
          <button type="button" @click="zoomReset">Tout voir</button>
          <button type="button" class="full" :aria-pressed="fullscreen" @click="toggleFullscreen">{{ fullscreen ? 'Quitter le plein écran' : 'Plein écran' }}</button>
        </div>
        <div v-if="tip" class="tip" :style="{ left: `${tip.x + 16}px`, top: `${tip.y + 16}px` }">
          <b>{{ tip.title }}</b><span>{{ tip.text }}</span>
        </div>
        <div class="timeline">
          <button type="button" class="play" :aria-label="playing ? 'Pause' : 'Lire l’année'" @click="togglePlay">{{ playing ? '❚❚' : '▶' }}</button>
          <input type="range" min="0" :max="dayCount" :value="dayIndex" aria-label="Date" @input="stopPlay(); setDay(+($event.target as HTMLInputElement).value)">
          <span class="day">{{ dayLabel }} · {{ visible.length.toLocaleString('fr-FR') }} victimes</span>
        </div>
      </div>

      <aside class="side">
        <label>Chercher une organisation, un prestataire ou un groupe
          <input v-model="query" type="search" placeholder="ex. La Poste, Almerys, qilin">
        </label>
        <label>Secteur
          <select v-model="sector">
            <option value="">Tous les secteurs</option>
            <option v-for="s in sectorKeys" :key="s" :value="s">{{ sectors[s] }} ({{ sectorCount(s) }})</option>
          </select>
        </label>
        <label>Niveau de preuve
          <select v-model="level">
            <option value="">Tous les niveaux</option>
            <option value="A">Confirmée par l'organisation</option>
            <option value="AB">Confirmée par l'organisation ou la presse</option>
            <option value="C">Revendiquée seulement</option>
          </select>
        </label>
        <label class="chk"><input v-model="includeUncertain" type="checkbox"> Inclure les organisations dont l'attache française est probable</label>
        <label class="chk"><input v-model="claimedOnly" type="checkbox"> Seulement les attaques revendiquées</label>
        <ul class="legend">
          <li><i class="lv-A" />Confirmée par l'organisation</li>
          <li><i class="lv-B" />Rapportée par la presse</li>
          <li><i class="lv-C" />Revendiquée seulement</li>
          <li><i class="lv-P" />Prestataire</li>
        </ul>

        <div v-if="selected" class="card" aria-live="polite">
          <p class="eyebrow">Étoile sélectionnée</p>
          <h3>{{ selected.n }}</h3>
          <p class="meta">{{ selected.sub ? `${selected.sub} · ` : '' }}{{ sectors[selected.s] }}<template v-if="selected.f === 'incertain'"> · lien avec la France probable</template></p>
          <p><span class="level" :class="`lv-${selected.l}`">{{ levelText(selected) }}</span></p>
          <p class="meta">Révélée le {{ fmtDate(selected.d) }} · {{ natures[selected.k] ?? selected.k }}{{ selected.c ? ', revendiquée' : '' }}</p>
          <p v-if="selected.p" class="meta"><button type="button" class="link" @click="selectProvider(selected.p)">Voir les autres victimes de {{ selected.p }}</button></p>
          <p v-if="selected.g" class="meta"><button type="button" class="link" @click="selectProvider(selected.g)">Voir les autres victimes revendiquées par {{ selected.g }}</button></p>
          <ul class="sources">
            <li v-for="s in selected.src" :key="s.u">
              <span class="meta">{{ SOURCE_LABEL[s.t] }}<template v-if="s.d"> · {{ fmtDate(s.d) }}</template></span><br>
              <a :href="safeUrl(s.u)" target="_blank" rel="noopener noreferrer">{{ s.m || host(s.u) }}</a> <span class="meta">{{ host(s.u) }}</span>
            </li>
          </ul>
        </div>
        <div v-else-if="selectedHub" class="card" aria-live="polite">
          <p class="eyebrow">Prestataire</p>
          <h3>{{ selectedHub.k }}</h3>
          <p class="meta">{{ selectedHub.ids.length }} victimes rattachées · <button type="button" class="link" @click="selectProvider(selectedHub.k)">Les isoler</button></p>
          <ul class="sources">
            <li v-for="x in hubVictims" :key="x.n">
              {{ x.n }} <span class="meta">· {{ fmtDate(x.d) }} · {{ levelText(x) }}</span><br>
              <a v-if="x.src[0]" :href="safeUrl(x.src[0].u)" target="_blank" rel="noopener noreferrer">{{ x.src[0].m || host(x.src[0].u) }}</a>
            </li>
          </ul>
        </div>
        <p v-else class="hint">Cliquez sur une étoile : sa fiche et ses sources s’affichent ici.</p>
      </aside>
    </div>

    <section class="table-block">
      <h2>{{ rows.length === items.length ? 'Toutes les victimes' : `${rows.length.toLocaleString('fr-FR')} victimes pour ces filtres` }}</h2>
      <div class="filters">
        <label>Nature
          <select v-model="nature"><option value="">Toutes</option><option v-for="k in natureKeys" :key="k" :value="k">{{ natures[k] ?? k }}</option></select>
        </label>
        <label>Mois de la révélation
          <select v-model="month"><option value="">Tous</option><option v-for="m in monthKeys" :key="m" :value="m">{{ MONTHS[+m.slice(5)] }} {{ m.slice(0, 4) }}</option></select>
        </label>
        <label class="chk"><input v-model="multiSource" type="checkbox"> Au moins trois sources indépendantes</label>
        <label class="chk"><input v-model="viaProvider" type="checkbox"> Via un prestataire ou un groupe</label>
        <button type="button" class="ghost" @click="clearTableFilters">Effacer</button>
      </div>
      <p class="hint">Le tableau suit aussi les filtres de la carte et la date de la frise. Cliquez sur un en-tête pour trier.</p>
      <div class="scroll">
        <table>
          <thead>
            <tr>
              <th><button type="button" @click="sortBy('n')">Organisation</button></th>
              <th><button type="button" @click="sortBy('s')">Secteur</button></th>
              <th><button type="button" @click="sortBy('d')">Révélée le</button></th>
              <th>Nature</th>
              <th><button type="button" @click="sortBy('l')">Niveau de preuve</button></th>
              <th>Prestataire ou groupe</th>
              <th><button type="button" @click="sortBy('ni')">Sources</button></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="x in pageRows" :key="x.n + x.d">
              <td><b>{{ x.n }}</b> <span v-if="x.sub" class="meta">{{ x.sub }}</span></td>
              <td>{{ sectors[x.s] }}</td>
              <td>{{ fmtDate(x.d) }}</td>
              <td>{{ natures[x.k] ?? x.k }}{{ x.c ? ', revendiquée' : '' }}</td>
              <td><span class="level" :class="`lv-${x.l}`">{{ levelText(x) }}</span></td>
              <td>{{ [x.p, x.g].filter(Boolean).join(' · ') }}</td>
              <td>
                <a v-if="x.src[0]" :href="safeUrl(x.src[0].u)" target="_blank" rel="noopener noreferrer">{{ x.src[0].m || host(x.src[0].u) }}</a>
                <details v-if="x.src.length > 1" class="more">
                  <summary>+{{ x.src.length - 1 }} source{{ x.src.length > 2 ? 's' : '' }}</summary>
                  <a v-for="s in x.src.slice(1)" :key="s.u" :href="safeUrl(s.u)" target="_blank" rel="noopener noreferrer">{{ s.m || host(s.u) }}</a>
                </details>
              </td>
            </tr>
            <tr v-if="!pageRows.length"><td colspan="7" class="hint">Aucune victime pour ces filtres.</td></tr>
          </tbody>
        </table>
      </div>
      <div class="pager">
        <button type="button" class="ghost" :disabled="page === 0" @click="page--">Précédent</button>
        <span class="hint">Page {{ page + 1 }} sur {{ pageCount }} · {{ sorted.length.toLocaleString('fr-FR') }} organisations</span>
        <button type="button" class="ghost" :disabled="page >= pageCount - 1" @click="page++">Suivant</button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.ms-constellation { font-family: var(--ms-font-body); color: var(--ms-color-navy); }
.sky { display: grid; grid-template-columns: 1fr 320px; border-radius: var(--ms-radius-lg); overflow: hidden; box-shadow: var(--ms-shadow-md); background: var(--ms-color-dark-bg); }
.stage { position: relative; height: min(78vh, 720px); background: radial-gradient(ellipse at 50% 40%, var(--ms-color-navy), var(--ms-color-dark-bg) 70%); }
.canvas { display: block; width: 100%; height: 100%; cursor: grab; touch-action: none; }
.zoom { position: absolute; top: var(--ms-space-md); left: var(--ms-space-md); display: flex; gap: var(--ms-space-xs); }
.zoom button, .play { background: var(--ms-color-dark-bg2); color: var(--ms-color-white); border: 1px solid rgba(255,255,255,.15); border-radius: var(--ms-radius-md); min-width: 40px; height: 40px; padding: 0 var(--ms-space-md); font: inherit; cursor: pointer; }
.zoom button:focus-visible, .play:focus-visible { outline: 2px solid var(--ms-color-sky); outline-offset: 2px; }
.tip { position: absolute; pointer-events: none; background: var(--ms-color-dark-bg2); color: var(--ms-color-white); border: 1px solid rgba(255,255,255,.15); border-radius: var(--ms-radius-md); padding: var(--ms-space-sm) var(--ms-space-md); display: grid; gap: 2px; font-size: 13px; max-width: 280px; box-shadow: var(--ms-shadow-lg); }
.tip span { color: var(--ms-color-muted); }
.timeline { position: absolute; left: var(--ms-space-md); right: var(--ms-space-md); bottom: var(--ms-space-md); display: flex; align-items: center; gap: var(--ms-space-md); background: rgba(16,25,44,.85); border: 1px solid rgba(255,255,255,.12); border-radius: var(--ms-radius-md); padding: var(--ms-space-sm); }
.timeline input { flex: 1; accent-color: var(--ms-color-gold); }
.day { color: var(--ms-color-white); font-family: var(--ms-font-data); font-size: 13px; white-space: nowrap; }
.play { background: var(--ms-color-gold); color: var(--ms-color-navy); border: 0; }
.side { background: var(--ms-color-white); padding: var(--ms-space-lg); display: grid; gap: var(--ms-space-md); align-content: start; overflow: auto; max-height: min(78vh, 720px); }
.side label, .filters label { min-width: 0; display: grid; gap: var(--ms-space-xs); font-size: 14px; font-weight: 600; }
input[type=search], select { box-sizing: border-box; width: 100%; min-width: 0; font: inherit; font-weight: 400; color: var(--ms-color-navy); border: 1px solid var(--ms-color-border); border-radius: var(--ms-radius-md); padding: var(--ms-space-sm) var(--ms-space-md); background: var(--ms-color-white); }
input[type=search]:focus-visible, select:focus-visible { outline: 2px solid var(--ms-color-sky); outline-offset: 1px; }
.chk { display: flex !important; grid-auto-flow: column; align-items: center; gap: var(--ms-space-sm) !important; font-weight: 400 !important; }
.legend { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; font-size: 13px; color: var(--ms-color-muted-strong); }
.legend i { display: inline-block; width: 10px; height: 10px; border-radius: 50%; margin-inline-end: var(--ms-space-sm); vertical-align: middle; border: 1px solid var(--ms-color-border); }
.legend .lv-A { background: var(--ms-color-white); } .legend .lv-B { background: var(--ms-color-sky); } .legend .lv-C { background: var(--ms-color-gold); } .legend .lv-P { background: var(--ms-color-orange); }
.card { border-top: 1px solid var(--ms-color-border); padding-top: var(--ms-space-md); }
.card h3 { margin: 0 0 var(--ms-space-xs); font-family: var(--ms-font-display); font-size: 20px; }
.eyebrow { margin: 0; font-size: 12px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; color: var(--ms-color-gold); }
.meta, .hint { color: var(--ms-color-muted-strong); font-size: 13px; }
.level { display: inline-block; font-size: 12px; padding: 1px 8px; border-radius: var(--ms-radius-full); border: 1px solid var(--ms-color-border); white-space: nowrap; }
.level.lv-A { border-color: var(--ms-color-navy); } .level.lv-B { border-color: var(--ms-color-sky-dark); color: var(--ms-color-sky-dark); } .level.lv-C { border-color: var(--ms-color-gold); color: #7A5F14; }
.sources { list-style: none; padding: 0; margin: var(--ms-space-sm) 0 0; display: grid; gap: var(--ms-space-sm); font-size: 14px; }
a { color: var(--ms-color-sky-dark); }
.link { background: none; border: 0; padding: 0; font: inherit; color: var(--ms-color-sky-dark); text-decoration: underline; cursor: pointer; }
.table-block { margin-top: var(--ms-space-xl); }
.table-block h2 { font-family: var(--ms-font-display); }
.filters select { width: auto; }
.filters { display: flex; flex-wrap: wrap; gap: var(--ms-space-md); align-items: end; }
.ghost { font: inherit; border: 1px solid var(--ms-color-border); background: var(--ms-color-white); color: var(--ms-color-navy); border-radius: var(--ms-radius-md); padding: var(--ms-space-sm) var(--ms-space-md); cursor: pointer; }
.ghost:disabled { opacity: .5; cursor: default; }
.scroll { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-size: 14px; margin-top: var(--ms-space-md); }
th, td { text-align: start; padding: var(--ms-space-sm); border-bottom: 1px solid var(--ms-color-border); vertical-align: top; }
th button { background: none; border: 0; font: inherit; font-weight: 700; color: var(--ms-color-navy); cursor: pointer; padding: 0; }
details.more summary { cursor: pointer; color: var(--ms-color-muted-strong); font-size: 13px; }
details.more a { display: block; margin-top: 4px; }
.pager { display: flex; gap: var(--ms-space-md); align-items: center; justify-content: center; margin-top: var(--ms-space-md); }
@media (max-width: 860px) {
  .sky { grid-template-columns: 1fr; }
  .stage { height: min(70vh, 130vw); }
  .side { max-height: none; }
  .timeline { flex-wrap: wrap; }
  .day { flex-basis: 100%; text-align: center; }
}
/* Full screen: native (:fullscreen) or covering the window (--expanded). */
.sky--expanded { position: fixed; inset: 0; z-index: 1000; border-radius: 0; }
.sky:fullscreen { border-radius: 0; width: 100vw; height: 100vh; }
.sky--full .stage { height: 100vh; height: 100dvh; }
.sky--full .side { max-height: 100vh; max-height: 100dvh; }
@media (max-width: 860px) { .sky--full { overflow: auto; } .sky--full .side { max-height: none; } }
/* Host pages may style bare elements (an article's prose, for instance): restate what
   this component relies on with enough specificity to win. */
.ms-constellation .side p, .ms-constellation .table-block p { margin: 0 0 var(--ms-space-sm); line-height: 1.5; }
.ms-constellation .meta, .ms-constellation .hint { font-size: 13px; color: var(--ms-color-muted-strong); }
.ms-constellation .legend, .ms-constellation .sources { display: grid; padding: 0; list-style: none; }
.ms-constellation .legend { gap: 4px; margin: 0; }
.ms-constellation .sources { gap: var(--ms-space-sm); margin: var(--ms-space-sm) 0 0; }
.ms-constellation .legend li { font-size: 13px; line-height: 1.5; color: var(--ms-color-muted-strong); }
.ms-constellation .sources li { font-size: 14px; line-height: 1.5; }
.ms-constellation .table-block h2 { margin: 0 0 var(--ms-space-md); padding: 0; border: 0; font-size: 1.5rem; }
.ms-constellation .card h3 { margin: 0 0 var(--ms-space-xs); font-size: 20px; }
</style>
