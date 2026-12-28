import { T, money, mln, mlnShort, m2, num, tel, date, kindName, spec, addr, cxName, plate, payS, floorS, mkrName, mkrShort, plru, objLine, nbh } from './i18n.mjs';
import { ORG, CASES, BASE } from './org.mjs';
import { building, lighthouse, cover, skyTop } from './draw.mjs';
import { card, ic, wa, esc } from './ui.mjs';
import { districts, has, sorts, similar } from './filter.mjs';

const HERO = [156, 154, 146, 142, 0, 134, 101, 138, 148, 153, 145, 144, 118, 150, 131, 155];

function bld(o, c) {
  const t = T[c.lang], b = o ? building(o, { pre: 's' }) : lighthouse(), [l, r] = b.ext, w = Math.round(r - l), h = b.H + b.top;
  const svg = `<svg viewBox="${l} ${-b.top} ${w} ${h}" style="width:calc(${w}*var(--u));height:calc(${h}*var(--u))" aria-hidden="true">${b.svg}</svg>`;
  if (!o) return `<div class="bld lt" title="${t.beacon}"><i class="beam" style="--x:${b.lamp.x - l};--y:${b.lamp.y + b.top}"></i>${svg}<span class="no">4-9</span></div>`;
  const p = plate(o, c.lang), x = (b.lit.x + b.lit.x2) / 2 - l, y = b.lit.y + b.top;
  return `<a class="bld" href="${c.l}o/${o.id}/" style="--x:${Math.round(x)};--y:${Math.round(y)}" aria-label="${esc(objLine(o, c.lang))}">${svg}<span class="tag"><b>${mlnShort(o.price)}</b><i>${o.kind === 'flat' ? `${o.rl || o.rooms} ${c.lang === 'kk' ? 'бөлме' : 'комн.'}` : t.house}${o.area ? ', ' + m2(o.area) : ''}</i></span><span class="no">${p.t || (p.s ? p.s + ', ' : '') + p.b}</span></a>`;
}

// задний план: море, закат, корабль, силуэты города
const BACK = (() => {
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; let far = '', x = -20;
  while (x < 1640) { const w = 26 + r() * 58, h = 24 + r() * (x > 700 ? 120 : 62); far += `M${Math.round(x)} 640v${-Math.round(h)}h${Math.round(w)}V640z`; x += w + 6 + r() * 34; }
  const wave = Array.from({ length: 46 }, () => { const X = Math.round(r() * 1600), Y = 548 + r() * 86, W = 14 + r() * 60; return `M${X} ${Math.round(Y)}h${Math.round(W)}`; }).join('');
  const sun = Array.from({ length: 22 }, (_, i) => { const Y = 548 + i * 4.1, W = 150 - i * 2 + r() * 46; return `M${Math.round(486 - W / 2 + r() * 26)} ${Math.round(Y)}h${Math.round(W)}`; }).join('');
  const st = Array.from({ length: 90 }, () => `M${Math.round(r() * 1600)} ${Math.round(r() * 330)}h.01`).join('');
  return `<svg class="bk" viewBox="0 0 1600 720" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="hk" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#081C26"/><stop offset=".42" stop-color="#12404F"/><stop offset=".64" stop-color="#4A6A6C"/><stop offset=".755" stop-color="#F29A58"/></linearGradient><radialGradient id="hs"><stop stop-color="#FFE0A3" stop-opacity=".95"/><stop offset=".12" stop-color="#FFBE70" stop-opacity=".62"/><stop offset=".34" stop-color="#FF9E50" stop-opacity=".26"/><stop offset=".62" stop-color="#FF8A3D" stop-opacity=".08"/><stop offset="1" stop-color="#FF8A3D" stop-opacity="0"/></radialGradient><linearGradient id="hw" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#C98A5E"/><stop offset=".12" stop-color="#3F6066"/><stop offset="1" stop-color="#0F313D"/></linearGradient></defs>`
    + `<path d="M0 0h1600v720H0z" fill="url(#hk)"/><path d="${st}" stroke="#fff" stroke-opacity=".55" stroke-width="1.7" stroke-linecap="round"/><circle cx="486" cy="540" r="420" fill="url(#hs)"/><circle cx="486" cy="528" r="30" fill="#FFE9BE"/>`
    + `<path d="M0 544h1600v176H0z" fill="url(#hw)"/><path d="${wave}" stroke="#BFD8DA" stroke-opacity=".16" stroke-width="1.4" stroke-linecap="round"/><path d="${sun}" stroke="#FFC98A" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/>`
    + `<g class="ship" fill="#10242C"><path d="M0 552l9 10h84l12-14H88v-12H74v12H22v-6H12v10z"/><path d="M78 536v-10m-50 22v-20" stroke="#10242C" stroke-width="2"/><circle cx="80" cy="541" r="1.6" fill="#FFD48A"/><circle cx="85" cy="541" r="1.6" fill="#FFD48A"/></g>`
    + `<path class="far" d="${far}" fill="#0F2E3A" fill-opacity=".78"/><path d="M0 640h1600v80H0z" fill="#0A1D25"/><path d="M0 640h1600" stroke="#F3A162" stroke-opacity=".35"/></svg>`;
})();

const opt = (v, s, on) => `<option value="${v}"${on ? ' selected' : ''}>${s}</option>`;
const sec = (cls, h, p, body, more = '') => `<section class="sec ${cls}"><div class="wrap"><div class="sh"><div><h2>${h}</h2>${p ? `<p>${p}</p>` : ''}</div>${more}</div>${body}</div></section>`;

export function home(c, { ITEMS, SOLD, n }) {
  const t = T[c.lang], by = (i) => ITEMS.find((o) => o.id === i), ds = districts(ITEMS), fresh = [...ITEMS].sort(sorts.new).slice(0, 8);
  const cnt = (f) => ITEMS.filter(f).length;
  const picks = [['to=10', t.q10, cnt((o) => o.price <= 1e7)], ['p=ip', t.qip, n.ip], ['x=drop', t.qdrop, cnt((o) => o.old)], ['k=flat&r=2', t.q2, cnt((o) => o.kind === 'flat' && o.rooms === 2)], ['k=flat&r=3', t.q3, cnt((o) => o.kind === 'flat' && o.rooms === 3)], ['k=flat&a=100', t.qbig, cnt((o) => o.kind === 'flat' && o.area >= 100)], ['k=house', t.qhouse, cnt((o) => o.kind === 'house')], ['k=commercial', t.qcomm, cnt((o) => o.kind === 'commercial')]];
  return `<section class="hero"><div class="sky">${BACK}</div><div class="wrap ht"><h1>${t.h1}</h1><p>${t.h1p}</p></div>
<div class="street" id="street" tabindex="0" role="region" aria-label="${t.street}"><div class="row">${HERO.map((i) => bld(i ? by(i) : null, c)).join('')}</div></div>
<button class="ib sl" type="button" data-str="-1" aria-label="${t.back}">${ic('left')}</button><button class="ib sr2" type="button" data-str="1" aria-label="${t.more}">${ic('right')}</button></section>
<div class="wrap"><form class="find" id="find" action="${c.l}katalog/"><div class="fg"><div class="seg k" role="radiogroup" aria-label="${t.cat}">${[['flat', t.flat], ['house', t.house], ['commercial', t.comm]].map(([v, s], i) => `<label><input type="radio" name="k" value="${v}"${i ? '' : ' checked'}><span>${s}</span></label>`).join('')}</div></div>
<div class="fg fr" role="group" aria-label="${t.rooms}"><span>${t.rooms}</span><div class="chk">${[1, 2, 3, 4].map((i) => `<label><input type="checkbox" name="r" value="${i}"><span>${i === 4 ? '4+' : i}</span></label>`).join('')}</div></div>
<label class="fg"><span>${t.dist}</span><select name="m">${opt('', t.all, 1)}${ds.map((d) => opt(d.m, d.m === '-' ? t.mapout : mkrName(d.m, c.lang))).join('')}</select></label>
<label class="fg"><span>${t.pricel}</span><select name="to">${opt('', t.any, 1)}${[10, 15, 20, 30, 40, 50, 100].map((v) => opt(v, t.upto(v))).join('')}</select></label>
<button class="btn or" type="submit">${ic('search')}<span data-n>${t.show(n.flat)}</span></button></form>
<div class="picks">${picks.map(([q, s, k]) => `<a href="${c.l}katalog/?${q.replace('&', '&amp;')}">${s}<b>${k}</b></a>`).join('')}</div></div>
${sec('new', t.newh, '', `<div class="cards rowm">${fresh.map((o) => card(o, c)).join('')}</div>`, `<a class="go" href="${c.l}katalog/">${t.seeall}${ic('arr')}</a>`)}
<section class="sec night" id="map"><div class="wrap mapw"><div class="ml1"><h2>${t.maph}</h2><p>${t.mapp}</p><div class="dst" id="dst">${ds.map((d) => `<a href="${c.l}katalog/?m=${encodeURIComponent(d.m)}" data-m="${d.m}"><b>${d.m === '-' ? t.mapout : mkrShort(d.m, c.lang)}</b><i>${d.n}</i></a>`).join('')}</div><div class="pick" id="pick" aria-live="polite"></div></div>${mapBox('hmap', t)}</div></section>
<section class="sec soldw"><div class="wrap"><div class="sh"><h2>${t.soldh}</h2><dl class="two"><div><dt>${n.sold}</dt><dd>${t.soldn}</dd></div><div><dt>${n.sold + n.aug}</dt><dd>${t.soldt}</dd></div></dl></div></div><div class="tape" tabindex="0" role="region" aria-label="${t.sold}"><div class="tr">${SOLD.map((s) => soldCard(s, c)).join('')}</div></div></section>
${sellBlock(c, ITEMS)}
${sec('mort', t.mh, t.mp, mortBox(c), '')}
${casesBlock(c)}
<section class="sec faqs"><div class="wrap fq"><h2>${t.faqh}</h2><div>${faq(c, n)}</div></div></section>
${contactBlock(c)}`;
}

export const mapBox = (id, t) => `<div class="mapb" id="${id}"><canvas tabindex="0" aria-label="${t.maph}"></canvas><p class="mw">${t.mapwait}</p><div class="mz"><button type="button" class="ib" data-z="1" aria-label="${t.mapin}">${ic('plus')}</button><button type="button" class="ib" data-z="-1" aria-label="${t.mapoutz}">${ic('minus')}</button></div><button type="button" class="ma" data-all hidden>${t.mapall}</button><small>${t.mapsrc}</small></div>`;

const soldCard = (s, c) => { const t = T[c.lang]; return `<div class="sd"><b>${s.m ? mkrShort(s.m, c.lang) : s.pl[c.lang]}</b><i>${s.m ? (c.lang === 'kk' ? 'ш/а' : 'мкр') : ''}</i><span class="stamp">${t.sold}</span><p>${s.cx ? cxName(s, c.lang) + '<br>' : ''}${s.r} ${c.lang === 'kk' ? 'бөлме' : plru(s.r, 'комната', 'комнаты', 'комнат')}, ${m2(s.a)}</p></div>`; };

export const faq = (c, n) => T[c.lang].faq(n).map(([q, a]) => `<details><summary>${q}${ic('plus')}</summary><p>${a}</p></details>`).join('');

export function sellBlock(c, ITEMS, h = 'h2') {
  const t = T[c.lang], all = [...new Set(['4', '5', '8', '9', '11', '13', '15', '24', '26', '34', '35', ...ITEMS.map((o) => o.mkr).filter(Boolean)])].sort((a, b) => (a[0] === 'Ш') - (b[0] === 'Ш') || parseInt(a.replace('Ш', '')) - parseInt(b.replace('Ш', '')) || a.localeCompare(b));
  const st = [t.s1, t.s2, t.s3, t.s4];
  return `<section class="sec sell" id="sell"><div class="wrap sg"><div class="sf"><${h}>${t.sellh}</${h}><p>${t.sellp}</p><form id="sform"><div class="seg k">${[['flat', t.flat], ['house', t.house], ['commercial', t.comm]].map(([v, s], i) => `<label><input type="radio" name="k" value="${v}"${i ? '' : ' checked'}><span>${s}</span></label>`).join('')}</div>
<div class="g2"><label class="fg"><span>${t.dist}</span><input name="m" list="mk" inputmode="text" maxlength="24" placeholder="17"><datalist id="mk">${all.map((m) => `<option value="${m.replace('Ш', c.lang === 'kk' ? 'Шығыс-' : 'Шыгыс-')}">`).join('')}</datalist></label><label class="fg"><span>${t.f_house}</span><input name="h" maxlength="10" placeholder="94"></label></div>
<div class="g3"><label class="fg"><span>${t.rooms}</span><select name="r">${[1, 2, 3, 4, 5].map((i) => opt(i, i === 5 ? '5+' : i, i === 3)).join('')}</select></label><label class="fg nf"><span>${t.f_floor}</span><input name="f" type="number" min="1" max="20" value="4" inputmode="numeric"></label><label class="fg nf"><span>${t.f_floors}</span><input name="fs" type="number" min="1" max="20" value="9" inputmode="numeric"></label></div>
<div class="g2"><label class="fg"><span>${t.f_area}</span><input name="a" inputmode="decimal" maxlength="7" placeholder="75"></label><label class="fg"><span>${t.f_price}</span><input name="p" inputmode="decimal" maxlength="7" placeholder="25"></label></div>
<p class="est" id="est" aria-live="polite">${t.est0}</p><button class="btn wa big" type="submit">${ic('wa')}${t.f_send}</button><p class="fn">${t.f_note}</p></form></div>
<div class="sv" id="sview" aria-hidden="true"></div></div><div class="wrap"><ol class="steps">${st.map(([a, b]) => `<li><b>${a}</b><p>${b}</p></li>`).join('')}</ol></div></section>`;
}

export function mortBox(c, full = false) {
  const t = T[c.lang];
  const sl = (k, s, min, max, step, v) => `<label class="rg"><span>${s}<output data-o="${k}"></output></span><input type="range" name="${k}" min="${min}" max="${max}" step="${step}" value="${v}"></label>`;
  return `<div class="mb" id="mort" data-full="${full ? 1 : ''}"><form class="mf">${sl('pay', t.m_pay, 50, 1500, 10, 300)}${sl('dp', t.m_dp, 10, 80, 5, 30)}${sl('yr', t.m_yr, 1, 25, 1, 15)}${sl('rt', t.m_rt, 3, 25, .5, 18)}<p class="fn">${t.m_note}</p></form><div class="mr"><div class="mt"><p><span>${t.m_max}</span><b data-max></b></p><p class="sm"><span>${t.m_dp}</span><i data-dp></i></p><p class="sm"><span>${t.m_loan}</span><i data-loan></i></p></div><h3 data-fit aria-live="polite"></h3><div class="mc2" data-list></div><a class="go" data-go href="${c.l}katalog/?p=ip">${t.seeall}${ic('arr')}</a></div></div>`;
}

export function casesBlock(c) {
  const t = T[c.lang];
  return sec('cases', t.caseh, '', `<div class="cs">${CASES.map((k) => { const u = t['u_' + k.u], w = c.lang === 'ru' ? plru(k.n, ...u.split('|')) : u; return `<article><p class="big"><b>${k.n}</b> ${w}</p><h3>${k[c.lang][0]}</h3><p>${k[c.lang][1]}</p><button type="button" class="lk" data-video="${k.v}">${ic('play')}${t.casev}</button><time datetime="${k.d}">${date(k.d, c.lang)}</time></article>`; }).join('')}</div>`);
}

const routes = (t) => { const [la, lo] = ORG.ll; return ['https://2gis.kz/aktau/directions/points/%7C51.157965%2C43.690729%3B70030076507072140', `https://www.google.com/maps/dir/?api=1&amp;destination=${la},${lo}`, `https://yandex.kz/maps/?rtext=~${la},${lo}&amp;rtt=auto`].map((u, i) => `<a class="btn ln" href="${u}" target="_blank" rel="noopener">${t.route[i]}</a>`).join(''); };

export function contactBlock(c, h = 'h2') {
  const t = T[c.lang];
  return `<section class="sec cont" id="cont"><div class="wrap cg"><div><${h}>${t.conth}</${h}><p class="ad1">${nbh(t.addr)}</p><p class="ad2">${t.addr2}. ${nbh(t.stop)}.</p><p class="rt"><span>${t.l_route}</span>${routes(t)}</p>
<dl><div><dt>${t.l_hours}</dt><dd>${t.hours}</dd></div><div><dt>${t.l_phone}</dt><dd><a href="tel:+7${ORG.phone}">${tel(ORG.phone)}</a><a href="tel:+7${ORG.phone2}">${tel(ORG.phone2)}</a></dd></div><div><dt>Instagram</dt><dd><a href="https://www.instagram.com/${ORG.insta}/" target="_blank" rel="noopener">@${ORG.insta}</a></dd></div></dl>
<p class="cb"><a class="btn wa" href="${wa(ORG.phone, t.w_visit)}" target="_blank" rel="noopener">${ic('wa')}${t.write}</a><a class="btn ln" href="tel:+7${ORG.phone}">${ic('phone')}${t.call}</a></p></div>
${mapBox('omap', t)}</div></section>`;
}

// ---------- каталог ----------
export function catalog(c, { ITEMS, n }) {
  const t = T[c.lang], ds = districts(ITEMS), L = [...ITEMS].sort(sorts.new);
  const cb = (nm, v, s) => `<label><input type="checkbox" name="${nm}" value="${v}"><span>${s}</span></label>`;
  return `<div class="wrap cat"><div class="ch"><h1>${t.cath}</h1><div class="ct2"><label class="sq">${ic('search')}<input type="search" id="q" placeholder="${t.qph}" aria-label="${t.q}" autocomplete="off"></label><button type="button" class="btn ln fbtn" id="fopen">${ic('filt')}${t.filt}<b hidden></b></button><div class="seg vw" id="vw"><button type="button" data-v="" aria-pressed="true">${t.list}</button><button type="button" data-v="map" aria-pressed="false">${t.onmap}</button></div></div></div>
<div class="cl"><form class="flt" id="flt"><div class="dh"><b>${t.filt}</b><button class="ib" type="button" id="fclose" aria-label="${t.close}">${ic('x')}</button></div>
<div class="seg k">${[['', t.all], ['flat', t.flat], ['house', c.lang === 'kk' ? 'Үй' : t.house], ['commercial', t.comm]].map(([v, s], i) => `<label><input type="radio" name="k" value="${v}"${i ? '' : ' checked'}><span>${s}</span></label>`).join('')}</div>
<fieldset><legend>${t.rooms}</legend><div class="chk">${[1, 2, 3, 4].map((i) => cb('r', i, i === 4 ? '4+' : i)).join('')}</div></fieldset>
<fieldset><legend>${t.pricel}</legend><div class="g2"><select name="from" aria-label="${t.pricel}: ${t.min}">${opt('', t.min, 1)}${[10, 15, 20, 30, 40, 50, 100].map((v) => opt(v, v + ' млн')).join('')}</select><select name="to" aria-label="${t.pricel}: ${t.max}">${opt('', t.max, 1)}${[10, 15, 20, 30, 40, 50, 100, 150].map((v) => opt(v, v + ' млн')).join('')}</select></div></fieldset>
<fieldset><legend>${t.dist}</legend><div class="chk mk">${ds.map((d) => `<label><input type="checkbox" name="m" value="${d.m}"><span>${d.m === '-' ? t.mapout : mkrShort(d.m, c.lang)}<i>${d.n}</i></span></label>`).join('')}</div></fieldset>
<fieldset><legend>${t.aream}</legend><select name="a">${opt('', t.any, 1)}${[40, 60, 80, 100, 150].map((v) => opt(v, v + ' м²')).join('')}</select></fieldset>
<fieldset><legend>${t.payl}</legend><div class="chk">${cb('p', 'ip', t.pay_ip)}${cb('p', 'swap', t.pay_swap)}${cb('x', 'drop', t.pay_drop)}${cb('x', 'fin', t.qfin)}</div></fieldset>
<fieldset><legend>${t.fl}</legend><div class="chk">${cb('fl', 'nf', t.fl1)}${cb('fl', 'nl', t.fll)}</div></fieldset>
<div class="fz"><button type="button" class="btn ln" id="freset">${t.reset}</button><button type="submit" class="btn or" id="fshow">${t.show(n.all)}</button></div></form>
<div class="res"><div class="rh"><p id="cnt" aria-live="polite">${t.found(n.all)}</p><label>${t.sort}<select id="sort">${opt('new', t.so_new, 1)}${opt('low', t.so_low)}${opt('high', t.so_high)}${opt('m2', t.so_m2)}</select></label></div><div class="act" id="act"></div><div id="cmapw" hidden>${mapBox('cmap', t)}</div><div class="cards" id="list">${L.map((o) => card(o, c, { h: 'h2' })).join('')}</div>
<div class="none" id="none" hidden><h2>${t.none}</h2><p>${t.nonep}</p><a class="btn wa" id="askw" href="${wa(ORG.phone, t.w_find)}" target="_blank" rel="noopener">${ic('wa')}${t.askw}</a></div></div></div></div>`;
}

// ---------- объект ----------
export function object(c, o, { ITEMS }) {
  const t = T[c.lang], p = plate(o, c.lang), u = `${BASE}${c.lang === 'ru' ? 'ru/' : ''}o/${o.id}/`, msg = t.w_obj(objLine(o, c.lang), u);
  const f = []; const add = (k, v) => v && f.push([k, v]);
  add(t.l_area, o.area ? m2(o.area) : ''); add(t.l_land, o.land ? spec({ land: o.land }, c.lang) : ''); add(t.l_rooms, o.rl || (o.kind !== 'commercial' && o.rooms)); add(t.l_cab, o.cab);
  add(t.l_floor, o.floor && o.kind !== 'house' && o.use !== 'hangar' ? (o.floors ? `${o.floor}/${o.floors}` : o.floor) : ''); add(t.l_floors, o.use === 'clinic' ? o.floors : ''); add(t.l_cx, o.cx ? o.cx[c.lang] : ''); add(t.l_year, o.year);
  add(t.l_m2, o.area && o.kind !== 'house' ? money(Math.round(o.price / o.area / 1000) * 1000) : ''); add(t.l_pay, payS(o, c.lang));
  const tags = (o.t || []).filter((k) => k !== 'swap').map((k) => t.t[k]).filter(Boolean);
  const lit = o.kind !== 'commercial' && o.rooms <= 7;
  return `<div class="wrap crumb"><a href="${c.l}katalog/">${ic('left')}${t.allobj}</a><span>${t.obj(o.id)}</span></div>
<div class="wrap"><div class="scene" style="background:${skyTop(o)}">${cover(o, { w: 1200, h: 520, pre: 'o', big: .84, x: o.kind === 'flat' ? 760 : 660, ruler: true, maxk: 3.2, part: .3 })}<div class="pl">${p.t ? `<b class="t">${p.t}</b>` : `${p.s ? `<i>${p.s}</i>` : ''}<b>${p.b}</b>`}${o.cx ? `<span>${esc(cxName(o, c.lang))}</span>` : ''}</div>${lit ? `<p class="lc">${t.litcap(o.rl || o.rooms)}</p>` : ''}<button class="vb" type="button" data-video="${o.v}">${ic('play')}${t.vidb}</button></div></div>
<div class="wrap og"><div class="om"><h1>${kindName(o, c.lang)}<small>${nbh(addr(o, c.lang))}</small></h1><p class="opr"><b>${money(o.price)}</b>${o.old ? `<s>${money(o.old)}</s><em>${t.drop(mln(o.old - o.price))}</em>` : ''}</p>
<div class="oa"><button type="button" class="btn ln" data-fav="${o.id}" aria-pressed="false">${ic('heart')}<span>${t.favadd}</span></button><button type="button" class="btn ln" data-share>${ic('share')}${t.share}</button></div>
<h2>${t.facts}</h2><dl class="fx">${f.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>${tags.length ? `<ul class="tl">${tags.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}
<section class="vh"><div><h2>${t.vidh}</h2><p>${t.vidp}</p></div><button type="button" class="btn or" data-video="${o.v}">${ic('play')}${t.vidb}</button></section>
${o.pay === 'ip' && o.price <= 2e8 ? `<section class="oc" id="calc" data-price="${o.price}"><h2>${t.calch}</h2><form><label class="rg"><span>${t.m_dp}<output data-o="dp"></output></span><input type="range" name="dp" min="10" max="80" step="5" value="30"></label><label class="rg"><span>${t.m_yr}<output data-o="yr"></output></span><input type="range" name="yr" min="1" max="25" step="1" value="15"></label><label class="rg"><span>${t.m_rt}<output data-o="rt"></output></span><input type="range" name="rt" min="3" max="25" step=".5" value="18"></label></form><p class="cr"><span>${t.calcm}</span><b data-m></b></p><p class="fn">${t.m_note}</p></section>` : ''}
${o.mkr ? `<section class="ow"><h2>${t.where}</h2>${o.ll ? '' : `<p>${t.approx}.</p>`}${mapBox('omap', t)}</section>` : ''}
<p class="pub">${t.pub(date(o.d, c.lang))}</p></div>
<aside class="os"><div class="rc"><p class="rp">${mln(o.price)}</p><p>${t.rl}</p><a class="rt2" href="tel:+7${o.ph}">${tel(o.ph)}</a><a class="btn wa big" href="${wa(o.ph, msg)}" target="_blank" rel="noopener">${ic('wa')}${t.write}</a><a class="btn ln big" href="tel:+7${o.ph}">${ic('phone')}${t.call}</a><p class="fn">${t.ask}</p></div></aside></div>
${sec('sim', t.simh, '', `<div class="cards rowm">${similar(o, ITEMS).map((x) => card(x, c)).join('')}</div>`)}
<div class="obar"><div><b>${mln(o.price)}</b><span>${kindName(o, c.lang)}</span></div><a class="btn ln" href="tel:+7${o.ph}" aria-label="${t.call}">${ic('phone')}</a><a class="btn wa" href="${wa(o.ph, msg)}" target="_blank" rel="noopener">${ic('wa')}WhatsApp</a></div>`;
}

// ---------- остальные ----------
export const mortgage = (c) => { const t = T[c.lang]; return `<section class="sec pg"><div class="wrap"><div class="sh"><div><h1>${t.mh}</h1><p>${t.mp}</p></div></div>${mortBox(c, true)}</div></section>`; };
export const sell = (c, d) => sellBlock(c, d.ITEMS, 'h1') + casesBlock(c);
export function about(c, { n }) {
  const t = T[c.lang];
  return `<section class="abt"><div class="sky">${BACK}</div><div class="wrap"><h1>${t.ah}</h1><p class="qs">${t.a_quote}</p><p>${t.ap}</p></div></section>
<section class="sec"><div class="wrap"><dl class="nm4"><div><dt>${ORG.followers}<small>${t.a_mln}</small></dt><dd>${t.a_f}</dd></div><div><dt>${ORG.posts}</dt><dd>${t.a_p}</dd></div><div><dt>${n.sold}</dt><dd>${t.a_s}</dd></div><div><dt>${n.all}</dt><dd>${t.a_o}</dd></div></dl></div></section>
<section class="sec how"><div class="wrap"><h2>${t.a_how}</h2><ol class="steps">${[t.s1, t.s2, t.s3, t.s4].map(([a, b]) => `<li><b>${a}</b><p>${b}</p></li>`).join('')}</ol><p class="fnd"><span>${t.a_found}</span><b>${t.a_dinara}</b><a href="https://www.instagram.com/${ORG.founder}/" target="_blank" rel="noopener">${ic('ig')}@${ORG.founder}</a></p></div></section>${casesBlock(c)}${contactBlock(c)}`;
}
export const contacts = (c, d) => contactBlock(c, 'h1') + `<section class="sec faqs"><div class="wrap fq"><h2>${T[c.lang].faqh}</h2><div>${faq(c, d.n)}</div></div></section>`;
export const favs = (c) => { const t = T[c.lang]; return `<section class="sec pg"><div class="wrap"><div class="sh"><h1>${t.favh}</h1><a class="btn wa" id="favsend" hidden target="_blank" rel="noopener">${ic('wa')}${t.favsend}</a></div><div class="cards" id="flist"></div><div class="none" id="fnone"><h2>${t.fav0}</h2><p>${t.fav0p}</p><a class="btn or" href="${c.l}katalog/">${t.cat}</a></div><div id="fcmp" hidden><h2>${t.cmp}</h2><div class="tw"><table></table></div></div></div></section>`; };
