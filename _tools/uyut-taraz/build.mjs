// Сборка сайта «Уют»: node build.mjs [куда]
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import * as esbuild from 'esbuild';
process.chdir(path.dirname(new URL(import.meta.url).pathname));
const { SITE, API } = await import('./src/data.mjs'), { ACTIVE, SOLD, PENDING } = await import('./src/listings.mjs');
const { ctx } = await import('./src/ui.mjs'); const { SPRITE } = await import('./src/doors.mjs'); const { mapSVG } = await import('./src/geo.mjs'); const G = await import('./src/pages.mjs');
const DEV = fs.existsSync('static'), OUT = process.argv[2] || (DEV ? 'out' : '../../uyut-taraz'), INDEX = false; // INDEX = true, когда клиент купит: откроет сайт для поиска
const ph = JSON.parse(fs.readFileSync('photos.json', 'utf8'));
const withPh = (o) => ({ ...o, photos: (ph[o.code] || []).map(([w, h], i) => ({ b: `g/${o.code}/${i + 1}.webp`, t: `g/${o.code}/${i + 1}-s.webp`, w, h })) });
const clean = ({ reel, plan, ...o }) => Object.fromEntries(Object.entries(o).filter(([, v]) => v != null && v !== ''));
const items = ACTIVE.map(withPh).map(clean), sold = SOLD.map(clean), pending = PENDING.map(withPh).map(clean);
fs.writeFileSync('seed.json', JSON.stringify({ items, sold })); fs.writeFileSync('pending.json', JSON.stringify(pending));
if (DEV) { fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT + '/a', { recursive: true }); fs.cpSync('static', OUT, { recursive: true }); fs.renameSync(OUT + '/f', OUT + '/a/f'); }
else { // фото, шрифты и значки уже лежат в папке сайта: меняем только страницы, стили и скрипты
  for (const f of fs.readdirSync(OUT + '/a')) if (/\.(js|css|svg)$/.test(f)) fs.rmSync(`${OUT}/a/${f}`);
  for (const f of ['kz', 'o', 'kupit', 'prodat', 'karta', 'prodano', 'ipoteka', 'sovety', 'kontakty', 'izbrannoe']) fs.rmSync(`${OUT}/${f}`, { recursive: true, force: true });
}
const PRE = items.map((o) => o.id), h8 = (s) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 8);
const map = mapSVG(); fs.writeFileSync(OUT + '/a/map.svg', map);
const css = (await esbuild.transform(fs.readFileSync('src/style.css', 'utf8'), { loader: 'css', minify: true })).code, cssF = `a/s-${h8(css)}.css`; fs.writeFileSync(`${OUT}/${cssF}`, css);
const js = {}, DEF = { PRE: JSON.stringify(PRE), VER: JSON.stringify(h8(map)), UY_API: JSON.stringify(process.env.UY_API || '') };
for (const L of ['ru', 'kz']) { const r = await esbuild.build({ entryPoints: ['src/app.mjs'], bundle: true, minify: true, write: false, format: 'iife', target: ['es2020'], charset: 'utf8', legalComments: 'none', define: { ...DEF, LANG: JSON.stringify(L) } }); const s = r.outputFiles[0].text; js[L] = `a/app-${L}-${h8(s)}.js`; fs.writeFileSync(`${OUT}/${js[L]}`, s); }
// кабинет
const cabJ = (await esbuild.build({ entryPoints: ['src/admin.mjs'], bundle: true, minify: true, write: false, format: 'iife', target: ['es2020'], charset: 'utf8', legalComments: 'none', define: DEF })).outputFiles[0].text, cabC = (await esbuild.transform(fs.readFileSync('src/admin.css', 'utf8'), { loader: 'css', minify: true })).code;
js.cab = `a/cab-${h8(cabJ)}.js`; const cabCF = `a/cab-${h8(cabC)}.css`; fs.writeFileSync(`${OUT}/${js.cab}`, cabJ); fs.writeFileSync(`${OUT}/${cabCF}`, cabC);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const V = h8(css + js.ru);
function shell(c, p, dir, name, alt, extra = {}) {
  const depth = dir.split('/').filter(Boolean).length, base = '../'.repeat(depth) || './', url = SITE + dir, og = extra.og || 'og.jpg';
  return `<!DOCTYPE html>
<html lang="${c.kz ? 'kk' : 'ru'}" data-page="${name}" data-base="${base}" data-home="${c.home}"${extra.id ? ` data-id="${extra.id}"` : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(p.t)}</title>
${p.d ? `<meta name="description" content="${esc(p.d)}">\n` : ''}${INDEX && !extra.noindex ? '' : '<meta name="robots" content="noindex, nofollow">\n'}<meta name="google" content="notranslate">
<meta name="theme-color" content="#F3F6F8">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="ru" href="${SITE + extra.ru}"><link rel="alternate" hreflang="kk" href="${SITE + extra.kz}">
<meta property="og:type" content="website"><meta property="og:site_name" content="${c.t('Уют, агентство недвижимости', 'Уют, жылжымайтын мүлік агенттігі')}"><meta property="og:locale" content="${c.kz ? 'kk_KZ' : 'ru_RU'}">
<meta property="og:title" content="${esc(p.t)}">${p.d ? `<meta property="og:description" content="${esc(p.d)}">` : ''}<meta property="og:url" content="${url}"><meta property="og:image" content="${SITE + og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${base}favicon.svg" type="image/svg+xml"><link rel="icon" href="${base}icon-192.png" sizes="192x192" type="image/png"><link rel="apple-touch-icon" href="${base}apple-touch-icon.png"><link rel="manifest" href="${base}site.webmanifest">
<link rel="preload" href="${base}a/f/com-cyr.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="${base}a/f/com-lat.woff2" as="font" type="font/woff2" crossorigin>${c.kz ? `<link rel="preload" href="${base}a/f/com-kz.woff2" as="font" type="font/woff2" crossorigin>` : ''}
<link rel="stylesheet" href="${base}${cssF}">
<script>try{var t=JSON.parse(localStorage.getItem('uy_theme')||'"auto"');document.documentElement.dataset.theme=t=='dark'||t=='auto'&&matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'}catch(e){}</script>${extra.ld ? `\n<script type="application/ld+json">${JSON.stringify(extra.ld)}</script>` : ''}
</head>
<body class="p-${name}">${SPRITE}
${G.header(c, dir.replace(/^kz\//, '').split('/')[0], alt)}
<main id="m">${p.h}</main>
${G.footer(c)}
${G.tabbar(c, dir.replace(/^kz\//, '').split('/')[0])}
<script src="${base}${js[c.lang]}" defer></script>
</body>
</html>
`;
}
let n = 0;
function put(route, name, fn, extra = {}) { // route: '' или 'kupit/' или 'o/3/'
  for (const L of ['ru', 'kz']) {
    const dir = (L === 'kz' ? 'kz/' : '') + route, depth = dir.split('/').filter(Boolean).length, base = '../'.repeat(depth) || './', up = '../'.repeat(route.split('/').filter(Boolean).length) || './';
    const c = ctx(L, base, up, { api: API, pre: PRE, team: [], content: {} });
    const alt = L === 'kz' ? base + route : base + 'kz/' + route;
    fs.mkdirSync(`${OUT}/${dir}`, { recursive: true }); fs.writeFileSync(`${OUT}/${dir}index.html`, shell(c, fn(c), dir, name, alt, { ...extra, ru: route, kz: 'kz/' + route, ld: extra.ld && extra.ld(c) })); n++;
  }
}
const ldOrg = () => ({ '@context': 'https://schema.org', '@type': 'RealEstateAgent', name: 'Уют', url: SITE, telephone: '+77057264133', image: SITE + 'og.jpg', address: { '@type': 'PostalAddress', addressLocality: 'Тараз', addressCountry: 'KZ' }, sameAs: ['https://www.instagram.com/mun2805/'] });
put('', 'home', (c) => G.home(c, items, sold), { ld: ldOrg });
put('kupit/', 'kupit', (c) => G.buy(c, items)); put('prodat/', 'prodat', (c) => G.sell(c, items, sold)); put('karta/', 'karta', (c) => G.mapPage(c, items, sold)); put('prodano/', 'prodano', (c) => G.soldPage(c, sold));
put('ipoteka/', 'ipoteka', (c) => G.loan(c, items)); put('sovety/', 'sovety', (c) => G.advice(c)); put('kontakty/', 'kontakty', (c) => G.contacts(c)); put('izbrannoe/', 'izbrannoe', (c) => G.favs(c), { noindex: 1 });
put('o/', 'object', (c) => ({ t: c.t('Объект — Уют, Тараз', 'Нысан — Уют, Тараз'), d: '', h: `<div class="w pt"><p class="hint">${c.t('Открываем…', 'Ашылуда…')}</p></div>` }), { noindex: 1 });
items.forEach((o) => put(`o/${o.id}/`, 'object', (c) => G.object(c, o, items), { id: o.id, og: fs.existsSync(`${OUT}/og/${o.id}.jpg`) ? `og/${o.id}.jpg` : 'og.jpg', ld: (c) => ({ '@context': 'https://schema.org', '@type': 'RealEstateListing', name: c.title(o), url: SITE + (c.kz ? 'kz/' : '') + `o/${o.id}/`, datePosted: new Date(o.created).toISOString().slice(0, 10), image: `${SITE}og/${o.id}.jpg`, about: { '@type': o.kind === 'house' ? 'House' : o.kind === 'flat' ? 'Apartment' : 'Place', address: { '@type': 'PostalAddress', addressLocality: 'Тараз', addressCountry: 'KZ', ...(c.place(o) ? { streetAddress: c.place(o) } : {}) }, ...(o.kind === 'flat' && o.rooms ? { numberOfRooms: o.rooms } : {}), ...(o.area ? { floorSize: { '@type': 'QuantitativeValue', value: o.area, unitCode: 'MTK' } } : {}) }, provider: { '@type': 'RealEstateAgent', name: 'Уют', telephone: '+77057264133', url: SITE } }) }));
fs.writeFileSync(OUT + '/admin.html', `<!DOCTYPE html>
<html lang="ru" data-page="cab" data-base="./" data-home="./">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Кабинет «Уют»</title>
<meta name="robots" content="noindex, nofollow"><meta name="google" content="notranslate"><meta name="referrer" content="strict-origin"><meta name="theme-color" content="#F3F6F8">
<link rel="icon" href="favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="apple-touch-icon.png"><link rel="manifest" href="cab.webmanifest">
<link rel="preload" href="a/f/com-cyr.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${cssF}"><link rel="stylesheet" href="${cabCF}">
<script>try{var t=JSON.parse(localStorage.getItem('uy_theme')||'"auto"');document.documentElement.dataset.theme=t=='dark'||t=='auto'&&matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'}catch(e){}</script>
</head>
<body class="p-cab">${SPRITE}
<div id="app"><noscript>Для кабинета нужен включённый JavaScript.</noscript></div>
<script src="${js.cab}" defer></script>
</body>
</html>
`);
fs.writeFileSync(OUT + '/cab.webmanifest', JSON.stringify({ name: 'Уют: кабинет', short_name: 'Уют кабинет', start_url: './admin.html', scope: './', display: 'standalone', background_color: '#F3F6F8', theme_color: '#004AAD', icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }] }));
fs.writeFileSync(OUT + '/site.webmanifest', JSON.stringify({ name: 'Уют: агентство недвижимости', short_name: 'Уют', start_url: './', display: 'standalone', background_color: '#F3F6F8', theme_color: '#004AAD', icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }] }));
console.log('страниц', n, '| css', (css.length / 1024).toFixed(0) + 'КБ', '| js', ...Object.values(js).map((f) => (fs.statSync(`${OUT}/${f}`).size / 1024).toFixed(0) + 'КБ'), '| карта', (map.length / 1024).toFixed(0) + 'КБ', '|', V);
