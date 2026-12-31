/* adal-atyrau.com: сайт и CRM центра недвижимости «Адал» на своём домене. Собирает build.mjs в /server/adal-site.js, руками тот файл не править.
   Файлы лежат в /adal-atyrau/ на sitemakerkz.com. Объекты из CRM вписываем прямо в HTML, чтобы их видели поиск и WhatsApp. */
/* global PRE, PST */
import { API, CFG, SITE, esc, onSite } from './core.mjs';
import { ctx } from './ui.mjs';
import * as P from './pages.mjs';
const HOST = 'adal-atyrau.com', SRC = 'https://sitemakerkz.com', DIR = '/adal-atyrau';
let memo = null, at = 0;
async function live(env) {
  if (memo && Date.now() - at < 6e4) return memo;
  try { const r = await env.API.fetch('https://adal-api/data'); if (r.ok) { const d = await r.json(); if (Array.isArray(d.objs)) { memo = d; at = Date.now(); } } } catch (e) { /* сервер молчит: берём прошлое или готовую страницу */ }
  return memo;
}
const file = (path) => fetch(SRC + DIR + path, { cf: { cacheTtl: 300 } });
const mk = (L, kz, up) => ctx(kz, up, kz ? up + 'kz/' : up, { objs: L.objs, sold: L.sold || [], team: L.team || [], rv: L.rv || [], nb: L.nb || [], pt: L.pt || [], nx: L.nx || '', cfg: { ...CFG, ...(L.cfg || {}) } }, { pre: '*', pst: PST, site: SITE, api: API });
const cont = (s) => esc(s).replace(/"/g, '&quot;');
function fill(html, x) { // меняем в готовой странице шапку для поиска и содержимое
  const set = (re, v) => { html = html.replace(re, () => v); }, url = SITE + (x.kz ? 'kz/' : '') + x.route;
  if (x.id) set(/ data-id="[^"]*"/, ` data-id="${x.id}"`);
  set(/<title>[\s\S]*?<\/title>/, `<title>${esc(x.t)}</title>`); set(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${cont(x.t)}">`);
  if (x.d) { set(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${cont(x.d)}">`); set(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${cont(x.d)}">`); }
  set(/<link rel="canonical"[^>]*><link rel="alternate" hreflang="ru"[^>]*><link rel="alternate" hreflang="kk"[^>]*>/, `<link rel="canonical" href="${url}"><link rel="alternate" hreflang="ru" href="${SITE + x.route}"><link rel="alternate" hreflang="kk" href="${SITE}kz/${x.route}">`);
  set(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`);
  if (x.img) { set(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${cont(x.img[0])}">`); set(/<meta property="og:image:width"[^>]*><meta property="og:image:height"[^>]*>/, x.img[1] ? `<meta property="og:image:width" content="${x.img[1]}"><meta property="og:image:height" content="${x.img[2]}">` : ''); }
  if (x.ld !== undefined) set(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, x.ld ? `<script type="application/ld+json">${JSON.stringify(x.ld).replace(/</g, '\\u003c')}</script>` : '');
  if (x.off) set(/<meta name="google" content="notranslate">/, '<meta name="robots" content="noindex"><meta name="google" content="notranslate">');
  // у объекта с шаблона ссылка «на другом языке» ведёт на другой номер
  if (x.id) html = html.replace(/((?:href|data-alt)="[^"]*\bo\/)\d+(\/")/g, (m, a, b) => a + x.id + b);
  set(/<main id="m">[\s\S]*?<\/main>/, `<main id="m">${x.h}</main>`); return html;
}
const out = (html, status = 200) => new Response(html, { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=120' } });
const LISTS = { '': P.home, 'kupit/': P.buy, 'arenda/': P.rent };
async function page(path, env) { // null: отдаём файл как есть
  const m = path.match(/^\/(kz\/)?(?:(kupit\/|arenda\/)?|o\/([1-9]\d{0,8})\/)$/); if (!m) return null;
  const kz = !!m[1], id = +m[3] || 0, L = await live(env); if (!L) return null;
  if (!id) { const route = m[2] || '', r = await file(path); if (!r.ok) return null; const up = '../'.repeat((kz ? 1 : 0) + (route ? 1 : 0)) || './', c = mk(L, kz, up), p = LISTS[route](c); return out(fill(await r.text(), { kz, route, ...p })); }
  const r = await file(`/${kz ? 'kz/' : ''}o/${PRE[0]}/`); if (!r.ok) return null; const c = mk(L, kz, kz ? '../../../' : '../../'), route = `o/${id}/`, o = L.objs.find((x) => +x.id === id) || (L.sold || []).find((x) => +x.id === id);
  if (!o) return out(fill(await r.text(), { kz, route, id, off: 1, t: c.t('Объявление снято | Адал, Атырау', 'Хабарландыру алынды | Адал, Атырау'), d: '', ld: null, h: `<div class="w pg"><h1>${c.t('Объявление не найдено', 'Хабарландыру табылмады')}</h1><p class="ld">${c.t('Возможно, объект уже продан и снят с сайта.', 'Нысан сатылып, сайттан алынған болуы мүмкін.')}</p><p class="ftb" style="margin-top:22px"><a class="bt" href="${c.to('kupit/')}">${c.t('Смотреть другие', 'Басқаларын көру')}</a></p></div>` }), 404);
  const p = P.object(c, o), f = (o.ph || [])[0], abs = (k) => new URL(c.img(k), SITE + (kz ? 'kz/' : '') + route).href, img = PRE.includes(id) ? [`${SITE}og/${id}.jpg`, 1200, 630] : f ? [abs(f.t || f.b), 0, 0] : [`${SITE}og.jpg`, 1200, 630], on = onSite(o);
  const ld = on ? { '@context': 'https://schema.org', '@type': 'RealEstateListing', name: c.full(o).replace(/\u00a0/g, ' '), description: p.d, url: SITE + (kz ? 'kz/' : '') + route, ...(o.pts ? { datePosted: new Date(o.pts).toISOString().slice(0, 10) } : {}), image: (o.ph || []).slice(0, 6).map((x) => abs(x.b)), ...(o.price ? { offers: { '@type': 'Offer', price: o.price, priceCurrency: 'KZT', availability: 'https://schema.org/InStock' } } : {}), provider: { '@type': 'RealEstateAgent', name: 'Адал', url: SITE, telephone: '+' + c.cfg.phone } } : null;
  return out(fill(await r.text(), { kz, route, id, t: p.t, d: p.d, h: p.h, img, ld, off: !on }));
}
async function map(env) { // карта сайта: страницы из сборки и живые объекты
  const r = await file('/sitemap.xml'), L = await live(env); if (!r.ok || !L) return null;
  const u = [...(await r.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((x) => x[1]).filter((x) => !/\/o\/\d+\/$/.test(x) && ((L.nb || []).length || !/\/novostroyki\/$/.test(x)) && ((L.rv || []).length || !/\/otzyvy\/$/.test(x))).map((x) => `<url><loc>${x}</loc></url>`);
  for (const o of L.objs) for (const k of ['', 'kz/']) u.push(`<url><loc>${SITE}${k}o/${o.id}/</loc>${o.cts || o.pts ? `<lastmod>${new Date(o.cts || o.pts).toISOString().slice(0, 10)}</lastmod>` : ''}</url>`);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${u.join('\n')}\n</urlset>\n`, { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=600' } });
}
async function pass(req, url, go) {
  const target = SRC + DIR + url.pathname + url.search, h = new Headers();
  for (const k of ['accept', 'if-none-match', 'if-modified-since', 'range']) { const v = req.headers.get(k); if (v) h.set(k, v); }
  const res = await fetch(target, { method: req.method, headers: h, redirect: 'manual' });
  if (res.status >= 300 && res.status < 400 && res.headers.get('location')) { const loc = new URL(res.headers.get('location'), target); let p = loc.pathname; if (p === DIR || p.startsWith(DIR + '/')) p = p.slice(DIR.length) || '/'; return go(p + loc.search); }
  if (res.status === 404) return (req.headers.get('accept') || '').includes('text/html') ? go('/', 302) : new Response('Not found', { status: 404 });
  return res;
}
export default {
  async fetch(req, env) {
    const url = new URL(req.url), path = url.pathname, go = (p, s = 301) => Response.redirect('https://' + HOST + p, s);
    if (url.hostname !== HOST || url.protocol !== 'https:') return go(path + url.search);
    if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Method not allowed', { status: 405 });
    if (path === DIR || path.startsWith(DIR + '/')) return go((path.slice(DIR.length) || '/') + url.search);
    const q = path.match(/^\/(kz\/)?o\/$/), n = q && url.searchParams.get('id'); if (n && /^[1-9]\d{0,8}$/.test(n)) return go(`/${q[1] || ''}o/${n}/`); // прежние ссылки вида o/?id=7
    if (/^\/(kz\/)?o\/\d+$/.test(path)) return go(path + '/');
    let res = null; try { res = path === '/sitemap.xml' ? await map(env) : await page(path, env); } catch (e) { console.error(e); }
    res = res || (await pass(req, url, go)); if (res.status > 300 && res.status < 400 && res.status !== 304) return res;
    const r = new Response(req.method === 'HEAD' ? null : res.body, res); r.headers.set('x-content-type-options', 'nosniff'); r.headers.set('referrer-policy', 'strict-origin-when-cross-origin'); r.headers.set('x-frame-options', 'SAMEORIGIN'); return r;
  }
};
