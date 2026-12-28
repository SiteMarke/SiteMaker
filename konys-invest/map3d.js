/* Konys Invest — 3D-карта: весь Алматы и пригород. MapLibre GL (BSD), свои тайлы на том же хостинге.
   Одна карта на весь сайт: первый экран, полная карта, страница участка и CRM берут её по очереди. */
window.KMap = (function () {
  'use strict';
  const BASE = new URL('map/', document.currentScript.src).href, V = '1', R = Math.PI / 180;
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches, phone = Math.min(innerWidth, screen.width || 9999) < 760;
  const BOX = [[76.36, 42.93], [77.74, 43.84]], CENTER = [43.2567, 76.943];
  let ml, map, box, pinBox, host = null, O = null, booting = null, failed = false, adm = null, styled = '', sel = null, selPlot = null;
  let pins = [], P = {}, mk = {}, vw = 1, vh = 1, tick = 0, cur = { lang: 'kk', night: false, base: 'relief', price: true, dist: true, b3d: true, poi: true };
  const FC = (f) => ({ type: 'FeatureCollection', features: f || [] });

  /* ---------- загрузка ---------- */
  const script = (u) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  const gun = async (f) => { const r = await fetch(BASE + f + '?v=' + (f === 'search.bin' ? '2' : V)); if (!r.ok) throw new Error(f); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))); };
  const fonts = () => Promise.race([Promise.all(['600 16px FX', '800 16px FX', '400 16px Golos'].flatMap((f) => ['Алматы', 'ңқғүұһәіө', 'Abc 123'].map((t) => document.fonts.load(f, t).catch(() => {})))), new Promise((r) => setTimeout(r, 2500))]);
  function boot() {
    return booting || (booting = (async () => {
      const c = document.createElement('canvas').getContext('webgl2'); if (!c) throw new Error('webgl2'); const x = c.getExtension('WEBGL_lose_context'); if (x) x.loseContext();
      const [m, , a] = await Promise.all([import(BASE + 'maplibre-gl.mjs?v=' + V), window.pmtiles || script(BASE + 'pmtiles.js?v=' + V), fetch(BASE + 'adm.json?v=' + V).then((r) => r.json()), fonts()]);
      ml = m; adm = a; const pr = new window.pmtiles.Protocol(); ml.addProtocol('pmtiles', pr.tile);
    })().catch((e) => { failed = true; booting = null; throw e; }));
  }

  /* ---------- цвет села по цене сотки: дешевле зелёный, дороже красный ---------- */
  const RAMP = [[0.8, [46, 143, 104]], [1.4, [140, 184, 84]], [2.2, [255, 193, 74]], [3.2, [240, 138, 60]], [4.6, [205, 72, 47]]];
  const color = (p) => { if (!p) return '#9DB3AA'; let i = 0; while (i < RAMP.length - 2 && p > RAMP[i + 1][0]) i++; const [a, A] = RAMP[i], [b, B] = RAMP[i + 1], t = Math.max(0, Math.min(1, (p - a) / (b - a))); return '#' + A.map((v, j) => Math.round(v + (B[j] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const mid = (p) => (p && p.pp ? (p.pp[0] + (p.from ? p.pp[0] : p.pp[1])) / 2 : 0);
  function admData() {
    const by = {}; (O.places || []).forEach((p) => { by[p.k] = p; });
    return FC(adm.adm.features.filter((f) => f.properties.t === 'd' || by[f.properties.id]).map((f) => (f.properties.t === 'd' ? f : { ...f, properties: { ...f.properties, col: color(mid(by[f.properties.id])) } })));
  }
  const names = () => [...new Set((O.places || []).flatMap((p) => [p.name, ...(p.names || [])]).concat('Асқар Тоқпанов ауылы', 'Аскар Токпанов', 'Жанадаур'))];
  const style = () => window.KMapStyle({ ...cur, no3d: !cur.b3d, nopoi: !cur.poi, adm: admData(), admp: adm.pts, hide: names(), src: (n) => 'pmtiles://' + BASE + n + '.pmtiles?v=' + V });

  /* ---------- значки на карте ---------- */
  const G = { school: ['#2F7DC1', 'M12 5 3 9.500l9 4.500 9-4.500ZM6.500 11.500V16c3 2.300 8 2.300 11 0v-4.500'], kinder: ['#E08A2E', 'M12 4v0a3 3 0 1 1 0 6 3 3 0 0 1 0-6ZM7 20c0-4 2-7 5-7s5 3 5 7'], uni: ['#2F7DC1', 'M12 5 3 9.500l9 4.500 9-4.500ZM6.500 11.500V16c3 2.300 8 2.300 11 0v-4.500'], hosp: ['#D2432E', 'M12 5v14M5 12h14'], clinic: ['#D2432E', 'M12 7v10M7 12h10'], pharm: ['#3A9A5B', 'M12 6v12M6 12h12'], mall: ['#8A5BB5', 'M6 8.500h12l1 11H5ZM9 8.500a3 3 0 0 1 6 0'], super: ['#8A5BB5', 'M4 5h2.500l2 10h9l2-7H7.500M10 19h.01M16 19h.01'], shop: ['#8A5BB5', 'M5 10v9h14v-9M4 10l2-5h12l2 5Z'], market: ['#8A5BB5', 'M5 10v9h14v-9M4 10l2-5h12l2 5Z'], build: ['#8A6A3A', 'm6 18 8-8M12.500 6.500l5 5 2-2-5-5Z'], bus: ['#2C8566', 'M6 6h12v10H6ZM6 11h12M8.500 19v-3M15.500 19v-3'], busst: ['#2C8566', 'M6 6h12v10H6ZM6 11h12M8.500 19v-3M15.500 19v-3'], metro: ['#D2432E', 'M5 18 9 6l3 7 3-7 4 12'], rail: ['#4C5F5A', 'M7 5h10v10H7ZM7 10h10M8 19l2-4M16 19l-2-4'], air: ['#2F7DC1', 'M12 3.500v17M12 9 3.500 14M12 9l8.500 5M12 18l-3 2.500M12 18l3 2.500'], fuel: ['#8A6A3A', 'M6 20V5h8v15M5 20h10M14 10h2.500v6.500a1.500 1.500 0 0 0 3 0V9L17 6.500'], park: ['#2F8A4B', 'M12 20v-7M12 4c3.500 0 5.500 3 5 5.500 2 2.500-1 5-5 4-4 1-7-1.500-5-4C6.500 7 8.500 4 12 4Z'], stadium: ['#2F8A4B', 'M4 12c0-3 3.500-5 8-5s8 2 8 5-3.500 5-8 5-8-2-8-5ZM8 12h8'], sight: ['#B5782A', 'm12 4.500 2.300 4.900 5.200.7-3.800 3.700 1 5.300L12 16.500l-4.700 2.600 1-5.300-3.800-3.700 5.200-.7Z'], museum: ['#8A6A3A', 'M4 9.500 12 5l8 4.500ZM6 19h12M7.500 10v8M12 10v8M16.500 10v8'], theatre: ['#8A6A3A', 'M4 9.500 12 5l8 4.500ZM6 19h12M7.500 10v8M12 10v8M16.500 10v8'], cinema: ['#8A6A3A', 'M5 7h14v10H5ZM9 7v10M15 7v10'], mosque: ['#2C8566', 'M15.500 6.500a6 6 0 1 0 0 11 7 7 0 0 1 0-11Z'], church: ['#8A6A3A', 'M12 4v16M8 9h8'], bank: ['#4C5F5A', 'M4 9.500 12 5l8 4.500ZM6 19h12M7.500 10v8M16.500 10v8'], food: ['#C9743A', 'M8 4v7M6 4v4a2 2 0 0 0 4 0V4M8 11v9M16 4c-2 2-2 6 0 8v8'], hotel: ['#4C5F5A', 'M4 18V7M4 14h16v4M8 14v-3h9a3 3 0 0 1 3 3'], post: ['#4C5F5A', 'M4 7h16v10H4ZM4 7l8 6 8-6'], police: ['#2F5C9C', 'm12 4 7 3v5c0 4-3 7-7 8.500C8 19 5 16 5 12V7Z'], fire: ['#D2432E', 'M12 4c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 .5 1.500 1.500 2 2 2 1-3-1-5 1-8Z'], road: ['#8A6A3A', 'M8 20 10 4M16 20 14 4M12 6v2.500M12 11v2.500M12 16v2.500'], water: ['#2F7DC1', 'M12 4c4 4.500 5.500 7 5.500 9.500a5.500 5.500 0 0 1-11 0C6.500 11 8 8.500 12 4Z'], office: ['#1F6A52', 'M5 20V9l7-4 7 4v11M9.500 20v-5h5v5M9 11.500h.01M15 11.500h.01'], other: ['#E08A2E', 'm12 4.500 2.300 4.900 5.200.7-3.800 3.700 1 5.300L12 16.500l-4.700 2.600 1-5.300-3.800-3.700 5.200-.7Z'], lead: ['#D2432E', 'M5 6h14v10h-7l-4 3.500V16H5Z'], hall: ['#4C5F5A', 'M4 9.500 12 5l8 4.500ZM6 19h12M7.500 10v8M12 10v8M16.500 10v8'] };
  async function icon(id) {
    if (!map || map.hasImage(id)) return; const k = 2, N = cur.night; let c = document.createElement('canvas'), g;
    if (id === 'peak') { c.width = c.height = 13 * k; g = c.getContext('2d'); g.scale(k, k); g.beginPath(); g.moveTo(6.5, 1.5); g.lineTo(12, 11.5); g.lineTo(1, 11.5); g.closePath(); g.fillStyle = N ? '#DDEBEE' : '#1E3E4A'; g.strokeStyle = N ? '#10262B' : '#fff'; g.lineWidth = 1.6; g.stroke(); g.fill(); }
    else if (id === 'plot') { c.width = 26 * k; c.height = 32 * k; g = c.getContext('2d'); g.scale(k, k); g.beginPath(); g.moveTo(13, 31); g.bezierCurveTo(10, 24, 2, 20, 2, 12.5); g.arc(13, 12.5, 11, Math.PI, 0); g.bezierCurveTo(24, 20, 16, 24, 13, 31); g.fillStyle = '#FFB547'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.fill(); g.stroke(); g.fillStyle = '#2A1A00'; g.fillRect(8.5, 8, 9, 9); }
    else if (id.startsWith('p-') && G[id.slice(2)]) { const [col, d] = G[id.slice(2)]; c.width = c.height = 23 * k; g = c.getContext('2d'); g.scale(k, k); g.beginPath(); g.arc(11.5, 11.5, 10.2, 0, 7); g.fillStyle = N ? '#122822' : '#fff'; g.fill(); g.beginPath(); g.arc(11.5, 11.5, 9.2, 0, 7); g.fillStyle = col; g.fill(); g.translate(4.7, 4.7); g.scale(.565, .565); g.strokeStyle = '#fff'; g.lineWidth = 2.7; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(d)); }
    else { c.width = c.height = 1; g = c.getContext('2d'); }
    map.addImage(id, g.getImageData(0, 0, c.width, c.height), { pixelRatio: k });
  }

  /* ---------- камеры ---------- */
  const tall = () => vh > vw * 1.05;
  const bbox = (id) => { const f = adm && adm.adm.features.find((x) => x.properties.id === id); if (!f) return null; const b = [999, 99, -999, -99]; const w = (c) => { if (typeof c[0] === 'number') { b[0] = Math.min(b[0], c[0]); b[1] = Math.min(b[1], c[1]); b[2] = Math.max(b[2], c[0]); b[3] = Math.max(b[3], c[1]); } else c.forEach(w); }; w(f.geometry.coordinates); return b; };
  const pad = () => ({ top: 0, bottom: 0, left: 0, right: 0, ...(O && O.pad ? O.pad() : {}) });
  const zoomFor = (km, k) => { const p = pad(), px = Math.min(vw - p.left - p.right, (vh - p.top - p.bottom) * 1.25) * (k || .8); return Math.log2(px * 40075 * Math.cos(43.3 * R) / (512 * Math.max(km, .05))); };
  function view(v) {
    const t = tall(), big = O && O.mode === 'full';
    if (v && v.at) return { center: [v.at[1], v.at[0]], zoom: v.z || 14.6, bearing: v.b == null ? (map ? map.getBearing() : 150) : v.b, pitch: v.p == null ? 55 : v.p };
    if (v && v.plot) { const q = (O.plots || []).find((x) => String(x.id) === String(v.plot)); if (q) { const c = centre(q.geo), km = q.geo.g ? Math.max(.12, ...q.geo.g.map((a) => dist(a, c) / 500)) : .3; return { center: [c[1], c[0]], zoom: Math.min(17.4, zoomFor(km, .42)), bearing: 155, pitch: 58 }; } }
    if (v && v.place) {
      const b = bbox(v.place), p = (O.places || []).find((x) => x.k === v.place), at = p && p.at; if (!b && !at) return view(null);
      const c = b ? [(b[1] + b[3]) / 2, (b[0] + b[2]) / 2] : at, km = b ? Math.max((b[2] - b[0]) * 81, (b[3] - b[1]) * 111) : 1.6;
      return { center: [c[1], c[0]], zoom: Math.max(11.6, Math.min(14.9, zoomFor(km * (t ? 1.05 : 1.2), .78))), bearing: 158, pitch: big ? 58 : 63 };
    }
    if (big) return t ? { center: [77.055, 43.3], zoom: 11.05, bearing: 104, pitch: 64 } : { center: [77.045, 43.283], zoom: 11.45, bearing: 134, pitch: 66 };
    if (O && O.mode === 'hero') return t ? { center: [77.0, 43.282], zoom: 12.12 + Math.log2(vw / 390) * .6, bearing: 91, pitch: 76.5 } : vw < 1000 ? { center: [77.02, 43.28], zoom: 11.7, bearing: 118, pitch: 76 } : { center: [77.0, 43.268], zoom: 12.2 + Math.log2(vw / 1440) * .5, bearing: 121, pitch: 77 };
    return { center: [77.02, 43.27], zoom: 10.8, bearing: 150, pitch: 62 };
  }
  const centre = (g) => (g.p ? g.p : [g.g.reduce((a, c) => a + c[0], 0) / g.g.length, g.g.reduce((a, c) => a + c[1], 0) / g.g.length]);

  /* ---------- геометрия ---------- */
  const dist = (a, b) => { const k = Math.cos((a[0] + b[0]) / 2 * R); return Math.hypot((a[0] - b[0]) * 111195, (a[1] - b[1]) * 111320 * k); };
  const len = (p) => p.reduce((s, c, i) => (i ? s + dist(p[i - 1], c) : 0), 0);
  const areaOf = (p) => { if (p.length < 3) return 0; const k = Math.cos(p[0][0] * R) * 111320; let s = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; s += (a[1] - p[0][1]) * k * (b[0] - p[0][0]) * 111195 - (b[1] - p[0][1]) * k * (a[0] - p[0][0]) * 111195; }); return Math.abs(s) / 2; };
  const ring = (g) => { const c = g.map((a) => [a[1], a[0]]); return [...c, c[0]]; };

  /* ---------- указатели ---------- */
  function overlay() {
    tick = 0; if (!host || !map || !pins.length) return;
    const c = map.getCenter(), z = map.getZoom(), pit = map.getPitch() * R, br = map.getBearing() * R, mpp = 40075016.7 * Math.cos(c.lat * R) / (512 * 2 ** z), d = .5 * vh / Math.tan((map.getVerticalFieldOfView ? map.getVerticalFieldOfView() : 36.87) * R / 2) * mpp;
    const cx = -Math.sin(br) * Math.sin(pit) * d, cy = -Math.cos(br) * Math.sin(pit) * d, h = d * Math.cos(pit), kx = 111320 * Math.cos(c.lat * R), L = [], hero = O.mode === 'hero', low = O.top || 58;
    pins.forEach((p) => {
      const ex = (p.at[1] - c.lng) * kx - cx, ny = (p.at[0] - c.lat) * 111195 - cy, dep = (ex * Math.sin(br) + ny * Math.cos(br)) * Math.sin(pit) + h * Math.cos(pit), on = p.plot ? p.id === selPlot : p.k === sel;
      let ok = dep > d * .12 && dep < Math.max(d * 4.2, 30000); if (p.plot) ok = ok && (z > 13.2 || on); else if (!on && hero && !p.main && z < 11.8 && vw < 1000) ok = false;
      if (ok) { const q = map.project([p.at[1], p.at[0]]); ok = q.x > -40 && q.x < vw + 40 && q.y > low && q.y < vh + 20; p.q = q; p.dep = dep; }
      if (!ok) { p.el.style.display = 'none'; return; } p.el.style.display = ''; if (!p.w) { const r = p.el.firstChild.getBoundingClientRect(); p.w = r.width; p.h = r.height; } p.on = on; L.push(p);
    });
    L.sort((a, b) => b.on - a.on || (b.main || 0) - (a.main || 0) || (b.plot ? 1 : 0) - (a.plot ? 1 : 0) || a.dep - b.dep);
    const placed = O.avoid ? O.avoid() : [];
    L.forEach((p) => {
      let lift = p.on ? 34 : p.plot ? 12 : 18; const half = p.w / 2 + 3, x = p.q.x; let ok = false;
      for (let i = 0; i < 24 && !ok; i++) { const t = p.q.y - lift - p.h, b = p.q.y - lift; ok = !placed.some((r) => x - half < r[2] && x + half > r[0] && t - 3 < r[3] && b + 3 > r[1]); if (!ok) lift += 7; }
      if (!ok || p.q.y - lift - p.h < low || x - half < 2 || x + half > vw - 2) { p.el.style.display = 'none'; return; }
      placed.push([x - half, p.q.y - lift - p.h, x + half, p.q.y - lift]);
      p.el.style.transform = `translate3d(${x.toFixed(1)}px,${(p.q.y - lift).toFixed(1)}px,0)`; p.el.style.setProperty('--h', lift + 'px'); p.el.style.zIndex = Math.max(1, 900 - Math.round(p.dep / 100)); p.el.classList.toggle('on', p.on);
    });
  }
  const ask = () => { if (!tick) tick = requestAnimationFrame(overlay); };
  function setPins() {
    pinBox.textContent = ''; pins = [];
    const mkp = (o, html, cls, fn) => { const b = document.createElement(fn ? 'button' : 'div'); b.className = 'pn' + cls; if (fn) { b.type = 'button'; b.addEventListener('click', (e) => { e.stopPropagation(); fn(); }); } b.innerHTML = `<span class="sg">${html}</span>`; b.style.display = 'none'; pinBox.appendChild(b); pins.push({ ...o, el: b, w: 0, h: 0 }); };
    (O.places || []).filter((p) => p.at && p.sign !== 0).forEach((p) => mkp(p, p.name + (p.sub ? `<i>${p.sub}</i>` : ''), '', O.onPick && (() => O.onPick(p.k))));
    (O.plots || []).filter((p) => p.geo && p.label).forEach((p) => mkp({ ...p, plot: 1, id: String(p.id), at: centre(p.geo) }, p.label, ' pt', O.onPlot && (() => O.onPlot(p.id))));
    ask();
  }
  function setPlots() {
    P.pl = FC((O.plots || []).filter((p) => p.geo).map((p) => ({ type: 'Feature', properties: { id: String(p.id), col: p.col || '#FFB547' }, geometry: p.geo.g ? { type: 'Polygon', coordinates: [ring(p.geo.g)] } : { type: 'Point', coordinates: [p.geo.p[1], p.geo.p[0]] } })));
    push('pl');
  }
  const setMarks = () => { P.mk = FC((O.marks || []).map((p) => ({ type: 'Feature', properties: { id: String(p.id), t: p.t, n: p.n || '' }, geometry: { type: 'Point', coordinates: [p.at[1], p.at[0]] } }))); push('mk'); };
  const push = (k) => { const s = map && map.getSource(k); if (s) s.setData(P[k] || FC()); };
  const marks = () => { if (!map || !map.getSource('adm')) return; adm.adm.features.forEach((f) => { if (f.properties.t === 'v') map.setFeatureState({ source: 'adm', id: f.properties.id }, { on: f.properties.id === sel }); }); ((P.pl || FC()).features).forEach((f) => map.setFeatureState({ source: 'pl', id: f.properties.id }, { on: f.properties.id === selPlot })); };

  /* ---------- создание и перенос карты ---------- */
  function create() {
    box = document.createElement('div'); box.className = 'm3'; pinBox = document.createElement('div'); pinBox.className = 'pins'; host.append(box, pinBox); size();
    const v = view(O.view); styled = JSON.stringify(cur);
    map = new ml.Map({ container: box, style: style(), ...v, minZoom: 8.7, maxZoom: 18.4, maxPitch: 82, maxBounds: BOX, attributionControl: false, fadeDuration: 180, pixelRatio: Math.min(devicePixelRatio || 1, phone ? 2 : 1.75), refreshExpiredTiles: false, dragRotate: true, pitchWithRotate: true, clickTolerance: 5, canvasContextAttributes: { antialias: (devicePixelRatio || 1) < 2, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.KMAP_KEEP } });
    map.jumpTo({ ...v, padding: pad() }); map.setMissingStyleImageResolver(icon); map.on('render', ask); map.on('error', () => {});
    map.on('style.load', () => { ['rt', 'ms', 'pl', 'mk'].forEach(push); marks(); });
    map.on('click', (e) => {
      if (!O) return; const at = [e.lngLat.lat, e.lngLat.lng]; if (O.onTap && O.onTap(at) !== false) return;
      const q = (l) => map.queryRenderedFeatures([[e.point.x - 5, e.point.y - 5], [e.point.x + 5, e.point.y + 5]], { layers: l.filter((x) => map.getLayer(x)) })[0]; let f = O.onMark && q(['mks']); if (f) return O.onMark(f.properties.id); f = q(['pl3', 'plp']); if (f && O.onPlot) return O.onPlot(f.properties.id); f = q(['vil']); if (f && O.onPick && map.getZoom() < 14.6) O.onPick(f.properties.id);
    });
    ['rotate', 'pitch'].forEach((t) => map.on(t, () => { if (O && O.onTurn) O.onTurn(map.getBearing(), map.getPitch()); }));
    // первый экран и страница участка: карту крутят пальцем по горизонтали, страница при этом листается
    let px = 0, on = false; const cv = map.getCanvasContainer();
    cv.addEventListener('pointerdown', (e) => { if (!O || !lite()) return; on = true; px = e.clientX; map.stop(); });
    addEventListener('pointermove', (e) => { if (!on || !O || !lite()) return; map.setBearing(map.getBearing() - (e.clientX - px) / vw * 70); px = e.clientX; });
    ['pointerup', 'pointercancel'].forEach((t) => addEventListener(t, () => { on = false; }));
    new ResizeObserver(() => { if (host) size(); }).observe(box);
  }
  const lite = () => O.mode === 'hero' || O.mode === 'lite';
  function hands() {
    const f = lite() ? 'disable' : 'enable'; ['dragPan', 'scrollZoom', 'boxZoom', 'dragRotate', 'keyboard', 'doubleClickZoom', 'touchZoomRotate', 'touchPitch'].forEach((h) => map[h] && map[h][f]()); box.classList.toggle('lite', lite());
  }
  function size() { const r = host.getBoundingClientRect(); if (!r.width) return; vw = r.width; vh = r.height; if (map) { map.resize(); if (lite() && !map.isMoving()) map.jumpTo({ ...view(selPlot ? { plot: selPlot } : sel ? { place: sel } : O.view), padding: pad() }); ask(); } }
  function restyle() { const s = JSON.stringify(cur); if (!map || s === styled) return; const a = JSON.parse(styled || '{}'); styled = s; Object.keys(G).forEach((k) => { if (a.night !== cur.night && map.hasImage('p-' + k)) map.removeImage('p-' + k); }); if (a.night !== cur.night && map.hasImage('peak')) map.removeImage('peak'); map.setStyle(style(), { diff: true }); }

  // слабый телефон: считаем кадры во время первого пролёта и, если рывки, снижаем нагрузку
  function gauge() { if (window.KMAP_KEEP) return; let n = 0; const f = () => { n++; }; map.on('render', f); setTimeout(() => { map.off('render', f); if (!still && n && n < 34) { map.setPixelRatio(1); if (n < 14 && O && O.mode === 'hero') set({ b3d: false }); } }, 3000); }
  async function mount(el, o) {
    unmount(); host = el; O = o; sel = o.view && o.view.place || null; selPlot = o.view && o.view.plot ? String(o.view.plot) : null; P = {}; const me = o;
    Object.assign(cur, { price: true, dist: true, b3d: true, poi: true, base: 'relief' }, o.set || {}, { lang: o.lang || cur.lang, night: !!o.night });
    try { await boot(); } catch (e) { return false; } if (O !== me) return false;
    if (!map) create(); else { host.append(box, pinBox); size(); map.setPadding(pad()); restyle(); if (map.getSource('adm')) map.getSource('adm').setData(admData()); map.jumpTo(view(o.view)); }
    hands(); setPlots(); setMarks(); ['rt', 'ms'].forEach(push); setPins(); marks();
    const show = () => { if (O === me) { el.classList.add('go'); ask(); if (o.intro) gauge(); if (o.intro && !still && !sel) { const b = view(o.view); map.jumpTo({ ...b, zoom: b.zoom - .55, bearing: b.bearing - 16, pitch: b.pitch - 8 }); map.easeTo({ ...b, duration: 3200, easing: (t) => 1 - Math.pow(1 - t, 3), essential: true }); } if (o.onReady) o.onReady(); } };
    if (map.loaded() && map.areTilesLoaded()) show(); else { let done = 0; const f = () => { if (!done) { done = 1; show(); } }; map.once('idle', f); setTimeout(f, 6000); }
    return true;
  }
  function unmount() { if (!host) return; if (map) map.stop(); host.classList.remove('go'); Object.keys(mk).forEach((k) => mark(k)); if (box) box.remove(); if (pinBox) { pinBox.textContent = ''; pinBox.remove(); } host = null; O = null; pins = []; P = {}; }
  function fly(v, ms) {
    if (!host || !map) return; sel = v && v.place || null; selPlot = v && v.plot ? String(v.plot) : null; marks(); ask(); const b = { ...view(v), padding: pad() };
    if (still) { map.jumpTo(b); return; } map.flyTo({ ...b, duration: ms || 1900, curve: 1.25, essential: true });
  }
  function set(o) { Object.assign(cur, o); if (!map) return; const g = { price: cur.price, dist: cur.dist }; const only = Object.keys(o).every((k) => k in g); if (only) { for (const k in o) map.setGlobalStateProperty(k, !!o[k]); styled = JSON.stringify(cur); } else restyle(); }
  function update(o) { if (!O) return; Object.assign(O, o); if (!map) return; if (o.places) { if (map.getSource('adm')) map.getSource('adm').setData(admData()); } if (o.plots) setPlots(); if (o.marks) setMarks(); if (o.places || o.plots) setPins(); marks(); }
  const data = (k, fc) => { P[k] = fc || FC(); push(k); };
  function fit(pts, z) { if (!map || !pts.length) return; const b = new ml.LngLatBounds(); pts.forEach((p) => b.extend([p[1], p[0]])); const p = pad(), c = map.cameraForBounds(b, { padding: { top: 60, bottom: 50, left: 40, right: 40 }, bearing: map.getBearing() }); if (c) map.flyTo({ center: c.center, zoom: Math.min(z || 15, c.zoom - .25), pitch: Math.min(52, map.getPitch()), padding: p, duration: still ? 0 : 1500, essential: true }); }

  /* ---------- маршрут по дорогам ---------- */
  let GR = null;
  async function graph() {
    if (GR) return GR; const b = await (await gun('graph.bin')).arrayBuffer(), h = new DataView(b), n = h.getUint32(4, true), e = h.getUint32(8, true), s = h.getUint32(12, true); let o = 16;
    const take = (T, k) => { const a = new T(b, o, k); o += a.byteLength; o += (4 - o % 4) % 4; return a; };
    const g = { n, e, nd: take(Int32Array, 2 * n), ea: take(Uint16Array, e), eb: take(Uint16Array, e), el: take(Uint16Array, e), es: take(Uint8Array, e), eo: take(Uint8Array, e), ec: take(Uint8Array, e), sh: take(Int16Array, 2 * s) };
    g.so = new Uint32Array(e + 1); for (let i = 0; i < e; i++) g.so[i + 1] = g.so[i] + g.ec[i];
    g.hd = new Uint32Array(n + 1); for (let i = 0; i < e; i++) { g.hd[g.ea[i] + 1]++; if (!g.eo[i]) g.hd[g.eb[i] + 1]++; } for (let i = 0; i < n; i++) g.hd[i + 1] += g.hd[i];
    g.ad = new Int32Array(g.hd[n]); const at = g.hd.slice(); for (let i = 0; i < e; i++) { g.ad[at[g.ea[i]]++] = i + 1; if (!g.eo[i]) g.ad[at[g.eb[i]]++] = -(i + 1); }
    return (GR = g);
  }
  async function route(from, to) {
    const g = await graph(), xy = (i) => [g.nd[2 * i + 1] / 1e5, g.nd[2 * i] / 1e5];
    const near = (p) => { let m = 1e18, r = 0; const k = Math.cos(p[0] * R) ** 2; for (let i = 0; i < g.n; i++) { const a = g.nd[2 * i + 1] / 1e5 - p[0], b = g.nd[2 * i] / 1e5 - p[1], d = a * a + b * b * k; if (d < m) { m = d; r = i; } } return r; };
    const A = near(from), B = near(to), tB = xy(B), T = new Float64Array(g.n).fill(Infinity), via = new Int32Array(g.n), H = [], done = new Uint8Array(g.n);
    const up = (k, v) => { let i = H.push([k, v]) - 1; while (i) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break; [H[p], H[i]] = [H[i], H[p]]; i = p; } }, pop = () => { const r = H[0], l = H.pop(); if (H.length) { H[0] = l; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[i][0] <= H[c][0]) break; [H[c], H[i]] = [H[i], H[c]]; i = c; } } return r; };
    T[A] = 0; up(0, A);
    while (H.length) { const x = pop()[1]; if (done[x]) continue; done[x] = 1; if (x === B) break; for (let q = g.hd[x]; q < g.hd[x + 1]; q++) { const s = g.ad[q], i = Math.abs(s) - 1, y = s > 0 ? g.eb[i] : g.ea[i], t = T[x] + g.el[i] / (g.es[i] / 3.6) + 2; if (t < T[y]) { T[y] = t; via[y] = s; up(t + dist(xy(y), tB) / 26, y); } } }
    if (A !== B && !done[B]) return null;
    const P2 = []; let x = B, m = 0; while (x !== A) { const s = via[x], i = Math.abs(s) - 1, a = [], [la, lo] = xy(g.ea[i]); let cx = lo * 1e5, cy = la * 1e5; m += g.el[i]; for (let j = g.so[i]; j < g.so[i + 1]; j++) { cx += g.sh[2 * j]; cy += g.sh[2 * j + 1]; a.push([cy / 1e5, cx / 1e5]); } if (s < 0) a.reverse(); P2.push(xy(x), ...a.reverse()); x = s > 0 ? g.ea[i] : g.eb[i]; }
    P2.push(xy(A)); P2.reverse(); const p = [from, ...P2, to], d1 = dist(from, P2[0]) * 1.25, d2 = dist(to, P2[P2.length - 1]) * 1.25;
    return { km: (m + d1 + d2) / 1000, min: (T[B] + (d1 + d2) / 6) / 60, pts: p };
  }
  const drawRoute = (r) => data('rt', r ? FC([{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: r.pts.map((a) => [a[1], a[0]]) } }]) : null);
  const drawMeasure = (p, closed) => data('ms', FC([...(p.length > 2 && closed ? [{ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [ring(p)] } }] : []), ...(p.length > 1 ? [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: (closed && p.length > 2 ? [...p, p[0]] : p).map((a) => [a[1], a[0]]) } }] : []), ...p.map((a) => ({ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [a[1], a[0]] } }))]));

  /* ---------- поиск: сёла, улицы, дома, места ---------- */
  const NR = { ә: 'а', ғ: 'г', қ: 'к', ң: 'н', ө: 'о', ұ: 'у', ү: 'у', һ: 'х', і: 'и', ё: 'е', й: 'и', ъ: '', ь: '' };
  const norm = (s) => String(s || '').toLowerCase().replace(/[әғқңөұүһіёйъь]/g, (c) => NR[c]).replace(/[«»"'.,()№-]+/g, ' ').trim();
  const STOP = new Set(['улица', 'ул', 'кошеси', 'кош', 'проспект', 'пр', 'просп', 'дангили', 'дангылы', 'микрораион', 'мкр', 'ыкшамаудани', 'шагин', 'шагын', 'дом', 'уи', 'село', 'ауыли', 'ауылы', 'с', 'город', 'раион', 'аудани', 'ауданы', 'область', 'алматы']);
  let SI = null, AD = null;
  async function index() { if (SI) return SI; const d = JSON.parse(await (await gun('search.bin')).text()), w = (a, b) => (norm(a) + ' ' + (b ? norm(b) : '')).split(/\s+/); d.st.forEach((s) => { s.w = w(s[0], s[1]); }); d.poi.forEach((s) => { s.w = w(s[1], s[2]); }); d.pk.forEach((s) => { s.w = w(s[0], s[1]); }); d.pl.forEach((s) => { s.w = w(s[0], s[1]); }); return (SI = d); }
  async function houses() { if (AD) return AD; const t = await (await gun('addr.bin')).text(); return (AD = t.split('\n').map((l) => { const i = l.indexOf('|'), n = l.slice(0, i); return { n, w: norm(n).split(/\s+/), k: key(n), s: l.slice(i + 1) }; })); }
  // улица без слов «улица», «көшесі», «даңғылы» и других
  const key = (n) => { const w = norm(n).split(/\s+/).filter(Boolean), r = w.filter((x) => !STOP.has(x)); return (r.length ? r : w).join(' '); };
  const locAt = (d, lon, lat) => { let m = 9, r = null; d.pl.forEach((p) => { if (p[4] > 2) return; const k = Math.hypot((p[2] - lon) * .73, p[3] - lat); if (k < m * 1e4) { m = k / 1e4; r = p; } }); return r; };
  async function find(q, lang) {
    const d = await index(), ru = lang === 'ru', nq = norm(q), all = nq.split(/\s+/).filter(Boolean); let tk = all.filter((x) => !STOP.has(x)); if (!tk.length) tk = all; if (!tk.length) return [];
    const hs = tk.length > 1 && /^\d+[\dа-яa-z/]*$/.test(tk[tk.length - 1]) ? tk[tk.length - 1] : null, wd = hs ? tk.slice(0, -1) : tk, nm = (a, b) => (ru && b ? b : a), out = [];
    const hit = (w, t) => { let s = 0; for (const x of t) { let b = 0; for (const y of w) if (y === x) b = 3; else if (!b && y.startsWith(x)) b = 1 + x.length / y.length; if (!b) return 0; s += b; } return s; };
    const cty = (a, b) => Math.max(0, 1.6 - Math.hypot((b - 7693800) * .73, a - 4324500) / 9000);
    const loc = (i) => (i >= 0 && d.loc[i] ? nm(d.loc[i][0], d.loc[i][1]) : '');
    d.pl.forEach((p) => { const s = hit(p.w, tk); if (s) out.push({ t: 'pl', s: s + 4 - p[4] * .4, n: nm(p[0], p[1]), at: [p[3] / 1e5, p[2] / 1e5], z: p[4] === 1 ? 13 : p[4] === 2 ? 13.8 : 14.8 }); });
    let c = 0; for (const p of d.st) { const s = hit(p.w, wd); if (s) { out.push({ t: 'st', s: s + 2 - c++ * .02 - (hs ? 1 : 0) + cty(p[3], p[2]), n: nm(p[0], p[1]), sub: loc(p[4]), at: [p[3] / 1e5, p[2] / 1e5], z: 15.2 }); if (c > 40) break; } }
    d.poi.forEach((p) => { const s = hit(p.w, tk); if (s) out.push({ t: 'poi', c: d.c[p[0]], s: s + .6, n: nm(p[1], p[2]), at: [p[4] / 1e5, p[3] / 1e5], z: 16 }); });
    d.pk.forEach((p) => { const s = hit(p.w, tk); if (s) out.push({ t: 'pk', s: s + .3, n: nm(p[0], p[1]) + (p[4] ? ', ' + p[4] + ' м' : ''), at: [p[3] / 1e5, p[2] / 1e5], z: 13 }); });
    if (hs) { const A = await houses(), alt = new Map(); // в адресах улица записана на одном языке, второй берём из списка улиц
      for (const p of d.st) { const s = hit(p.w, wd); if (s) [p[0], p[1]].forEach((x) => x && [norm(x), key(x)].forEach((y) => { if (!alt.has(y)) alt.set(y, [s, p[0], p[1]]); })); }
      for (const a of A) { const own = hit(a.w, wd), f = alt.get(norm(a.n)), m = f || (own ? null : alt.get(a.k)), s = own || (m ? m[0] : 0); if (!s) continue; let x = 0, y = 0; for (const h of a.s.split(';')) { const i = h.indexOf(':'), [u, v] = h.slice(i + 1).split(','); x += parseInt(u, 36); y += parseInt(v, 36); if (norm(h.slice(0, i)).replace(/\s/g, '') === hs.replace(/\s/g, '')) { const l = locAt(d, x, y); out.push({ t: 'hs', s: s + 5 + cty(y, x), n: (m ? nm(m[1], m[2]) : a.n) + ', ' + h.slice(0, i), sub: l && Math.hypot((l[2] - x) * .73, l[3] - y) < 3500 ? nm(l[0], l[1]) : 'Алматы', at: [y / 1e5, x / 1e5], z: 17 }); } } } }
    const m = q.trim().match(/^(\d{2}\.\d{3,})[\s,;]+(\d{2}\.\d{3,})$/); if (m) { const a = +m[1], b = +m[2]; out.push({ t: 'xy', s: 99, n: m[0], at: a > 60 ? [b, a] : [a, b], z: 16.5 }); }
    const seen = new Set(); return out.sort((a, b) => b.s - a.s).filter((r) => { const k = r.n + '|' + (r.sub || '') + '|' + r.at.map((v) => v.toFixed(2)); return !seen.has(k) && seen.add(k); }).slice(0, 14);
  }

  /* ---------- разное ---------- */
  function locate() { return new Promise((ok, no) => { if (!navigator.geolocation) return no(new Error('geo')); navigator.geolocation.getCurrentPosition((p) => ok([p.coords.latitude, p.coords.longitude]), no, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }); }); }
  const inside = (p) => p[1] > BOX[0][0] && p[1] < BOX[1][0] && p[0] > BOX[0][1] && p[0] < BOX[1][1];
  function mark(id, at, html, drag) { if (mk[id]) { mk[id].remove(); delete mk[id]; } if (!at || !map) return; const e = document.createElement('div'); e.className = 'mk ' + id; e.innerHTML = html || ''; const x = mk[id] = new ml.Marker({ element: e, anchor: drag ? 'bottom' : 'center', draggable: !!drag }).setLngLat([at[1], at[0]]).addTo(map); if (drag) x.on('dragend', () => { const p = x.getLngLat(); drag([p.lat, p.lng]); }); }
  const zoom = (d) => map && map.easeTo({ zoom: map.getZoom() + d, duration: still ? 0 : 320 });
  const north = () => map && map.easeTo({ bearing: 0, duration: still ? 0 : 600 });
  const tilt = () => { if (!map) return; const flat = map.getPitch() > 20; map.easeTo({ pitch: flat ? 0 : 60, bearing: flat ? 0 : 155, duration: still ? 0 : 900 }); };
  let tourT = 0; function stopTour() { clearTimeout(tourT); tourT = 0; }
  function tour(keys, step, end) { stopTour(); let i = 0; const go = () => { if (!host || i >= keys.length) { tourT = 0; if (host && end) end(); return; } const k = keys[i++]; step(k); fly({ place: k }, 2600); tourT = setTimeout(go, 4700); }; go(); const stop = () => stopTour(); ['pointerdown', 'wheel'].forEach((t) => host.addEventListener(t, stop, { once: true })); }
  return { mount, unmount, fly, set, update, data, fit, route, drawRoute, drawMeasure, find, locate, inside, mark, zoom, north, tilt, tour, stopTour, color, mid, dist, len, area: areaOf, centre, CENTER, prep: () => { boot().catch(() => {}); }, get map() { return map; }, get cur() { return { ...cur }; }, get touring() { return !!tourT; }, get failed() { return failed; }, get ready() { return !!map; } };
})();
