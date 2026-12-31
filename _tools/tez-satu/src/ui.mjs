import { T, TAG, L, money, mln, num, m2, tel, kindName, spec, addr, price } from './i18n.mjs';
import { ORG, BASE } from './data.mjs';
import { plan } from './draw.mjs';
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const I = {
  heart: '<path d="M12 20s-7.500-4.600-7.500-10.200A4.300 4.300 0 0 1 12 7.100a4.300 4.300 0 0 1 7.500 2.700C19.500 15.400 12 20 12 20z"/>', gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/>',
  phone: '<path d="M6.500 3.500h3l1.500 4.200-2 1.400a12 12 0 0 0 5.900 5.900l1.400-2 4.200 1.500v3a2 2 0 0 1-2.200 2A17 17 0 0 1 4.500 5.700a2 2 0 0 1 2-2.200z"/>',
  wa: '<path fill="currentColor" stroke="none" d="M12 2.600a9.300 9.300 0 0 0-8 14.100L2.700 21.400l4.800-1.300A9.300 9.300 0 1 0 12 2.600zm0 1.800a7.500 7.500 0 1 1-3.900 13.900l-.4-.2-2.600.7.700-2.500-.2-.4A7.500 7.500 0 0 1 12 4.400zM8.700 7.600c-.2 0-.5.1-.7.400-.3.300-.9.900-.9 2.100s.9 2.400 1 2.600c.2.200 1.800 2.800 4.400 3.800 2.100.9 2.600.7 3 .6.500 0 1.500-.6 1.700-1.200.2-.6.2-1 .1-1.200l-.5-.3-1.700-.8c-.2-.1-.4-.1-.6.1l-.8 1c-.1.200-.3.200-.5.100-.3-.1-1.100-.4-2-1.200-.8-.7-1.300-1.500-1.400-1.800-.2-.2 0-.4.100-.5l.4-.4.3-.5v-.4l-.8-1.900c-.2-.4-.4-.5-.6-.5z"/>',
  play: '<path fill="currentColor" stroke="none" d="M8 5.200v13.600a.8.800 0 0 0 1.200.7l11-6.800a.8.800 0 0 0 0-1.400l-11-6.800A.8.800 0 0 0 8 5.200z"/>', home: '<path d="M4 11l8-6.500 8 6.500v8.500h-5.500v-5h-5v5H4z"/>', list: '<path d="M4 6h16M4 12h16M4 18h16"/>', grid: '<path d="M4.500 4.500h6v6h-6zM13.500 4.500h6v6h-6zM4.500 13.500h6v6h-6zM13.500 13.500h6v6h-6z"/>',
  map: '<path d="M12 21s-6.500-6-6.500-11a6.500 6.500 0 0 1 13 0c0 5-6.500 11-6.500 11z"/><circle cx="12" cy="10" r="2.400"/>', menu: '<path d="M4 7h16M4 12h16M4 17h10"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', arr: '<path d="M5 12h14M13 6l6 6-6 6"/>', left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>', share: '<path d="M12 15V4M8 8l4-4 4 4M5 12v7h14v-7"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', search: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>', ig: '<rect x="4" y="4" width="16" height="16" rx="4.600"/><circle cx="12" cy="12" r="3.700"/><circle cx="16.600" cy="7.400" r=".6" fill="currentColor"/>', filt: '<path d="M4 6h16l-6.200 7.200V19l-3.600-1.800v-4z"/>', key: '<circle cx="8.500" cy="14.500" r="4"/><path d="M11.500 11.500L19 4M16 7l3 3"/>',
};
export const ic = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
export const wa = (p, t) => `https://wa.me/${p.length === 10 ? '7' + p : p}?text=${encodeURIComponent(t)}`;
// знак агентства, перерисован с его фото: чёрная крыша с трубой, зелёная крыша с окном
export const MARK = '<svg class="mark" viewBox="0 0 520 404" aria-hidden="true"><path class="mk" d="M0 262 262 0 517 256H488L262 30 108 183V120H82V210L22 270V403H0z"/><path class="mg" d="M121 246 261 105 402 246H373L261 134 149 246z"/><path class="mg" d="M239 184h20v20h-20zM264 184h20v20h-20zM239 210h20v20h-20zM264 210h20v20h-20z"/></svg>';
const logo = (c) => `<a class="logo" href="${c.l || './'}" aria-label="Tez Satu, ${T[c.lang].home}">${MARK}<b>TEZ SATU</b></a>`;
export const tags = (o, l) => (o.t || []).filter((k) => k !== 'inc').map((k) => TAG[k][L[l]]);

export function card(o, c, h = 'h3') {
  const t = T[c.lang], l = c.lang, u = `${c.l}n/${o.id}/`, tg = tags(o, l);
  if (o.rent) tg.unshift(t.rent); const note = o.fall ? t.fall(mln(o.fall)) : '';
  return `<article class="card" data-id="${o.id}"><a class="dr" href="${u}" tabindex="-1" aria-hidden="true">${plan(o, l)}</a><div class="cb"><p class="pr${o.price == null ? ' ng' : ''}">${price(o, l)}${o.old ? `<s>${mln(o.old)}</s>` : ''}</p><${h}><a href="${u}">${kindName(o, l)}</a></${h}><p class="ad">${addr(o, l)}</p><p class="sp">${spec(o, l)}</p>${note || tg.length ? `<p class="tg">${note ? `<em>${note}</em>` : ''}${tg.map((x) => `<span>${x}</span>`).join('')}</p>` : ''}</div>`
    + `<div class="cx"><button class="vb" type="button" data-video="${o.v}">${ic('play')}${t.video}</button><button class="hb" type="button" data-fav="${o.id}" aria-pressed="false" aria-label="${t.favadd}">${ic('heart')}</button></div></article>`;
}
export const langSw = (c, cls = '') => `<div class="lng ${cls}" role="group" aria-label="${T[c.lang].langs}">${[['kk', 'Қаз'], ['ru', 'Рус']].map(([k, s]) => `<a ${c.lang === k ? 'aria-current="true"' : `href="${c.alt}" hreflang="${k}" lang="${k}" data-lang="${k}"`}>${s}</a>`).join('')}</div>`;
const NAV = [['katalog/', 'cat'], ['katalog/?v=map', 'map'], ['satu/', 'sell'], ['tusirilim/', 'works'], ['ipoteka/', 'mort'], ['baylanys/', 'cont']];
const cur = (c, p) => (c.path === p ? ' aria-current="page"' : '');
export const header = (c) => { const t = T[c.lang]; return `<header class="hdr" id="hdr"><div class="wrap">${logo(c)}<nav class="nav" aria-label="${t.menu}">${NAV.map(([p, k]) => `<a href="${c.l}${p}"${cur(c, p)}>${t[k]}</a>`).join('')}</nav><div class="ha">${langSw(c)}<a class="ib hf" href="${c.l}tandauly/" aria-label="${t.fav}">${ic('heart')}<i class="n" data-favn hidden></i></a><button class="ib" type="button" data-open="set" aria-label="${t.set}">${ic('gear')}</button><a class="btn gr hw" href="tel:+7${ORG.phone}">${ic('phone')}${tel(ORG.phone)}</a></div></div></header>`; };
export const footer = (c) => { const t = T[c.lang]; return `<footer class="ftr"><div class="wrap"><div class="f1"><div>${logo(c)}<p>${t.addr}<br>${t.addr2}</p><p>${t.hours}</p></div><nav aria-label="${t.menu}">${NAV.map(([p, k]) => `<a href="${c.l}${p}">${t[k]}</a>`).join('')}<a href="${c.l}tandauly/">${t.fav}</a></nav><div class="fc"><a class="ph" href="tel:+7${ORG.phone}">${tel(ORG.phone)}</a><a href="${wa(ORG.phone, t.w_gen)}" target="_blank" rel="noopener">WhatsApp</a><a href="https://www.instagram.com/${ORG.insta}/" target="_blank" rel="noopener">Instagram @${ORG.insta}</a></div></div><div class="f2"><p>${t.foot} ${t.osm}.</p><button type="button" class="lk" data-open="set">${t.set}</button></div></div></footer>`; };
export function chrome(c) {
  const t = T[c.lang], tab = (p, i, k, x = '') => `<a href="${c.l}${p}"${cur(c, p)}>${ic(i)}${x}<span>${t[k]}</span></a>`;
  const seg = (n, a) => `<div class="seg" data-set="${n}">${a.map(([v, s]) => `<button type="button" data-v="${v}">${s}</button>`).join('')}</div>`;
  return (c.obj ? '' : `<nav class="tab" aria-label="${t.menu}">${tab('', 'home', 'home')}${tab('katalog/', 'grid', 'cat')}${tab('satu/', 'key', 'sell')}${tab('tandauly/', 'heart', 'fav', '<i class="n" data-favn hidden></i>')}<button type="button" data-open="menu">${ic('menu')}<span>${t.menu}</span></button></nav>`)
    + `<dialog class="dlg" id="menu" aria-label="${t.menu}"><div class="dh"><b>${t.menu}</b><button class="ib" type="button" data-close aria-label="${t.close}">${ic('x')}</button></div><nav class="mn">${NAV.map(([p, k]) => `<a href="${c.l}${p}"${cur(c, p)}>${t[k]}${ic('right')}</a>`).join('')}</nav><div class="g2"><a class="btn gr" href="${wa(ORG.phone, t.w_gen)}" target="_blank" rel="noopener">${ic('wa')}WhatsApp</a><a class="btn" href="tel:+7${ORG.phone}">${ic('phone')}${t.call}</a></div><div class="ml">${langSw(c, 'big')}<button class="btn" type="button" data-open="set">${ic('gear')}${t.set}</button></div></dialog>`
    + `<dialog class="dlg" id="set" aria-label="${t.set}"><div class="dh"><b>${t.set}</b><button class="ib" type="button" data-close aria-label="${t.close}">${ic('x')}</button></div><div class="sr"><span>${t.langs}</span>${langSw(c, 'big')}</div><div class="sr"><span>${t.th}</span>${seg('theme', [['light', t.th_l], ['dark', t.th_d], ['auto', t.th_a]])}</div><div class="sr"><span>${t.tx}</span>${seg('text', [['n', t.tx_n], ['b', t.tx_b]])}</div><a class="dev" href="${wa(ORG.dev, t.w_dev)}" target="_blank" rel="noopener"><span><b>${t.similar}</b>8 747 612 84 11</span>${ic('arr')}</a></dialog>`
    + `<dialog class="dlg vid" id="vid" aria-label="${t.vidh}"><button class="ib" type="button" data-close aria-label="${t.close}">${ic('x')}</button><div class="vf"></div><a class="vi" target="_blank" rel="noopener">${ic('ig')}${t.vidig}</a></dialog><div class="toast" id="toast" role="status"></div>`;
}
const rel = (p) => '../'.repeat(p.split('/').filter(Boolean).length);
export const ctx = (lang, path) => { const pre = lang === 'ru' ? 'ru/' : '', r = rel(pre + path); return { lang, path, r, l: r + pre, alt: (lang === 'ru' ? r : r + 'ru/') + path || './', obj: path.startsWith('n/') }; };
export function shell(c, { title, desc, body, og, ld = '', cls = '', ver }) {
  const t = T[c.lang], pre = c.lang === 'ru' ? 'ru/' : '', img = og || (c.lang === 'ru' ? 'og-ru.jpg' : 'og.jpg');
  return `<!doctype html>
<html lang="${c.lang}" data-r="${c.r}" data-l="${c.l}" data-p="${c.path}" translate="no">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="noindex, nofollow">
<meta name="google" content="notranslate">
<meta name="theme-color" content="#FFFFFF">
<link rel="canonical" href="${BASE}${pre}${c.path}">
<link rel="alternate" hreflang="kk" href="${BASE}${c.path}">
<link rel="alternate" hreflang="ru" href="${BASE}ru/${c.path}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Tez Satu"><meta property="og:locale" content="${t.loc}">
<meta property="og:url" content="${BASE}${pre}${c.path}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${BASE}og/${img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<link rel="icon" href="${c.r}favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${c.r}icon-180.png">
<link rel="preload" href="${c.r}a/golos-cy.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="${c.r}a/mont-cy.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${c.r}a/style.css?v=${ver}">
<script>(function(d,s){var h=d.documentElement,g=function(k){try{return s.getItem(k)}catch(e){}};var th=g('ts_theme')||'light';if(th=='auto')th=matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light';h.dataset.theme=th;if(g('ts_text')=='b')h.dataset.text='b';h.classList.add('js');var w=g('ts_lang');if(w&&w!='${c.lang}'&&d.referrer.indexOf(location.host)<0&&!/[?&]l=/.test(location.search))location.replace('${c.alt}'+location.search+location.hash)})(document,(function(){try{return localStorage}catch(e){return{getItem:function(){}}}})())</script>
${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body class="${cls}">
<a class="skip" href="#main">${t.skip}</a>
${header(c)}
<main id="main">${body}</main>
${footer(c)}
${chrome(c)}
<script type="module" src="${c.r}a/app.js?v=${ver}"></script>
</body>
</html>
`;
}
