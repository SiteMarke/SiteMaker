import fs from 'fs'; import path from 'path'; import { execSync } from 'child_process'; import { createHash } from 'crypto';
import { ITEMS, SOLD as SOLD0 } from './src/items.mjs'; import { T, kindName, addr, spec, mln, cxName, objLine, m2 } from './src/i18n.mjs'; import { ORG, BASE, CASES } from './src/org.mjs';
import { shell, ctx } from './src/ui.mjs'; import * as P from './src/pages.mjs';
import * as esbuild from 'esbuild';
process.chdir(path.dirname(new URL(import.meta.url).pathname));
const OUT = process.argv[2] || '../../kutty-ui'; const SOLD = SOLD0.map(({ v, ...s }) => s);
// 1. все ключи есть на обоих языках
const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? keys(v, p + k + '.') : [p + k]));
const a = keys(T.kk), b = keys(T.ru); const miss = [...a.filter((k) => !b.includes(k)), ...b.filter((k) => !a.includes(k))]; if (miss.length) throw new Error('нет перевода: ' + miss);
for (const o of ITEMS) for (const x of o.t || []) for (const l of ['kk', 'ru']) if (!T[l].t[x]) throw new Error(`нет слова ${x} (${l})`);
const n = { all: ITEMS.length, flat: ITEMS.filter((o) => o.kind === 'flat').length, ip: ITEMS.filter((o) => o.pay === 'ip').length, sold: SOLD.length, aug: ITEMS.filter((o) => o.d >= '2026-08-01').length };
fs.mkdirSync(OUT + '/a', { recursive: true }); fs.readdirSync(OUT + '/a').filter((f) => /^c-.*\.js$/.test(f)).forEach((f) => fs.rmSync(OUT + '/a/' + f));
await esbuild.build({ absWorkingDir: process.cwd(), entryPoints: ['src/app.mjs'], bundle: true, minify: true, format: 'esm', splitting: true, outdir: OUT + '/a', target: ['es2021', 'safari15'], chunkNames: 'c-[hash]', entryNames: 'app', legalComments: 'none' });
const css = (await esbuild.transform(fs.readFileSync('src/style.css', 'utf8'), { loader: 'css', minify: true, target: ['safari15', 'chrome100'] })).code; fs.writeFileSync(OUT + '/a/style.css', css);
const ver = createHash('md5').update(css + fs.readFileSync(OUT + '/a/app.js')).digest('hex').slice(0, 7);
const data = { ITEMS, SOLD, n }; let total = 0, cnt = 0;
const put = (c, html) => { const f = path.join(OUT, c.lang === 'ru' ? 'ru' : '', c.path, 'index.html'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); total += html.length; cnt++; };
for (const lang of ['kk', 'ru']) {
  const t = T[lang], agent = { '@context': 'https://schema.org', '@type': 'RealEstateAgent', name: 'Құтты үй', url: BASE, image: BASE + 'og/og.jpg', telephone: ['+77018691253', '+77770077792'], address: { '@type': 'PostalAddress', streetAddress: lang === 'kk' ? '39-шағын аудан, 5-үй, 36-кеңсе' : '39-й микрорайон, дом 5, офис 36', addressLocality: lang === 'kk' ? 'Ақтау' : 'Актау', postalCode: '130000', addressCountry: 'KZ' }, geo: { '@type': 'GeoCoordinates', latitude: ORG.ll[0], longitude: ORG.ll[1] }, sameAs: [`https://www.instagram.com/${ORG.insta}/`], areaServed: lang === 'kk' ? 'Ақтау' : 'Актау' };
  const page = (p, fn, extra = {}) => { const c = ctx(lang, p), [title, d] = t.meta[p]; put(c, shell(c, { title, desc: d(n), body: fn(c, data), ver, n, ...extra })); };
  page('', P.home, { ld: agent }); page('katalog/', P.catalog); page('ipoteka/', P.mortgage); page('satu/', P.sell); page('agenttik/', P.about); page('baylanys/', P.contacts, { ld: agent }); page('tandauly/', P.favs);
  for (const o of ITEMS) { const c = ctx(lang, `o/${o.id}/`); const title = `${kindName(o, lang)}, ${addr(o, lang)}: ${mln(o.price)}`; const desc = [o.cx ? cxName(o, lang) : '', spec(o, lang), ...(o.t || []).filter((k) => k !== 'swap').slice(0, 2).map((k) => t.t[k]), lang === 'kk' ? 'Бейнешолу, ипотека есебі, риелтордың телефоны.' : 'Видеообзор, расчёт платежа, телефон риелтора.'].filter(Boolean).join('. ').replace(/\.\./g, '.');
    const ld = { '@context': 'https://schema.org', '@type': 'RealEstateListing', name: title, url: `${BASE}${lang === 'ru' ? 'ru/' : ''}o/${o.id}/`, datePosted: o.d, description: desc, offers: { '@type': 'Offer', price: o.price, priceCurrency: 'KZT', availability: 'https://schema.org/InStock' } };
    put(c, shell(c, { title, desc, og: o.id + '.jpg', body: P.object(c, o, data), ver, n, ld, cls: 'obj' })); }
}
console.log(cnt, 'страниц', (total / 1024 / 1024).toFixed(2) + ' МБ', 'версия', ver, JSON.stringify(n));
