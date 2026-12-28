import { T, money, mln, mlnShort, m2, num, tel, date, kindName, spec, addr, cxName, plate, payS, nbh } from './i18n.mjs';
import { ORG, BASE } from './org.mjs';
import { cover, DEFS } from './draw.mjs';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const I = {
  heart: '<path d="M12 20.5s-8-4.9-8-11A4.6 4.6 0 0 1 12 6.6a4.6 4.6 0 0 1 8 2.9c0 6.1-8 11-8 11z"/>',
  gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',
  phone: '<path d="M6.5 3.5h3l1.5 4.2-2 1.4a12 12 0 0 0 5.9 5.9l1.4-2 4.2 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2z"/>',
  wa: '<path fill="currentColor" stroke="none" d="M12 2.6a9.3 9.3 0 0 0-8 14.1L2.7 21.4l4.8-1.3A9.3 9.3 0 1 0 12 2.6zm0 1.8a7.5 7.5 0 1 1-3.9 13.9l-.4-.2-2.6.7.7-2.5-.2-.4A7.5 7.5 0 0 1 12 4.4zM8.7 7.6c-.2 0-.5.1-.7.4-.3.3-.9.9-.9 2.1s.9 2.4 1 2.6c.2.2 1.8 2.8 4.4 3.8 2.1.9 2.6.7 3 .6.5 0 1.5-.6 1.7-1.2.2-.6.2-1 .1-1.2l-.5-.3-1.7-.8c-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-.3-.1-1.1-.4-2-1.2-.8-.7-1.3-1.5-1.4-1.8-.2-.2 0-.4.1-.5l.4-.4.3-.5v-.4l-.8-1.9c-.2-.4-.4-.5-.6-.5z"/>',
  play: '<path fill="currentColor" stroke="none" d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8A.8.8 0 0 0 8 5.2z"/>',
  home: '<path d="M4 11l8-6.5 8 6.5v8.5h-5.5v-5h-5v5H4z"/>', list: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  map: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h10"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', arr: '<path d="M5 12h14M13 6l6 6-6 6"/>', left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>',
  share: '<path d="M12 15V4M8 8l4-4 4 4M5 12v7h14v-7"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.4 2"/>', ig: '<rect x="4" y="4" width="16" height="16" rx="4.6"/><circle cx="12" cy="12" r="3.7"/><circle cx="16.6" cy="7.4" r=".6" fill="currentColor"/>', filt: '<path d="M4 6h16l-6.2 7.2V19l-3.6-1.8v-4z"/>', doc: '<path d="M7 3.5h7l4 4V20.500H7zM14 3.500v4h4M10 12h5M10 15.500h5"/>',
};
export const ic = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
export const wa = (p, t) => `https://wa.me/${p.length === 10 ? '7' + p : p}?text=${encodeURIComponent(t)}`;

// знак из логотипа агентства, перерисован в вектор
export const MARK = '<svg class="mark" viewBox="168 18 766 436" fill="none" stroke="currentColor" stroke-width="17" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g fill="currentColor" fill-opacity=".62" stroke="none"><path d="M320 55 392 71V387Q356 404 320 413Z"/><path d="M549 118 605 130V341Q577 337 549 339Z"/><path d="M746 169 795 181V377Q770 372 746 364Z"/></g><path d="M224 435V90L306 31 410 55V376"/><path d="M224 144 304 91M224 202 304 149M224 260 304 207M224 318 304 265M224 376 302 323M232 432 302 381"/><path d="M484 349V131L534 96 622 113V340"/><path d="M484 178 534 146M484 229 534 196M484 279 534 247M484 330 534 298"/><path d="M690 350V179L734 149 809 168V376"/><path d="M690 221 734 193M690 262 734 233M690 301 734 273M690 341 734 311"/><path d="M180 435C300 440 330 400 410 372C480 345 530 339 590 339C690 340 740 382 862 380"/><path d="M441 411C480 397 520 387 575 387C680 388 740 445 921 436"/></svg>';

// надпись логотипа кривыми, чтобы не грузить ради неё отдельный шрифт
const WORD = '<svg class="word" viewBox="0 -98 554 124" fill="currentColor" aria-hidden="true"><path d="M66.4 21Q66.4 15.8 66 12.4Q65.5 8.9 64.4 6.6Q63.2 4.4 61.2 2.8Q59.1 1.2 55.8 -0.2Q52.9 -1.5 51.1 -3.4Q49.2 -5.4 47.3 -8.7L37.6 -26.8Q36 -29.8 34.6 -31.1Q33.1 -32.5 30.9 -32.9Q28.8 -33.3 25.1 -33.3V-11.6Q25.1 -8.6 26 -7.2Q26.9 -5.7 28.5 -5.2Q30 -4.7 31.8 -4.7H34.5V0H3.3V-4.7H6Q7.8 -4.7 9.3 -5.2Q10.9 -5.6 11.8 -7Q12.7 -8.3 12.7 -11.1V-60.2Q12.7 -63.1 11.8 -64.4Q10.9 -65.8 9.3 -66.2Q7.8 -66.7 6 -66.7H3.3V-71.4H34.5V-66.7H31.8Q30 -66.7 28.5 -66.2Q26.9 -65.7 26 -64.3Q25.1 -62.9 25.1 -59.8V-38.4Q27.8 -38.4 29.3 -38.7Q30.9 -39 31.9 -39.7Q32.9 -40.3 33.8 -41.4Q35.1 -42.9 37.1 -46.5Q39.1 -50.2 41.9 -55.7Q44.6 -61.1 47.2 -64.8Q49.8 -68.4 52.8 -70.2Q55.8 -72 59.8 -72Q62.7 -72 64.4 -71.2Q66.2 -70.3 67 -68.9Q67.8 -67.5 67.8 -65.7Q67.8 -62.8 66.4 -60.9Q65 -59.1 62.9 -58.7Q62.5 -60.8 61.2 -62.4Q59.8 -64.1 57.2 -64.1Q55.2 -64.1 53.5 -62.9Q51.8 -61.7 50.1 -59.1Q48.4 -56.6 46.3 -52.6Q43.1 -46.4 41.2 -43.2Q39.2 -39.9 36.9 -38Q40.2 -37.9 42.6 -36.8Q44.9 -35.7 46.7 -33.7Q48.5 -31.8 50.1 -29L59.2 -12.4Q60.9 -9.4 62.7 -7.8Q64.5 -6.1 66.4 -5.4Q68.3 -4.7 70.4 -4.7H72V21ZM89.4 -19.6V-24.7H130.5V-19.6ZM93 0V-4.7H95.6Q97.8 -4.7 99.6 -5.2Q101.3 -5.7 102.4 -7.1Q103.5 -8.6 103.5 -11.4V-27.9L85 -61.4Q83.9 -63.3 83 -64.4Q82.1 -65.6 80.9 -66.1Q79.7 -66.7 77.9 -66.7H76.6V-71.4H107V-66.7H104.2Q101.3 -66.7 100.2 -65.6Q99 -64.5 99 -62.8Q99 -61.5 99.6 -60.1Q100.1 -58.7 100.7 -57.4L108.1 -43.7Q109.7 -40.7 110.8 -38Q112 -35.3 112.8 -33Q113.7 -35.3 115.3 -38.4Q116.9 -41.4 118.5 -44.6L124.7 -56Q125.7 -58 126 -59.5Q126.4 -61 126.4 -62Q126.4 -64.4 124.8 -65.5Q123.2 -66.7 120.1 -66.7H117.5V-71.4H142.8V-66.7H141.6Q140 -66.7 138.8 -66Q137.6 -65.3 136.3 -63.6Q135 -61.9 133.3 -58.9L116.4 -27.8V-11.7Q116.4 -8.7 117.4 -7.2Q118.4 -5.7 120.1 -5.2Q121.9 -4.7 123.9 -4.7H126.9V0ZM160.3 0V-4.7H163.1Q165.1 -4.7 166.8 -5.2Q168.4 -5.7 169.4 -7.1Q170.4 -8.4 170.4 -11V-65.6H161.7Q157.6 -65.6 155.7 -63.4Q153.9 -61.3 153.5 -57.7L153 -52.2H147L147.5 -71.4H206.4L206.9 -52.2H200.9L200.4 -57.7Q200 -61.3 198.2 -63.4Q196.4 -65.6 192.1 -65.6H183.3V-11.4Q183.3 -8.7 184.3 -7.2Q185.3 -5.8 186.9 -5.3Q188.6 -4.7 190.6 -4.7H193.4V0ZM227 0V-4.7H229.8Q231.8 -4.7 233.5 -5.2Q235.1 -5.7 236.1 -7.1Q237.1 -8.4 237.1 -11V-65.6H228.4Q224.3 -65.6 222.4 -63.4Q220.6 -61.3 220.2 -57.7L219.7 -52.2H213.7L214.2 -71.4H273.1L273.6 -52.2H267.6L267.1 -57.7Q266.7 -61.3 264.9 -63.4Q263.1 -65.6 258.8 -65.6H250V-11.4Q250 -8.7 251 -7.2Q252 -5.8 253.6 -5.3Q255.3 -4.7 257.3 -4.7H260.1V0ZM281.4 0V-4.7H284.1Q285.9 -4.7 287.4 -5.2Q289 -5.6 289.9 -7Q290.8 -8.4 290.8 -11.2V-59.8Q290.8 -62.9 289.9 -64.3Q289.1 -65.7 287.5 -66.2Q286 -66.7 284.1 -66.7H281.4V-71.4H313.2V-66.7H310.5Q308.7 -66.7 307.1 -66.2Q305.6 -65.8 304.6 -64.4Q303.7 -63 303.7 -60V-43.9H310.5Q319.9 -43.9 325.8 -41.2Q331.8 -38.5 334.6 -33.6Q337.4 -28.7 337.4 -22.1Q337.4 -15.7 334.5 -10.7Q331.6 -5.7 325.6 -2.8Q319.6 0 310.5 0ZM303.7 -6.1H308.7Q314.5 -6.1 317.8 -7.9Q321 -9.6 322.4 -13.2Q323.8 -16.8 323.8 -22.1Q323.8 -27.4 322.4 -30.9Q321 -34.4 317.8 -36.1Q314.5 -37.9 308.7 -37.9H303.7ZM338.2 0V-4.7H340Q342.1 -4.7 343.7 -5.3Q345.4 -5.8 346.4 -7.2Q347.3 -8.7 347.3 -11.4V-60Q347.3 -62.8 346.4 -64.2Q345.4 -65.6 343.7 -66.2Q342.1 -66.7 340 -66.7H338.2V-71.4H369.3V-66.7H367.5Q365.5 -66.7 363.8 -66.2Q362.1 -65.6 361.2 -64.2Q360.2 -62.8 360.2 -60V-11.4Q360.2 -8.7 361.2 -7.2Q362.1 -5.8 363.8 -5.3Q365.5 -4.7 367.5 -4.7H369.3V0ZM419.1 0V-4.7H421.7Q423.9 -4.7 425.7 -5.2Q427.4 -5.7 428.5 -7.1Q429.6 -8.6 429.6 -11.4V-27.9L411.1 -61.4Q410 -63.3 409.1 -64.4Q408.2 -65.6 407 -66.1Q405.8 -66.7 404 -66.7H402.7V-71.4H433.1V-66.7H430.3Q427.4 -66.7 426.3 -65.6Q425.1 -64.5 425.1 -62.8Q425.1 -61.5 425.7 -60.1Q426.2 -58.7 426.8 -57.4L434.2 -43.7Q435.8 -40.7 436.9 -38Q438.1 -35.3 438.9 -33Q439.8 -35.3 441.4 -38.4Q443 -41.4 444.6 -44.6L450.8 -56Q451.8 -58 452.1 -59.5Q452.5 -61 452.5 -62Q452.5 -64.4 450.9 -65.5Q449.3 -66.7 446.2 -66.7H443.6V-71.4H468.9V-66.7H467.7Q466.1 -66.7 464.9 -66Q463.7 -65.3 462.4 -63.6Q461.1 -61.9 459.4 -58.9L442.5 -27.8V-11.7Q442.5 -8.7 443.5 -7.2Q444.5 -5.7 446.2 -5.2Q448 -4.7 450 -4.7H453V0ZM474.3 0V-4.7H476.1Q478.1 -4.7 479.8 -5.3Q481.4 -5.8 482.4 -7.2Q483.4 -8.7 483.4 -11.4V-60.3Q483.4 -63 482.4 -64.3Q481.3 -65.7 479.7 -66.2Q478.1 -66.7 476.1 -66.7H474.3V-71.4H505V-66.7H503.2Q501.3 -66.7 499.7 -66.2Q498.1 -65.6 497.1 -64.2Q496.2 -62.8 496.2 -60V-23L526.6 -57V-60Q526.6 -62.8 525.7 -64.2Q524.8 -65.6 523.2 -66.2Q521.7 -66.7 519.7 -66.7H517.9V-71.4H548.6V-66.7H546.8Q544.8 -66.7 543.1 -66.2Q541.4 -65.6 540.5 -64.2Q539.5 -62.8 539.5 -60V-11Q539.5 -8.4 540.5 -7.1Q541.5 -5.7 543.2 -5.2Q544.8 -4.7 546.8 -4.7H548.6V0H517.9V-4.7H519.7Q521.7 -4.7 523.2 -5.3Q524.8 -5.8 525.7 -7.2Q526.6 -8.7 526.6 -11.4V-48.7L496.2 -14.7V-11.4Q496.2 -8.7 497.1 -7.2Q498.1 -5.8 499.7 -5.3Q501.3 -4.7 503.2 -4.7H505V0ZM511.5 -77.4Q502.8 -77.4 497.8 -79.8Q492.8 -82.2 492.8 -86.5Q492.8 -89.3 495.4 -90.8Q497.9 -92.3 502.8 -92.3Q502.8 -87.6 504.7 -85.1Q506.6 -82.7 511.5 -82.7Q516.4 -82.7 518.3 -85.1Q520.1 -87.6 520.1 -92.3Q530.1 -92.3 530.1 -86.5Q530.1 -82.2 525.1 -79.8Q520.2 -77.4 511.5 -77.4Z"/></svg>';

/** Карточка объекта. lazy: рисунок дорисует браузер, когда карточка появится на экране. */
export function card(o, c, { lazy = true, h = 'h3' } = {}) {
  const t = T[c.lang], p = plate(o, c.lang), hot = (o.t || []).includes('final');
  const pl = p.t ? `<b class="t">${p.t}</b>` : `${p.s ? `<i>${p.s}</i>` : ''}<b>${p.b}</b>`;
  const tags = [o.pay === 'only' ? t.onlycash : o.pay === 'ip' ? t.pay_ip : t.cash]; if ((o.t || []).includes('swap')) tags.push(t.pay_swap);
  return `<article class="card" data-id="${o.id}"><a class="ca" href="${c.l}o/${o.id}/"><div class="cv"${lazy ? ` data-cv="${o.id}"` : ''}>${lazy ? '' : cover(o)}<div class="pl">${pl}${o.cx ? `<span>${esc(cxName(o, c.lang))}</span>` : ''}</div>${o.old || hot ? `<span class="hot">${o.old ? t.pay_drop : t.qfin}</span>` : ''}</div>`
    + `<div class="ct"><p class="pr"><b>${money(o.price)}</b>${o.old ? `<s>${mlnShort(o.old)}</s>` : ''}</p><${h} class="nm">${kindName(o, c.lang)}</${h}><p class="sp">${spec(o, c.lang)}</p><p class="ad">${nbh(addr(o, c.lang))}</p><p class="tg">${tags.map((x) => `<span>${x}</span>`).join('')}${o.area && o.kind !== 'house' && o.use !== 'hangar' ? `<em>${num(o.price / o.area / 1000)}\u00a0${c.lang === 'kk' ? 'мың' : 'тыс.'}\u00a0₸/м²</em>` : ''}</p></div></a>`
    + `<button class="vb" type="button" data-video="${o.v}">${ic('play')}${t.video}</button><button class="hb" type="button" data-fav="${o.id}" aria-pressed="false" aria-label="${t.favadd}">${ic('heart')}</button></article>`;
}

const logo = (c) => `<a class="logo" href="${c.l || './'}" aria-label="Құтты үй, ${T[c.lang].home}">${MARK}<span>${WORD}<i>АҚТАУ</i></span></a>`;
export const langSw = (c, cls = '') => { const t = T[c.lang]; return `<div class="lng ${cls}" role="group" aria-label="${t.langs}"><a ${c.lang === 'kk' ? 'aria-current="true"' : `href="${c.alt}" hreflang="kk" lang="kk" data-lang="kk"`}><span>Қаз</span></a><a ${c.lang === 'ru' ? 'aria-current="true"' : `href="${c.alt}" hreflang="ru" lang="ru" data-lang="ru"`}><span>Рус</span></a></div>`; };

const NAV = [['katalog/', 'cat'], ['katalog/?v=map', 'map'], ['ipoteka/', 'mort'], ['satu/', 'sell'], ['agenttik/', 'about'], ['baylanys/', 'cont']];
const cur = (c, p) => (c.path === p ? ' aria-current="page"' : '');

export function header(c) {
  const t = T[c.lang];
  return `<header class="hdr${c.path === '' ? ' over' : ''}" id="hdr"><div class="wrap">${logo(c)}<nav class="nav" aria-label="${t.menu}">${NAV.map(([p, k]) => `<a href="${c.l}${p}"${cur(c, p)}>${t[k]}</a>`).join('')}</nav>`
    + `<div class="ha">${langSw(c)}<a class="ib hf" href="${c.l}tandauly/" aria-label="${t.fav}">${ic('heart')}<span class="n" data-favn hidden></span></a><button class="ib" type="button" data-open="set" aria-label="${t.set}">${ic('gear')}</button><a class="btn wa hw" href="${wa(ORG.phone, t.w_gen)}" target="_blank" rel="noopener">${ic('wa')}WhatsApp</a></div></div></header>`;
}

export function footer(c, n) {
  const t = T[c.lang];
  return `<footer class="ftr"><div class="wrap"><div class="f1"><div class="fb">${logo(c)}<p class="bl">${t.bless}</p></div><nav>${NAV.map(([p, k]) => `<a href="${c.l}${p}">${t[k]}</a>`).join('')}<a href="${c.l}tandauly/">${t.fav}</a></nav>`
    + `<div class="fc"><a href="tel:+7${ORG.phone}">${tel(ORG.phone)}</a><a href="tel:+7${ORG.phone2}">${tel(ORG.phone2)}</a><a href="https://www.instagram.com/${ORG.insta}/" target="_blank" rel="noopener">@${ORG.insta}</a><span>${nbh(t.addr)}</span><span>${t.hours}</span></div></div>`
    + `<div class="f2"><p>${t.foot_offer} ${t.mapsrc}.</p><div>${langSw(c)}<button type="button" class="lk" data-open="set">${t.set}</button></div><p class="dv">${t.similar} <a href="${wa(ORG.dev, t.w_dev)}" target="_blank" rel="noopener">8 747 612 84 11</a></p></div></div></footer>`;
}

export function chrome(c) { // нижнее меню телефона, окна
  const t = T[c.lang];
  const tab = (p, i, k, x = '') => `<a href="${c.l}${p}"${cur(c, p)} data-tab="${p}">${ic(i)}${x}<span>${t[k]}</span></a>`;
  return (c.obj ? '' : `<nav class="tab" aria-label="${t.menu}">${tab('', 'home', 'home')}${tab('katalog/', 'list', 'cat')}${tab('katalog/?v=map', 'map', 'map')}${tab('tandauly/', 'heart', 'fav', '<i class="n" data-favn hidden></i>')}<button type="button" data-open="menu">${ic('menu')}<span>${t.menu}</span></button></nav>`)
    + `<dialog class="dlg sheet" id="menu" aria-label="${t.menu}"><div class="dh"><b>${t.menu}</b><button class="ib" type="button" data-close aria-label="${t.close}">${ic('x')}</button></div><nav class="mn">${NAV.map(([p, k]) => `<a href="${c.l}${p}"${cur(c, p)}>${t[k]}${ic('right')}</a>`).join('')}</nav><div class="mc"><a class="btn wa" href="${wa(ORG.phone, t.w_gen)}" target="_blank" rel="noopener">${ic('wa')}WhatsApp</a><a class="btn ln" href="tel:+7${ORG.phone}">${ic('phone')}${t.call}</a></div><div class="ml">${langSw(c, 'big')}<button class="btn ln" type="button" data-open="set">${ic('gear')}${t.set}</button></div></dialog>`
    + `<dialog class="dlg sheet" id="set" aria-label="${t.set}"><div class="dh"><b>${t.set}</b><button class="ib" type="button" data-close aria-label="${t.close}">${ic('x')}</button></div>`
    + `<div class="sr"><span>${t.langs}</span><div class="seg"><a ${c.lang === 'kk' ? 'aria-current="true"' : `href="${c.alt}" data-lang="kk"`}>Қазақша</a><a ${c.lang === 'ru' ? 'aria-current="true"' : `href="${c.alt}" data-lang="ru"`}>Русский</a></div></div>`
    + `<div class="sr"><span>${t.th}</span><div class="seg" data-set="theme"><button type="button" data-v="light">${t.th_l}</button><button type="button" data-v="dark">${t.th_d}</button><button type="button" data-v="auto">${t.th_a}</button></div></div>`
    + `<div class="sr"><span>${t.tx}</span><div class="seg" data-set="text"><button type="button" data-v="n">${t.tx_n}</button><button type="button" data-v="b">${t.tx_b}</button></div></div>`
    + `<a class="dev" href="${wa(ORG.dev, t.w_dev)}" target="_blank" rel="noopener"><span><b>${t.similar}</b><i>8 747 612 84 11</i></span>${ic('arr')}</a></dialog>`
    + `<dialog class="dlg vid" id="vid" aria-label="${t.vidh}"><button class="ib" type="button" data-close aria-label="${t.close}">${ic('x')}</button><div class="vf"></div><a class="vi" target="_blank" rel="noopener">${ic('ig')}${t.vidig}</a></dialog><div class="toast" id="toast" role="status"></div>`;
}

const rel = (from) => '../'.repeat(from.split('/').filter(Boolean).length);
export const ctx = (lang, path) => {
  const pre = lang === 'ru' ? 'ru/' : '', r = rel(pre + path);
  return { lang, path, r, l: r + pre, alt: (lang === 'ru' ? r : r + 'ru/') + path || './', obj: path.startsWith('o/') };
};

export function shell(c, { title, desc, body, og = c.lang === 'ru' ? 'og-ru.jpg' : 'og.jpg', ld = '', cls = '', n, ver }) {
  const t = T[c.lang], pre = c.lang === 'ru' ? 'ru/' : '';
  return `<!doctype html>
<html lang="${c.lang}" data-r="${c.r}" data-l="${c.l}" data-p="${c.path}" translate="no">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="noindex, nofollow">
<meta name="google" content="notranslate">
<meta name="theme-color" content="#0D2C38">
<link rel="canonical" href="${BASE}${pre}${c.path}">
<link rel="alternate" hreflang="kk" href="${BASE}${c.path}">
<link rel="alternate" hreflang="ru" href="${BASE}ru/${c.path}">
<link rel="alternate" hreflang="x-default" href="${BASE}${c.path}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Құтты үй"><meta property="og:locale" content="${t.loc}">
<meta property="og:url" content="${BASE}${pre}${c.path}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${BASE}og/${og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<link rel="icon" href="${c.r}favicon.svg" type="image/svg+xml"><link rel="icon" href="${c.r}icon-192.png" sizes="192x192"><link rel="apple-touch-icon" href="${c.r}apple-touch-icon.png"><link rel="manifest" href="${c.r}site.webmanifest">
<link rel="preload" href="${c.r}a/rubik-cy.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="${c.r}a/rubik-kk.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${c.r}a/style.css?v=${ver}">
<script>(function(d,s){var h=d.documentElement,g=function(k){try{return s.getItem(k)}catch(e){}};var th=g('ku_theme')||'light';if(th=='auto')th=matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light';h.dataset.theme=th;if(g('ku_text')=='b')h.dataset.text='b';h.classList.add('js');var w=g('ku_lang');if(w&&w!='${c.lang}'&&d.referrer.indexOf(location.host)<0&&!/[?&]l=/.test(location.search))location.replace('${c.alt}'+location.search+location.hash)})(document,window.localStorage||{getItem:function(){}})</script>
${ld ? `<script type="application/ld+json">${JSON.stringify(ld)}</script>` : ''}
</head>
<body class="${cls}">
<a class="skip" href="#main">${t.skip}</a>${DEFS}
${header(c)}
<main id="main">${body}</main>
${footer(c, n)}
${chrome(c)}
<script type="module" src="${c.r}a/app.js?v=${ver}"></script>
</body>
</html>
`;
}
