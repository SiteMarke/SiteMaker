// Сборка сайта и CRM «Адал»: node build.mjs [куда]. ADAL_API=demo собирает показ без сервера, EXPL=1 дописывает index.html к ссылкам.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import * as esbuild from 'esbuild';
process.chdir(path.dirname(new URL(import.meta.url).pathname));
const { SITE, CFG, MOVE, MOVE_TO } = await import('./src/core.mjs'), { STAFF, TEAM: TEAM0, OBJS, DRAFTS } = await import('./src/seed.mjs'), { ctx } = await import('./src/ui.mjs'), P = await import('./src/pages.mjs'), G = await import('./src/geo.mjs'), { LOGO_DEFS } = await import('./src/logo.mjs'), { palCss, PALS } = await import('./src/palette.mjs');
const DEV = fs.existsSync('static'), OUT = process.argv[2] || (DEV ? 'out' : '../../adal-atyrau'), INDEX = true; // сайт открыт для поиска с 31.12.2026
const DM = process.env.ADAL_API === 'demo', SRV = path.resolve(fs.existsSync('server/adal-api.js') ? 'server' : '../../server'); const IX = process.env.EXPL ? 'index.html' : '', PRE = OBJS.map((o) => o.id), TEAM = DM ? [] : TEAM0, PST = TEAM.map((x) => x.id), h8 = (s) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 8), esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
if (DEV) { fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT + '/a', { recursive: true }); fs.cpSync('static', OUT, { recursive: true }); fs.renameSync(OUT + '/f', OUT + '/a/f'); }
else { for (const f of fs.readdirSync(OUT + '/a')) if (/\.(js|css)$/.test(f)) fs.rmSync(`${OUT}/a/${f}`); for (const f of ['kz', 'o', 'kupit', 'arenda', 'prodat', 'karta', 'ipoteka', 'kontakty', 'izbrannoe', 'komanda', 'otzyv', 'otzyvy', 'podborka', 'novostroyki', ...PST]) fs.rmSync(`${OUT}/${f}`, { recursive: true, force: true }); }
const DEF = { PRE: JSON.stringify(PRE), PST: JSON.stringify(PST), IX: JSON.stringify(IX), ADAL_API: JSON.stringify(process.env.ADAL_API || '') };
const css = async (f, n) => { const s = (await esbuild.transform(palCss() + '\n' + [].concat(f).map((x) => fs.readFileSync(x, 'utf8')).join('\n'), { loader: 'css', minify: true, target: ['safari15', 'chrome100'] })).code, p = `a/${n}-${h8(s)}.css`; fs.writeFileSync(`${OUT}/${p}`, s); return p; };
const js = async (f, n, def = {}, fixed, banner = '') => { const s = (await esbuild.build({ entryPoints: [f], bundle: true, minify: true, write: false, format: 'iife', target: ['es2020'], charset: 'utf8', legalComments: 'none', banner: { js: banner }, alias: { 'adal-server': SRV + '/adal-api.js' }, define: { ...DEF, ...def } })).outputFiles[0].text, p = fixed || `a/${n}-${h8(s)}.js`; fs.writeFileSync(`${OUT}/${p}`, s); return p; };
const cssS = await css(['src/base.css', 'src/style.css'], 's'), J = { ru: await js('src/app.mjs', 'ru', { LANG: '"ru"' }), kz: await js('src/app.mjs', 'kz', { LANG: '"kz"' }) };
const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${LOGO_DEFS}<g id="city">${G.city()}</g><path id="mid" d="${G.midPath()}"/></defs></svg>`;
const boot = `<script>try{var g=function(k){return JSON.parse(localStorage.getItem('ad_'+k))},h=document.documentElement,t=g('th')||'light';h.dataset.theme=t=='dark'||t=='auto'&&matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light';if(g('big'))h.dataset.big='';var p=g('pal');if(p&&p!='navy')h.dataset.pal=p;if(g('crm_token'))h.dataset.crm=''}catch(e){}</script>`;
const S = { objs: OBJS, sold: [], team: [...STAFF, ...TEAM].filter((x) => x.web), cfg: CFG }; let n = 0; const MAP = [];
function put(route, name, fn, x = {}) {
  for (const kz of [false, true]) {
    const dir = (kz ? 'kz/' : '') + route, up = (d) => '../'.repeat(d.split('/').filter(Boolean).length) || './', base = up(dir), home = up(route), c = ctx(kz, base, home, S, { pre: PRE, pst: PST, ix: IX, site: SITE }), p = fn(c), alt = (kz ? base : base + 'kz/') + route + IX, og = SITE + (x.og && fs.existsSync(`${OUT}/${x.og}`) ? x.og : 'og.jpg'), url = SITE + dir, T = p.t;
    fs.mkdirSync(`${OUT}/${dir}`, { recursive: true });
    fs.writeFileSync(`${OUT}/${dir}index.html`, `<!DOCTYPE html>
<html lang="${kz ? 'kk' : 'ru'}" data-page="${name}" data-base="${base}" data-home="${home}"${x.id ? ` data-id="${x.id}"` : ''} data-theme="light">
<head>
<meta charset="utf-8">
${DM ? '' : `<script>if(${MOVE})location.replace(${MOVE_TO})</script>\n`}<meta name="viewport" content="width=device-width, initial-scale=1${DM ? '' : ', viewport-fit=cover'}">
<title>${esc(T)}</title>${DM && name === 'home' ? '\n<meta name="claude:search" content="Показ сайта центра недвижимости в Атырау и CRM для риелторов: каталог квартир с фото, карта города, запись на показ, ипотечный калькулятор. В CRM заявки, объекты, календарь показов, сотрудники и отчёт. Клиенты и сотрудники в CRM придуманы.">' : ''}
${p.d ? `<meta name="description" content="${esc(p.d)}">\n` : ''}${INDEX && !x.noindex ? '' : '<meta name="robots" content="noindex, nofollow">\n'}<meta name="google" content="notranslate"><meta name="format-detection" content="telephone=no"><meta name="theme-color" content="${PALS.navy.l.page}">
<link rel="canonical" href="${url}"><link rel="alternate" hreflang="ru" href="${SITE + route}"><link rel="alternate" hreflang="kk" href="${SITE}kz/${route}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Адал"><meta property="og:locale" content="${kz ? 'kk_KZ' : 'ru_RU'}"><meta property="og:title" content="${esc(T)}">${p.d ? `<meta property="og:description" content="${esc(p.d)}">` : ''}<meta property="og:url" content="${url}"><meta property="og:image" content="${og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${base}favicon.svg" type="image/svg+xml"><link rel="icon" href="${base}icon-192.png" sizes="192x192" type="image/png"><link rel="apple-touch-icon" href="${base}apple-touch-icon.png"><link rel="manifest" href="${base}site.webmanifest">
<link rel="preload" href="${base}a/f/on-cy.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="${base}a/f/on-la.woff2" as="font" type="font/woff2" crossorigin>${kz ? `<link rel="preload" href="${base}a/f/on-kk.woff2" as="font" type="font/woff2" crossorigin>` : ''}
<link rel="stylesheet" href="${base}${cssS}">
${boot}${x.ld ? `\n<script type="application/ld+json">${JSON.stringify(x.ld(c)).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body class="p-${name}">${SPRITE}${DM ? `<p style="display:flex;flex-wrap:wrap;align-items:center;gap:4px 16px;margin:0;padding:9px 20px;background:#012350;color:#E3EBF7;font-size:15px;line-height:1.4"><span>${kz ? 'Көрсетілім: сайт пен CRM' : 'Показ: сайт и CRM вместе'}</span><a href="${base}crm/${IX}" style="font-weight:600;color:#F3C35A;padding:4px 0">${kz ? 'CRM ашу' : 'Открыть CRM'}</a></p>` : ''}
${P.header(c, route.split('/')[0], alt)}
<main id="m">${p.h}</main>
${P.footer(c, route.split('/')[0])}
<script src="${base}${J[kz ? 'kz' : 'ru']}" defer></script>
</body>
</html>
`); n++; if (!x.noindex) MAP.push(url);
  }
}
const org = { '@type': 'RealEstateAgent', name: 'Адал', url: SITE, telephone: '+' + CFG.phone, image: SITE + 'og.jpg', address: { '@type': 'PostalAddress', streetAddress: CFG.addr.ru, addressLocality: 'Атырау', addressCountry: 'KZ' }, geo: { '@type': 'GeoCoordinates', latitude: 47.104855, longitude: 51.902939 }, openingHours: 'Mo-Fr 10:00-18:00' };
put('', 'home', P.home, { ld: (c) => ({ '@context': 'https://schema.org', '@graph': [org, { '@type': 'FAQPage', mainEntity: P.faqL(c).map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] }) });
put('kupit/', 'kupit', P.buy); put('arenda/', 'arenda', P.rent); put('karta/', 'karta', P.mapPage); put('prodat/', 'prodat', P.sell); put('ipoteka/', 'ipoteka', P.loan); put('kontakty/', 'kontakty', P.contacts, { ld: () => ({ '@context': 'https://schema.org', ...org }) }); put('izbrannoe/', 'izbrannoe', P.favs, { noindex: 1 });
put('o/', 'object', (c) => ({ t: c.t('Объект | Адал, Атырау', 'Нысан | Адал, Атырау'), d: '', h: `<div class="w pg"><p class="ld">${c.t('Открываем…', 'Ашылуда…')}</p></div>` }), { noindex: 1 });
put('podborka/', 'podborka', P.packPage, { noindex: 1 }); put('komanda/', 'komanda', P.crewPage); put('otzyv/', 'otzyv', P.reviewPage, { noindex: 1 }); put('otzyvy/', 'otzyvy', P.reviewsPage); put('novostroyki/', 'novostroyki', P.nbPage);
for (const x of TEAM) put(x.id + '/', 'person', (c) => P.person(c, x), { id: x.id, og: `og/${x.id}.jpg`, ld: (c) => ({ '@context': 'https://schema.org', '@type': 'Person', name: c.agent({ own: x.id }).name, jobTitle: c.agent({ own: x.id }).post, url: `${SITE}${c.kz ? 'kz/' : ''}${x.id}/`, worksFor: org }) });
for (const o of OBJS) put(`o/${o.id}/`, 'object', (c) => P.object(c, o), { id: o.id, og: `og/${o.id}.jpg`, ld: (c) => ({ '@context': 'https://schema.org', '@type': 'RealEstateListing', name: c.full(o).replace(/\u00a0/g, ' '), url: `${SITE}${c.kz ? 'kz/' : ''}o/${o.id}/`, datePosted: new Date(o.pts).toISOString().slice(0, 10), image: `${SITE}og/${o.id}.jpg`, about: { '@type': 'Apartment', numberOfRooms: o.rooms, floorSize: { '@type': 'QuantitativeValue', value: o.area, unitCode: 'MTK' }, address: { '@type': 'PostalAddress', streetAddress: c.addr(o), addressLocality: 'Атырау', addressCountry: 'KZ' } }, provider: org }) });
const man = (name, short, start, color) => JSON.stringify({ name, short_name: short, lang: 'ru', start_url: start, scope: './', display: 'standalone', background_color: '#ffffff', theme_color: color, icons: [{ src: (start.includes('crm') ? '' : '') + 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icon-mask.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] });
fs.writeFileSync(OUT + '/site.webmanifest', man('Адал: центр недвижимости', 'Адал', './', PALS.navy.l.page));
if (!DM) fs.writeFileSync(SRV + '/adal-site.js', (await esbuild.build({ entryPoints: ['src/site.mjs'], bundle: true, minifySyntax: true, minifyWhitespace: true, write: false, format: 'esm', target: ['es2022'], charset: 'utf8', legalComments: 'none', define: DEF })).outputFiles[0].text); // отдаёт сайт на adal-atyrau.com
// сервер для Cloudflare: тот же код и мост к базе на Hoster.kz. В Cloudflare ставить ТОЛЬКО adal-api.kz.js: без моста CRM читает старую копию базы
const KZT = path.resolve('../kz/build.mjs'); if (!DM && fs.existsSync(KZT)) { const { execFileSync } = await import('node:child_process'); fs.writeFileSync(SRV + '/adal-api.kz.js', execFileSync('node', [KZT, SRV + '/adal-api.js', 'adal-api', 'ad_(docs|log)'], { maxBuffer: 1e8 })); }
if (INDEX && !DM) { fs.writeFileSync(OUT + '/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`); fs.writeFileSync(OUT + '/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${MAP.map((u) => `<url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`); }
fs.writeFileSync(SRV + '/adal-seed.json', JSON.stringify({ st: STAFF, ob: [...OBJS, ...DRAFTS].sort((a, b) => a.id - b.id) }));
if (fs.existsSync('src/crm/app.mjs')) { const { crm } = await import('./src/crm/page.mjs'); await crm({ OUT, css, js, IX, boot, man, sprite: SPRITE, demo: process.env.ADAL_API === 'demo' }); }
const kb = (f) => (fs.statSync(`${OUT}/${f}`).size / 1024).toFixed(0) + ' КБ'; console.log('страниц', n, '| стили', kb(cssS), '| скрипт', kb(J.ru), kb(J.kz));
