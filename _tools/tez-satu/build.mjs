import fs from 'fs'; import path from 'path'; import { createHash } from 'crypto'; import * as esbuild from 'esbuild';
process.chdir(path.dirname(new URL(import.meta.url).pathname));
const OUT = path.resolve(process.argv[2] || '../../tez-satu');
const { ITEMS, ORG, BASE } = await import('./src/data.mjs'), I = await import('./src/i18n.mjs'), { shell, ctx } = await import('./src/ui.mjs'), { setGeo } = await import('./src/draw.mjs'), { decode } = await import('./src/geo.mjs');
const { T, kindName, addr, spec, price, line, L } = I, keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? keys(v, p + k + '.') : [p + k]));
const a = keys(T.kk), b = keys(T.ru), miss = [...a.filter((k) => !b.includes(k)), ...b.filter((k) => !a.includes(k))]; if (miss.length) throw new Error('нет перевода: ' + miss);
setGeo(decode(fs.readFileSync(OUT + '/a/geo.bin'))); const P = await import('./src/pages.mjs');
for (const d of ['n', 'ru', 'katalog', 'satu', 'tusirilim', 'ipoteka', 'baylanys', 'tandauly']) fs.rmSync(`${OUT}/${d}`, { recursive: true, force: true });
fs.readdirSync(OUT + '/a').filter((f) => /^c-.*\.js$/.test(f)).forEach((f) => fs.rmSync(`${OUT}/a/${f}`));
await esbuild.build({ absWorkingDir: process.cwd(), entryPoints: ['src/app.mjs'], bundle: true, minify: true, format: 'esm', splitting: true, outdir: OUT + '/a', target: ['es2021', 'safari15'], chunkNames: 'c-[hash]', entryNames: 'app', legalComments: 'none' });
const css = (await esbuild.transform(fs.readFileSync('src/style.css', 'utf8'), { loader: 'css', minify: true, target: ['safari15', 'chrome100'] })).code; fs.writeFileSync(OUT + '/a/style.css', css);
const ver = createHash('md5').update(css + fs.readFileSync(OUT + '/a/app.js')).digest('hex').slice(0, 7); let n = 0, sz = 0;
const put = (c, h) => { const f = path.join(OUT, c.lang === 'ru' ? 'ru' : '', c.path, 'index.html'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, h); n++; sz += h.length; };
for (const lang of ['kk', 'ru']) {
  const t = T[lang], ld = { '@context': 'https://schema.org', '@type': 'RealEstateAgent', name: 'Tez Satu', url: BASE, image: BASE + 'og/og.jpg', telephone: '+7' + ORG.phone, openingHours: 'Mo-Su 09:00-18:00', address: { '@type': 'PostalAddress', streetAddress: t.addr, addressLocality: 'Шымкент', postalCode: '160013', addressCountry: 'KZ' }, geo: { '@type': 'GeoCoordinates', latitude: ORG.ll[0], longitude: ORG.ll[1] }, sameAs: [`https://www.instagram.com/${ORG.insta}/`] };
  const page = (p, fn, x = {}) => { const c = ctx(lang, p), [title, d] = t.meta[p]; put(c, shell(c, { title, desc: d(ITEMS.length), body: fn(c), ver, ...x })); };
  page('', P.home, { ld }); page('katalog/', P.catalog); page('satu/', P.sell); page('tusirilim/', P.works); page('ipoteka/', P.mortgage); page('baylanys/', P.contacts, { ld }); page('tandauly/', P.favs);
  for (const o of ITEMS) { const c = ctx(lang, `n/${o.id}/`), title = `${kindName(o, lang)}, ${addr(o, lang)}: ${o.price == null ? price(o, lang).toLowerCase() : price(o, lang)}`; const desc = [spec(o, lang), ...(o.x || []).slice(0, 2).map((x) => x[L[lang]]), lang === 'kk' ? 'Видеосы бар, риелтор Әмірбек.' : 'Есть видео, риелтор Амирбек.'].filter(Boolean).join('. ').replace(/\.\./g, '.');
    put(c, shell(c, { title, desc, og: fs.existsSync(`${OUT}/og/${o.id}.jpg`) ? o.id + '.jpg' : '', body: P.object(c, o), ver, cls: 'obj', ld: { '@context': 'https://schema.org', '@type': 'RealEstateListing', name: title, url: `${BASE}${lang === 'ru' ? 'ru/' : ''}n/${o.id}/`, datePosted: o.d, ...(o.price ? { offers: { '@type': 'Offer', price: o.price, priceCurrency: 'KZT' } } : {}) } })); }
}
console.log(n, 'страниц', (sz / 1048576).toFixed(2), 'МБ', ver);
