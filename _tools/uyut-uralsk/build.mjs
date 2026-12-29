// Сборка сайта и CRM «Уют»: node build.mjs [куда]. UYUT_API=demo собирает показ без сервера, UYUT_API=wa сайт без сервера (заявки в WhatsApp, CRM с примером), EXPL=1 дописывает index.html к ссылкам.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import * as esbuild from 'esbuild';
process.chdir(path.dirname(new URL(import.meta.url).pathname));
const { SITE, CFG } = await import('./src/core.mjs'), { STAFF, OWNER, OBJS } = await import('./src/seed.mjs'), { ctx, LOGO } = await import('./src/ui.mjs'), P = await import('./src/pages.mjs'), G = await import('./src/geo.mjs');
const DEV = fs.existsSync('static'), OUT = process.argv[2] || (DEV ? 'out' : '../../uyut-uralsk'), INDEX = false; // INDEX = true, когда клиент купит: откроет сайт для поиска
const DM = process.env.UYUT_API === 'demo', SRV = path.resolve(fs.existsSync('server/uyut-uralsk-api.js') ? 'server' : '../../server'); const IX = process.env.EXPL ? 'index.html' : '', PRE = OBJS.map((o) => o.id), h8 = (s) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 8), esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
if (DEV) { fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT + '/a', { recursive: true }); fs.cpSync('static', OUT, { recursive: true }); fs.renameSync(OUT + '/f', OUT + '/a/f'); }
else { for (const f of fs.readdirSync(OUT + '/a')) if (/\.(js|css)$/.test(f)) fs.rmSync(`${OUT}/a/${f}`); for (const f of ['kz', 'o', 'kupit', 'snyat', 'prodat', 'karta', 'ipoteka', 'kontakty', 'izbrannoe']) fs.rmSync(`${OUT}/${f}`, { recursive: true, force: true }); }
const DEF = { PRE: JSON.stringify(PRE), IX: JSON.stringify(IX), UYUT_API: JSON.stringify(process.env.UYUT_API || '') };
const css = async (f, n) => { const s = (await esbuild.transform([].concat(f).map((x) => fs.readFileSync(x, 'utf8')).join('\n'), { loader: 'css', minify: true, target: ['safari15', 'chrome100'] })).code, p = `a/${n}-${h8(s)}.css`; fs.writeFileSync(`${OUT}/${p}`, s); return p; };
const js = async (f, n, def = {}, fixed) => { const s = (await esbuild.build({ entryPoints: [f], bundle: true, minify: true, write: false, format: 'iife', target: ['es2020'], charset: 'utf8', legalComments: 'none', alias: { 'uyut-server': SRV + '/uyut-uralsk-api.js' }, define: { ...DEF, ...def } })).outputFiles[0].text, p = fixed || `a/${n}-${h8(s)}.js`; fs.writeFileSync(`${OUT}/${p}`, s); return p; };
const cssS = await css(['src/base.css', 'src/style.css'], 's'), J = { ru: await js('src/app.mjs', 'ru', { LANG: '"ru"' }), kz: await js('src/app.mjs', 'kz', { LANG: '"kz"' }) };
const MAPS = new Set(['home', 'object', 'kontakty', 'crm']); const sprite = (name) => `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${LOGO}${MAPS.has(name) ? `<g id="city">${G.city()}</g>` : ''}</defs></svg>`;
const boot = `<script>try{var g=function(k){return JSON.parse(localStorage.getItem('ur_'+k))},h=document.documentElement,t=g('th')||'light';h.dataset.theme=t=='dark'||t=='auto'&&matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light';if(g('big'))h.dataset.big=''}catch(e){}</script>`;
const S = { objs: OBJS, sold: [], team: STAFF, cfg: CFG }; let n = 0;
function put(route, name, fn, x = {}) {
  for (const kz of [false, true]) {
    const dir = (kz ? 'kz/' : '') + route, up = (d) => '../'.repeat(d.split('/').filter(Boolean).length) || './', base = up(dir), home = up(route), c = ctx(kz, base, home, S, { pre: PRE, ix: IX, site: SITE }), p = fn(c), alt = (kz ? base : base + 'kz/') + route + IX, og = SITE + (x.og && fs.existsSync(`${OUT}/${x.og}`) ? x.og : 'og.jpg'), url = SITE + dir, T = p.t;
    fs.mkdirSync(`${OUT}/${dir}`, { recursive: true });
    fs.writeFileSync(`${OUT}/${dir}index.html`, `<!DOCTYPE html>
<html lang="${kz ? 'kk' : 'ru'}" data-page="${name}" data-base="${base}" data-home="${home}"${x.id ? ` data-id="${x.id}"` : ''} data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1${DM ? '' : ', viewport-fit=cover'}">
<title>${esc(T)}</title>${DM && name === 'home' ? '\n<meta name="claude:search" content="Показ сайта агентства недвижимости «Уют» в Уральске и CRM для риелторов: фотографии и цены объектов, поиск, каталог, аренда, карта города, запись на показ, ипотечный калькулятор. В CRM заявки, объекты, календарь показов, сотрудники и отчёт. Клиенты и сотрудники в CRM придуманы.">' : ''}
${p.d ? `<meta name="description" content="${esc(p.d)}">\n` : ''}${INDEX && !x.noindex ? '' : '<meta name="robots" content="noindex, nofollow">\n'}<meta name="google" content="notranslate"><meta name="format-detection" content="telephone=no"><meta name="theme-color" content="#ffffff">
<link rel="canonical" href="${url}"><link rel="alternate" hreflang="ru" href="${SITE + route}"><link rel="alternate" hreflang="kk" href="${SITE}kz/${route}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Уют"><meta property="og:locale" content="${kz ? 'kk_KZ' : 'ru_RU'}"><meta property="og:title" content="${esc(T)}">${p.d ? `<meta property="og:description" content="${esc(p.d)}">` : ''}<meta property="og:url" content="${url}"><meta property="og:image" content="${og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${base}favicon.svg" type="image/svg+xml"><link rel="icon" href="${base}icon-192.png" sizes="192x192" type="image/png"><link rel="apple-touch-icon" href="${base}apple-touch-icon.png"><link rel="manifest" href="${base}site.webmanifest">
<link rel="preload" href="${base}a/f/se-cy.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="${base}a/f/go-cy.woff2" as="font" type="font/woff2" crossorigin>${kz ? `<link rel="preload" href="${base}a/f/go-kk.woff2" as="font" type="font/woff2" crossorigin>` : ''}
<link rel="stylesheet" href="${base}${cssS}">
${boot}${x.ld ? `\n<script type="application/ld+json">${JSON.stringify(x.ld(c)).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body class="p-${name}">${sprite(name)}${DM ? `<p style="display:flex;flex-wrap:wrap;align-items:center;gap:4px 16px;margin:0;padding:9px 20px;background:#10263C;color:#E3EEF7;font-size:15px;line-height:1.4"><span>${kz ? 'Көрсетілім: сайт пен CRM' : 'Показ: сайт и CRM вместе'}</span><a href="${base}crm/${IX}" style="font-weight:600;color:#fff;padding:4px 0">${kz ? 'CRM ашу' : 'Открыть CRM'}</a></p>` : ''}
${P.header(c, route.split('/')[0], alt)}
<main id="m">${p.h}</main>
${P.footer(c)}
<script src="${base}${J[kz ? 'kz' : 'ru']}" defer></script>
</body>
</html>
`); n++;
  }
}
const org = { '@type': 'RealEstateAgent', name: 'Уют', url: SITE, telephone: '+' + CFG.phone, image: SITE + 'og.jpg', address: { '@type': 'PostalAddress', streetAddress: CFG.addr.ru, addressLocality: 'Уральск', addressCountry: 'KZ' }, geo: { '@type': 'GeoCoordinates', latitude: 51.206088, longitude: 51.376635 }, openingHours: 'Mo-Sa 10:00-18:00' };
put('', 'home', P.home, { ld: (c) => ({ '@context': 'https://schema.org', '@graph': [org, { '@type': 'FAQPage', mainEntity: P.faqL(c).map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] }) });
put('kupit/', 'kupit', P.buy); put('snyat/', 'snyat', P.rent); put('karta/', 'karta', P.mapPage); put('prodat/', 'prodat', P.sell); put('ipoteka/', 'ipoteka', P.loan); put('kontakty/', 'kontakty', P.contacts, { ld: () => ({ '@context': 'https://schema.org', ...org }) }); put('izbrannoe/', 'izbrannoe', P.favs, { noindex: 1 });
put('o/', 'object', (c) => ({ t: c.t('Квартира | Уют, Уральск', 'Пәтер | Уют, Орал'), d: '', h: `<div class="w pg"><p class="ld">${c.t('Открываем…', 'Ашылуда…')}</p></div>` }), { noindex: 1 });
for (const o of OBJS) put(`o/${o.id}/`, 'object', (c) => P.object(c, o), { id: o.id, og: `og/${o.id}.jpg`, ld: (c) => ({ '@context': 'https://schema.org', '@type': 'RealEstateListing', name: c.full(o).replace(/\u00a0/g, ' '), url: `${SITE}${c.kz ? 'kz/' : ''}o/${o.id}/`, datePosted: new Date(o.pts).toISOString().slice(0, 10), image: `${SITE}og/${o.id}.jpg`, about: { '@type': o.kind === 'house' ? 'House' : 'Apartment', numberOfRooms: o.rooms, floorSize: { '@type': 'QuantitativeValue', value: o.area, unitCode: 'MTK' }, address: { '@type': 'PostalAddress', streetAddress: c.addr(o), addressLocality: 'Уральск', addressCountry: 'KZ' } }, provider: org }) });
const man = (name, short, start, color) => JSON.stringify({ name, short_name: short, lang: 'ru', start_url: start, scope: './', display: 'standalone', background_color: '#ffffff', theme_color: color, icons: [{ src: (start.includes('crm') ? '' : '') + 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icon-mask.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] });
fs.writeFileSync(OUT + '/site.webmanifest', man('Уют: агентство недвижимости', 'Уют', './', '#ffffff'));
fs.writeFileSync(SRV + '/uyut-uralsk-seed.json', JSON.stringify({ st: [OWNER], ob: OBJS }));
if (fs.existsSync('src/crm/app.mjs')) { const { crm } = await import('./src/crm/page.mjs'); const X = { OUT, css, js, IX, boot, man, sprite: sprite('crm') }, demo = DM || process.env.UYUT_API === 'wa'; await crm({ ...X, demo }); if (!demo) await crm({ ...X, demo: true, dir: 'crm-primer' }); }
const kb = (f) => (fs.statSync(`${OUT}/${f}`).size / 1024).toFixed(0) + ' КБ'; console.log('страниц', n, '| стили', kb(cssS), '| скрипт', kb(J.ru), kb(J.kz));
