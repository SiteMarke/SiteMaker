/* rayony07.com: сайт АН Rayony 07 на своём домене + объявления прямо в HTML страниц для поиска */
const HOST = 'rayony07.com', SRC = 'https://sitemakerkz.com', DIR = '/rayony-07', API = 'https://r7-api.rayony07.workers.dev';
const LAND = { '/kupit-kvartiru-v-uralske/': 'flat', '/kupit-dom-v-uralske/': 'house' };
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const num = (n) => String(Math.round(n * 10) / 10).replace('.', ',');
function title(o) {
  const p = [];
  if (o.kind === 'flat') p.push(o.rooms ? o.rooms + '-комнатная квартира' : 'Квартира');
  else p.push((o.title || 'Дом') + (o.rooms ? ', ' + o.rooms + ' комн.' : ''));
  if (o.area) p.push(num(o.area) + ' м²');
  if (o.kind === 'flat' && o.floor) p.push(o.floors ? o.floor + '/' + o.floors + ' этаж' : o.floor + ' этаж');
  if (o.kind === 'house' && o.land) p.push('участок ' + num(o.land) + ' сот.');
  return p.join(' · ');
}
function card(o) {
  const ph = (o.photos || [])[0], u = '/#/a/' + encodeURIComponent(o.id), cx = String(o.complex || '');
  const addr = ['Уральск', cx ? (/жк/i.test(cx) ? cx : 'ЖК ' + cx) : '', o.district, o.address].filter(Boolean).join(', ');
  const img = ph ? '<img src="' + esc(API + '/p/' + (ph.t || ph.b)) + '" alt="' + esc(title(o) + ', ' + addr) + '" loading="lazy" decoding="async">' : '<div class="nophoto"><span>Фото скоро будут</span></div>';
  return '<article class="card"><a href="' + u + '"><div class="ph">' + img + '</div></a><a class="cb" href="' + u + '"><div class="price">' + (o.price ? nf(o.price) + ' ₸' : 'Цена договорная') + '</div><div class="ttl">' + esc(title(o)) + '</div><div class="addr">' + esc(addr) + '</div></a></article>';
}
async function land(res, kind) {
  let html = await res.text();
  try {
    const r = await fetch(API + '/objects', { cf: { cacheTtl: 300, cacheEverything: true } });
    const L = ((await r.json()).items || []).filter((o) => o.kind === kind && o.deal === 'sale' && o.status === 'active');
    L.sort((a, b) => (((b.photos || []).length ? 1 : 0) - ((a.photos || []).length ? 1 : 0)) || ((b.created || 0) - (a.created || 0)));
    if (L.length) {
      html = html.replace(/<!--R7LIST-->[\s\S]*?<!--\/R7LIST-->/, () => L.map(card).join(''));
      const pr = L.map((o) => o.price).filter(Boolean);
      if (pr.length) html = html.replace('<!--R7PRICE-->', () => 'Сейчас в каталоге агентства цены от ' + nf(Math.min(...pr)) + ' до ' + nf(Math.max(...pr)) + ' ₸. ');
    }
  } catch (e) {}
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300', 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin' } });
}
export default {
  async fetch(req) {
    const url = new URL(req.url);
    if (url.hostname !== HOST) return Response.redirect('https://' + HOST + url.pathname + url.search, 301);
    if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Method not allowed', { status: 405 });
    const path = url.pathname;
    if (path === DIR || path.startsWith(DIR + '/')) return Response.redirect('https://' + HOST + (path.slice(DIR.length) || '/') + url.search, 301);
    const target = SRC + DIR + path + url.search, kind = LAND[path];
    const h = new Headers();
    for (const k of kind ? ['accept'] : ['accept', 'if-none-match', 'if-modified-since', 'range']) { const v = req.headers.get(k); if (v) h.set(k, v); }
    const res = await fetch(target, { method: kind ? 'GET' : req.method, headers: h, redirect: 'manual' });
    if (res.status >= 300 && res.status < 400 && res.headers.get('location')) {
      const loc = new URL(res.headers.get('location'), target);
      let p = loc.pathname; if (p.startsWith(DIR)) p = p.slice(DIR.length) || '/';
      return Response.redirect('https://' + HOST + p + loc.search, 301);
    }
    if (res.status === 404) {
      if ((req.headers.get('accept') || '').includes('text/html')) return Response.redirect('https://' + HOST + '/', 302);
      return new Response('Not found', { status: 404 });
    }
    if (kind && res.ok) return land(res, kind);
    const out = new Response(res.body, res);
    out.headers.set('x-content-type-options', 'nosniff');
    out.headers.set('referrer-policy', 'strict-origin-when-cross-origin');
    return out;
  }
};
