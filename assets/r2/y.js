/* R2Y: второй набор первых экранов и блоков главной (cfg.x.y = 1). Подключается перед x.js, старые демо не затрагивает. */
window.R2Y = (K) => {
  'use strict';
  const { S, CFG, C, D, t, ic, esc, nf, num, L, kz, btn, rate, marks, count, fig, waHref, toast, buildQ, rng, $, $$ } = K;
  const go = (w) => waHref(C().wa || C().phone, w);
  const priceS = (o) => (o.price ? nf(o.price) + ' ₸' + (o.deal === 'rent' ? (kz() ? '/ай' : '/мес') : '') : t('price_req'));
  const ttl = (o) => (K.otitle ? K.otitle(o) : o.title || '');
  const obj = (id) => S.items.find((o) => o.id === id);
  const src = (o) => (o && o.photos && o.photos[0] ? o.photos[0].b : '');

  /* ---------- рисованные сцены ---------- */
  const rnd = (s) => () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9 | 0), ((s ^ (s >>> 13)) >>> 0) / 4294967296);
  const seed = [...CFG.slug].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7);
  const uid = (() => { let n = 0; return () => 'a' + (++n); })();
  /* город: три плана домов с окнами; land: steppe | mount | river */
  function city(o = {}) {
    const R = rnd(seed + (o.s || 0)), id = uid(), lt = o.tone === 'light', W = 1440, H = 620;
    const col = lt ? ['color-mix(in srgb,var(--pr) 13%,var(--bg))', 'color-mix(in srgb,var(--pr) 26%,var(--bg))', 'color-mix(in srgb,var(--pr) 74%,#fff)'] : ['color-mix(in srgb,var(--pr) 58%,#0b0e14)', 'color-mix(in srgb,var(--pr) 36%,#0a0d12)', 'color-mix(in srgb,var(--pr) 17%,#07090d)'];
    const layer = (n, base, hmin, hmax, wmin, wmax, c, win) => {
      let x = -30, b = '', w = '';
      while (x < W + 30) {
        const bw = wmin + R() * (wmax - wmin), h = hmin + R() * (hmax - hmin), y = base - h, k = R();
        b += `<path d="M${x | 0} ${base}V${y | 0}${k < .22 ? `l${(bw / 2) | 0} -${(bw * .28) | 0} ${(bw / 2) | 0} ${(bw * .28) | 0}` : k < .4 ? `h${(bw * .34) | 0}v-${(14 + R() * 22) | 0}h${(bw * .32) | 0}v${(14 + R() * 22) | 0}h${(bw * .34) | 0}` : `h${bw | 0}`}V${base}z"/>`;
        if (win) for (let wy = y + 18; wy < base - 16; wy += win[1]) for (let wx = x + 11; wx < x + bw - 14; wx += win[0]) { const q = R(); if (q < win[2]) w += `<rect x="${wx | 0}" y="${wy | 0}" width="${win[3]}" height="${win[4]}" opacity="${(.35 + R() * .65).toFixed(2)}"/>`; }
        x += bw + R() * 16 - 4;
      }
      return `<g fill="${c}">${b}</g>${w ? `<g fill="${lt ? '#fff' : 'var(--acc)'}">${w}</g>` : ''}`;
    };
    const mt = (y, a, c, n) => { let p = `M0 ${H}V${y}`; for (let i = 0; i <= n; i++) p += `L${((i + .5) * W / n) | 0} ${(y - a * (.45 + R() * .75)) | 0}L${((i + 1) * W / n) | 0} ${(y - a * .2 * R()) | 0}`; return `<path d="${p}V${H}z" fill="${c}"/>`; };
    const bg = o.land === 'mount' ? mt(330, 230, lt ? 'color-mix(in srgb,var(--pr) 9%,var(--bg))' : 'color-mix(in srgb,var(--pr) 74%,#0b0e14)', 6) + mt(390, 150, lt ? 'color-mix(in srgb,var(--pr) 14%,var(--bg))' : 'color-mix(in srgb,var(--pr) 60%,#0b0e14)', 8) : '';
    const sun = lt ? `<circle cx="1120" cy="170" r="92" fill="color-mix(in srgb,var(--acc) 62%,var(--bg))"/>` : `<circle cx="1130" cy="140" r="54" fill="var(--acc)" opacity=".92"/><circle cx="1130" cy="140" r="140" fill="url(#${id}g)"/>`;
    const tw = o.land === 'steppe' ? `<g fill="${col[1]}" transform="translate(890 196)"><path d="M-9 330L-5 78h10l4 252z"/><path d="M-40 60C-34 104-12 118-9 150h18C12 118 34 104 40 60l-10 6C26 90 8 108 0 108S-26 90-30 66z"/><circle cy="42" r="35" fill="var(--acc)" opacity="${lt ? .8 : .95}"/></g>` : '';
    const wt = o.land === 'river' ? `<g><rect y="540" width="${W}" height="80" fill="${lt ? 'color-mix(in srgb,var(--pr) 34%,#fff)' : 'color-mix(in srgb,var(--pr) 44%,#0a0d12)'}"/>${Array.from({ length: 26 }, () => `<rect x="${(R() * W) | 0}" y="${(550 + R() * 60) | 0}" width="${(30 + R() * 90) | 0}" height="2.5" rx="1" fill="${lt ? '#fff' : 'var(--acc)'}" opacity="${(.15 + R() * .4).toFixed(2)}"/>`).join('')}</g>` : '';
    const base = o.land === 'river' ? 545 : H;
    return `<svg class="yart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><radialGradient id="${id}g"><stop offset=".25" stop-color="var(--acc)" stop-opacity=".45"/><stop offset="1" stop-color="var(--acc)" stop-opacity="0"/></radialGradient></defs>${sun}${bg}${layer(0, base, 120, 270, 60, 120, col[0])}${tw}${layer(1, base, 90, 210, 70, 130, col[1], [22, 26, .3, 8, 11])}${layer(2, base, 40, 150, 90, 170, col[2], [27, 31, .5, 12, 15])}${wt}</svg>`;
  }
  /* изометрический квартал */
  function iso(o = {}) {
    const R = rnd(seed + 11 + (o.s || 0)), P = (x, y, z) => [(x - y) * .866, (x + y) * .5 - z], pt = (a) => a.map((q) => q.map((n) => n.toFixed(1)).join(',')).join(' ');
    let out = '';
    const top = 'color-mix(in srgb,var(--pr) 30%,#fff)', lf = 'color-mix(in srgb,var(--pr) 88%,#fff)', rt = 'color-mix(in srgb,var(--pr) 82%,#000)';
    const quad = (a, f, op) => `<polygon points="${pt(a)}" fill="${f}"${op ? ` opacity="${op}"` : ''}/>`;
    const slab = (x, y, w, d, z, h, a, b, c) => quad([P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)], a) + quad([P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)], b) + quad([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], c);
    const tower = (x, y, w, d, fl, a) => {
      const fh = 24, h = fl * fh + 10; let s = slab(x, y, w, d, 0, h, a ? 'var(--acc)' : lf, a ? 'color-mix(in srgb,var(--acc) 72%,#000)' : rt, a ? 'color-mix(in srgb,var(--acc) 55%,#fff)' : top);
      const nw = Math.round(w / 24), nd = Math.round(d / 24);
      for (let f = 0; f < fl; f++) {
        const z = f * fh + 11;
        for (let i = 0; i < nw; i++) { const x0 = x + (i + .22) * w / nw, x1 = x + (i + .78) * w / nw, on = R() < .42; s += quad([P(x0, y + d, z), P(x1, y + d, z), P(x1, y + d, z + 13), P(x0, y + d, z + 13)], on ? (a ? '#fff' : 'var(--acc)') : '#fff', on ? 1 : .34); }
        for (let i = 0; i < nd; i++) { const y0 = y + (i + .22) * d / nd, y1 = y + (i + .78) * d / nd, on = R() < .34; s += quad([P(x + w, y0, z), P(x + w, y1, z), P(x + w, y1, z + 13), P(x + w, y0, z + 13)], on ? (a ? '#fff' : 'var(--acc)') : '#fff', on ? .92 : .2); }
      }
      return s + slab(x + w * .3, y + d * .3, w * .3, d * .3, h, 10, lf, rt, '#fff');
    };
    const tree = (x, y, k = 1) => { const [a, b] = P(x, y, 0); return `<g transform="translate(${a.toFixed(1)} ${b.toFixed(1)}) scale(${k})"><ellipse rx="13" ry="6" fill="#000" opacity=".12"/><path d="M-1.6 0h3.2v-14h-3.2z" fill="#8a6a4c"/><circle cy="-23" r="13" fill="#5DAE7E"/><circle cx="4" cy="-27" r="8" fill="#7CC496"/></g>`; };
    const house = (x, y) => slab(x, y, 62, 50, 0, 34, '#fff', '#E3E6EC', '#fff') + quad([P(x - 5, y + 55, 32), P(x + 67, y + 55, 32), P(x + 67, y + 25, 66), P(x - 5, y + 25, 66)], 'var(--acc)') + quad([P(x + 62, y, 34), P(x + 62, y + 50, 34), P(x + 62, y + 25, 63)], '#EEF0F4') + quad([P(x + 24, y + 50, 0), P(x + 40, y + 50, 0), P(x + 40, y + 50, 22), P(x + 24, y + 50, 22)], 'var(--pr)');
    out += slab(-20, -20, 440, 400, -16, 16, 'color-mix(in srgb,var(--pr) 26%,#fff)', 'color-mix(in srgb,var(--pr) 42%,#fff)', '#E9F1EA');
    out += quad([P(-20, 176, 0), P(420, 176, 0), P(420, 214, 0), P(-20, 214, 0)], '#D5DAE1') + quad([P(196, -20, 0), P(230, -20, 0), P(230, 380, 0), P(196, 380, 0)], '#D5DAE1');
    for (let i = 0; i < 9; i++) out += quad([P(i * 50 - 6, 193, 0), P(i * 50 + 18, 193, 0), P(i * 50 + 18, 197, 0), P(i * 50 - 6, 197, 0)], '#fff');
    const f = [9 + (R() * 3 | 0), 6 + (R() * 3 | 0), 11 + (R() * 3 | 0), 5 + (R() * 2 | 0)];
    out += tower(18, 20, 74, 74, f[2]) + tree(120, 30) + tower(108, 60, 72, 92, f[1], 1) + tree(40, 128) + tree(66, 146, .85);
    out += tower(250, 12, 128, 66, f[0]) + tree(256, 108) + tree(288, 118, .9) + tower(318, 100, 78, 62, f[3], 0) + tree(290, 158, .8);
    out += house(16, 236) + tree(100, 250) + house(100, 300) + tree(24, 330) + tree(60, 352, .9) + tree(176, 250, .9);
    out += tower(252, 236, 72, 72, 7) + tree(346, 240) + tree(380, 262, .9) + house(334, 300) + tree(256, 342) + tree(296, 356, .85);
    return `<svg class="yiso" viewBox="-350 -330 740 760" aria-hidden="true">${out}</svg>`;
  }
  const art = (o) => (!o ? '' : o.k === 'iso' ? iso(o) : city(o));

  /* ---------- части ---------- */
  const facts = (l) => (l && l.length ? `<dl class="yfacts">${l.map(([b, s]) => `<div><dt>${esc(L(b))}</dt><dd>${esc(L(s))}</dd></div>`).join('')}</dl>` : '');
  const txt = (h, cls = '') => `<div class="yh-t ${cls}">${h.k ? `<span class="yk">${esc(L(h.k))}</span>` : ''}<h1>${t('hero_t')}</h1><p>${t('hero_p')}</p><div class="yb">${btn(h.b1, 'ya lg')}${btn(h.b2, 'yo lg')}</div>${h.norate ? '' : rate()}${facts(h.facts)}</div>`;
  const back = (h) => (h.img ? `<img class="yh-i" src="${esc(h.img)}" alt="" fetchpriority="high" style="object-position:${h.pos || '50% 50%'}">` : art(h.art));
  const tag = (o, cls = '') => `<a class="yob ${cls}" href="#/a/${o.id}"><img src="${esc(src(o))}" alt="${esc(ttl(o))}" decoding="async"><span><b>${priceS(o)}</b><small>${esc(ttl(o))}</small></span></a>`;
  /* карточка-вопрос: выбор и имя, ответ уходит в WhatsApp */
  const ask = (q) => `<form class="yask" data-yask data-m="${esc(L(q.m) || (kz() ? 'Сәлеметсіз бе!' : 'Здравствуйте!'))}" novalidate><b>${L(q.t)}</b>${q.p ? `<p>${L(q.p)}</p>` : ''}${q.q.map((g, i) => `<fieldset><legend>${L(g.t)}</legend><div class="ych">${g.o.map((x, j) => `<label><input type="radio" name="q${i}" value="${esc(L(x))}"${j ? '' : ' checked'}><span>${esc(L(x))}</span></label>`).join('')}</div></fieldset>`).join('')}
      <div class="yin"><input name="n" autocomplete="name" placeholder="${kz() ? 'Атыңыз' : 'Ваше имя'}" aria-label="${kz() ? 'Атыңыз' : 'Ваше имя'}"><button class="btn wa lg" type="submit">${ic('wa')}<span>${kz() ? 'WhatsApp-қа жазу' : 'Написать в WhatsApp'}</span></button></div></form>`;
  const phone = (h) => { const c = h.chat; return `<div class="yph"><div class="yph-h"><i>${esc(CFG.mono[0])}</i><div><b>${esc(CFG.name)}</b><small>${kz() ? 'әдетте тез жауап береді' : 'обычно отвечает быстро'}</small></div></div><div class="yph-b">${c.m.map(([w, x]) => `<p class="${w ? 'me' : ''}">${L(x)}</p>`).join('')}<div class="yok">${ic('check')}<div><small>${L(c.k)}</small><b>${L(c.b)}</b><span>${L(c.s)}</span></div></div></div><em>${kz() ? 'Хат алмасу үлгісі' : 'Пример переписки'}</em></div>`; };

  /* ---------- первые экраны ---------- */
  const H = {
    cine: (h) => `<section class="yh y-cine${h.img ? '' : ' art'}">${back(h)}<div class="wrap">${txt(h)}${h.ask ? ask(h.ask) : h.ob && obj(h.ob) ? `<a class="yoff" href="#/a/${h.ob}"><small>${L(h.obk) || (kz() ? 'Бүгінгі нысан' : 'Объект недели')}</small><b>${priceS(obj(h.ob))}</b><span>${esc(ttl(obj(h.ob)))}</span>${ic('r')}</a>` : ''}</div></section>`,
    mosaic: (h) => `<section class="yh y-mos"><div class="wrap">${txt(h)}<div class="ymos">${h.pick.map(obj).filter(Boolean).map((o, i) => tag(o, 'm' + i)).join('')}</div></div></section>`,
    phone: (h) => `<section class="yh y-pho"><div class="wrap">${txt(h)}<div class="yphw">${art(h.art || { k: 'iso' })}${phone(h)}</div></div></section>`,
    iso: (h) => `<section class="yh y-iso"><div class="wrap">${txt(h)}<div class="yisow">${iso(h.art || {})}${h.badge ? `<div class="ybd">${ic(h.badge[0])}<div><b>${L(h.badge[1])}</b><span>${L(h.badge[2])}</span></div></div>` : ''}</div></div></section>`,
    quote: (h) => `<section class="yh y-quo">${art(h.art)}<div class="wrap"><figure><blockquote>${L(h.q)}</blockquote><figcaption>${ic('star')}${L(h.qs)}</figcaption></figure><div class="yq2"><h1>${t('hero_t')}</h1><div><p>${t('hero_p')}</p><div class="yb">${btn(h.b1, 'ya lg')}${btn(h.b2, 'yo lg')}</div></div></div>${facts(h.facts)}</div></section>`,
    arch: (h) => `<section class="yh y-arc"><div class="wrap">${txt(h)}<figure class="yarc"><img src="${esc(h.img)}" alt="" style="object-position:${h.pos || '50% 50%'}" fetchpriority="high">${h.cap ? `<figcaption>${L(h.cap)}</figcaption>` : ''}</figure></div></section>`,
    pay: (h) => `<section class="yh y-pay" data-mort>${art(h.art)}<div class="wrap"><div class="yh-t"><span class="yk">${L(h.k)}</span><h1>${t('hero_t')}</h1><div class="ypay"><strong data-o="pay"></strong><span>${kz() ? 'айына' : 'в месяц'}</span></div><p>${t('hero_p')}</p><div class="yb"><a class="btn ya lg" data-o="wa" target="_blank" rel="noopener">${ic('wa')}<span>${kz() ? 'Есепті жіберу' : 'Отправить расчёт'}</span></a>${btn(h.b2, 'yo lg')}</div>${rate()}</div>
      <div class="ysl">${rng('p', t('m_price'), 5000000, 100000000, 500000, h.v || 30000000)}${rng('d', t('m_down'), 0, 80, 5, 20)}${rng('y', t('m_term'), 1, 25, 1, 20)}${rng('r', t('m_rate'), 2, 25, .5, h.r || 16.5)}<dl><dt>${t('m_loan')}</dt><dd data-o="loan"></dd><dt>${t('m_income')}</dt><dd data-o="inc"></dd></dl><p class="note">${t('m_note')}</p><span hidden><i data-o="lbl"></i><i data-o="over"></i><i data-o="tot"></i></span></div></div></section>`,
  };

  /* ---------- блоки ---------- */
  const hd = (o, more = '') => (o.t ? `<header class="yhd${o.c ? ' c' : ''}">${o.k ? `<span class="yk">${esc(L(o.k))}</span>` : ''}<h2>${L(o.t)}</h2>${o.p ? `<p>${L(o.p)}</p>` : ''}${more}</header>` : '');
  const sec = (cls, body, o = {}) => `<section class="ys ${cls}${o.tone ? ' t-' + o.tone : ''}"${o.id ? ` id="${o.id}"` : ''}>${o.art ? art(o.art) : ''}<div class="wrap">${body}</div></section>`;
  const B = {
    revs: (o) => sec('y-revs', `${hd(o)}<div class="yrv">${C().rating ? `<a class="yrs" href="${esc(C().gis)}/tab/reviews" target="_blank" rel="noopener"><b>${esc(C().rating)}</b><i>★★★★★</i><span>${nf(C().reviews_n)} ${marks(C().reviews_n)}</span><u>${t('revs_all')}</u></a>` : ''}${o.s.map(([q, d]) => `<figure><blockquote>${L(q)}</blockquote><figcaption>${ic('star')}${kz() ? '2ГИС пікірі' : 'отзыв в 2ГИС'}, ${L(d)}</figcaption></figure>`).join('')}</div>`, o),
    cases: (o) => sec('y-cases', `${hd(o)}<div class="ycs">${o.s.map((c) => `<a${c.u ? ` href="${esc(c.u)}" target="_blank" rel="noopener"` : ''}><small>${L(c.k)}</small><b>${L(c.b)}</b><span>${L(c.s)}</span>${c.m ? `<em>${L(c.m)}</em>` : ''}${c.u ? `<u>${kz() ? 'Instagram-дағы пост' : 'Пост в Instagram'}${ic('r')}</u>` : ''}</a>`).join('')}</div>`, o),
    nums: (o) => sec('y-nums', `<dl class="ynm">${o.s.map(([b, s]) => `<div><dt>${L(b)}</dt><dd>${L(s)}</dd></div>`).join('')}</dl>`, o),
    tick: (o) => { const x = o.s.map((q) => `<span>${L(q)}</span>`).join(''); return `<div class="ytk" aria-hidden="true"><div>${x}${x}${x}</div></div>`; },
    bento: (o) => sec('y-ben', `${hd(o)}<div class="ybn">${o.s.map((c) => { const u = c.wa ? go(L(c.wa)) : c.h || ''; return `<${u || c.go ? 'a' : 'div'} class="yt ${c.z || ''} t-${c.c || 'card'}${c.img ? ' im' : ''}"${u || c.go ? ` href="${esc(u || '#/')}"` : ''}${c.go ? ` data-go="${c.go}"` : ''}${c.wa ? ' target="_blank" rel="noopener"' : ''}>${c.img ? `<img src="${esc(c.img)}" alt="" loading="lazy" style="object-position:${c.pos || '50% 50%'}">` : ''}${c.art ? art(c.art) : ''}<div>${c.i ? `<i>${ic(c.i)}</i>` : ''}${c.n ? `<strong>${L(c.n)}</strong>` : ''}<b>${L(c.t)}</b>${c.p ? `<p>${L(c.p)}</p>` : ''}</div></${u || c.go ? 'a' : 'div'}>`; }).join('')}</div>`, o),
    story: (o) => sec('y-sto', `<div class="yst${o.rev ? ' rev' : ''}">${o.img ? `<figure><img src="${esc(o.img)}" alt="" loading="lazy" style="object-position:${o.pos || '50% 50%'}">${o.cap ? `<figcaption>${L(o.cap)}</figcaption>` : ''}</figure>` : `<figure class="dr">${art(o.pic || { k: 'iso' })}</figure>`}<div>${o.k ? `<span class="yk">${esc(L(o.k))}</span>` : ''}<h2>${L(o.t)}</h2><p>${L(o.p)}</p>${o.li ? `<ul>${o.li.map((x) => `<li>${ic('check')}<span>${L(x)}</span></li>`).join('')}</ul>` : ''}${o.b ? `<div class="yb">${o.b.map((b, i) => btn(b, i ? 'yo' : 'ya')).join('')}</div>` : ''}</div></div>`, o),
    path: (o) => sec('y-path', `<div class="ypt">${hd(o)}<ol>${o.s.map(([a, b]) => `<li><b>${L(a)}</b><p>${L(b)}</p></li>`).join('')}</ol></div>`, o),
    ask: (o) => sec('y-ask', `<div class="yaw">${hd(o)}${ask(o.ask)}</div>`, { tone: 'pr', ...o }),
    top: (o) => { const a = obj(o.ob); if (!a) return ''; return sec('y-top', `<a class="ytp" href="#/a/${a.id}"><img src="${esc(src(a))}" alt="" loading="lazy" style="object-position:${o.pos || '50% 50%'}"><div><small>${L(o.k)}</small><h2>${esc(ttl(a))}</h2><p>${esc(a.descr || '')}</p><b>${priceS(a)}</b><span class="btn ya">${kz() ? 'Толығырақ' : 'Смотреть'}${ic('r')}</span></div></a>`, o); },
    kinds: (o) => sec('y-kin', `${hd(o)}<div class="ykn">${o.s.map((c) => { const n = c.f ? count(c.f) : 0; const u = c.wa ? go(L(c.wa)) : '#/search' + buildQ({ deal: 'sale', ...(c.f || {}) }); return `<a href="${esc(u)}"${c.wa ? ' target="_blank" rel="noopener"' : ''}>${c.img ? `<img src="${esc(c.img)}" alt="" loading="lazy">` : ''}<div><b>${L(c.t)}</b><span>${n ? nf(n) + ' ' + (kz() ? 'нысан' : K.plural(n, ['объект', 'объекта', 'объектов'])) : L(c.p)}</span></div></a>`; }).join('')}</div>`, o),
    fin: (o) => `<section class="ys y-fin">${art(o.art || { land: 'steppe' })}<div class="wrap"><h2>${L(o.t)}</h2><p>${L(o.p)}</p><div class="yb">${btn(o.b1, 'ya lg')}${btn(o.b2, 'yo lg')}</div></div></section>`,
  };
  function after(root) {
    $$('[data-yask]', root).forEach((F) => F.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = $$('fieldset', F).map((f) => { const v = $('input:checked', f); return v ? $('legend', f).textContent + ': ' + v.value : ''; }).filter(Boolean), n = F.n.value.trim();
      window.open(go([F.dataset.m, ...q, n ? (kz() ? 'Атым: ' : 'Меня зовут ') + n : ''].filter(Boolean).join('\n')), '_blank', 'noopener');
    }));
  }
  return { H, B, after };
};
