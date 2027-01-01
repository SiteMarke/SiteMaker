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
      <div class="yin">${(q.f || []).map((f) => `<input data-f="${esc(L(f))}" placeholder="${esc(L(f))}" aria-label="${esc(L(f))}">`).join('')}<input name="n" autocomplete="name" placeholder="${kz() ? 'Атыңыз' : 'Ваше имя'}" aria-label="${kz() ? 'Атыңыз' : 'Ваше имя'}"><button class="btn wa lg" type="submit">${ic('wa')}<span>${kz() ? 'WhatsApp-қа жазу' : 'Написать в WhatsApp'}</span></button></div></form>`;
  const phone = (h) => { const c = h.chat; return `<div class="yph"><div class="yph-h"><i>${esc(CFG.mono[0])}</i><div><b>${esc(CFG.name)}</b><small>${kz() ? 'әдетте тез жауап береді' : 'обычно отвечает быстро'}</small></div></div><div class="yph-b">${c.m.map(([w, x]) => `<p class="${w ? 'me' : ''}">${L(x)}</p>`).join('')}<div class="yok">${ic('check')}<div><small>${L(c.k)}</small><b>${L(c.b)}</b><span>${L(c.s)}</span></div></div></div><em>${kz() ? 'Хат алмасу үлгісі' : 'Пример переписки'}</em></div>`; };

  const tile = (c) => { const u = c.wa ? go(L(c.wa)) : c.h || ''; const A = u || c.go ? 'a' : 'div'; return `<${A} class="yt ${c.z || ''} t-${c.c || 'card'}${c.img ? ' im' : ''}"${u || c.go ? ` href="${esc(u || '#/')}"` : ''}${c.go ? ` data-go="${c.go}"` : ''}${c.wa ? ' target="_blank" rel="noopener"' : ''}>${c.img ? `<img src="${esc(c.img)}" alt="" loading="lazy" style="object-position:${c.pos || '50% 50%'}">` : ''}${c.art ? art(c.art) : ''}<div>${c.i ? `<i>${ic(c.i)}</i>` : ''}${c.n ? `<strong>${L(c.n)}</strong>` : ''}<b>${L(c.t)}</b>${c.p ? `<p>${L(c.p)}</p>` : ''}</div></${A}>`; };
  /* карта-схема: точки по широте и долготе, пунктир между ними, река Урал и Каспий для запада */
  function route(h) {
    const [x0, x1, y1, y0] = h.box, W = 900, HH = h.vh || 620, P = ([lo, la]) => [((lo - x0) / (x1 - x0)) * W, ((y1 - la) / (y1 - y0)) * HH], R = rnd(seed + 5);
    const sm = (a) => a.map(P).map(([x, y], i, l) => (i ? (() => { const [px, py] = l[i - 1]; return `Q${px.toFixed(0)} ${py.toFixed(0)} ${((px + x) / 2).toFixed(0)} ${((py + y) / 2).toFixed(0)}`; })() : `M${x.toFixed(0)} ${y.toFixed(0)}`)).join('');
    const rings = Array.from({ length: 5 }, () => { const cx = R() * W, cy = R() * HH; return Array.from({ length: 6 }, (_, k) => `<ellipse cx="${cx | 0}" cy="${cy | 0}" rx="${50 + k * 42}" ry="${30 + k * 27}" transform="rotate(${(R() * 8 - 20) | 0} ${cx | 0} ${cy | 0})"/>`).join(''); }).join('');
    const sea = h.sea ? `<path d="${sm([[46.6, 45.2], [48.4, 46.4], [50.2, 46.9], [52, 46.9], [53.2, 46.4], [53, 45.3], [51.4, 45.3], [50.8, 44.5], [50.3, 44.3], [51, 43.7], [51.6, 43.1], [52.4, 42.4], [52.7, 41.6], [52.6, 40], [46, 40]])}V${HH + 40}H-40V${P([46, 45])[1] | 0}z" fill="var(--sea,color-mix(in srgb,var(--pr) 34%,var(--bg)))"/><path d="${sm([[51.4, 53], [51.2, 51.9], [51.4, 51.2], [51.3, 50.2], [51.9, 49.2], [51.6, 48.2], [51.9, 47.2], [51.8, 46.8], [51.8, 46.7]])}" fill="none" stroke="var(--sea,color-mix(in srgb,var(--pr) 34%,var(--bg)))" stroke-width="5" stroke-linecap="round"/>` : '';
    const ln = (h.lines || []).map(([i, j]) => { const a = P(h.pins[i].c), b = P(h.pins[j].c), mx = (a[0] + b[0]) / 2, my = Math.min(a[1], b[1]) - Math.abs(a[0] - b[0]) * .2; return `<path d="M${a[0] | 0} ${a[1] | 0}Q${mx | 0} ${my | 0} ${b[0] | 0} ${b[1] | 0}" fill="none" stroke="var(--pr-t)" stroke-width="4" stroke-dasharray="2 13" stroke-linecap="round"/>`; }).join('');
    return `<div class="yrt" style="aspect-ratio:${W}/${HH}"><svg viewBox="0 0 ${W} ${HH}" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="color-mix(in srgb,var(--pr) 16%,transparent)" stroke-width="1.5">${rings}</g>${sea}${ln}</svg>${(h.dots || []).map(([lo, la, a, b]) => { const [x, y] = P([lo, la]); return `<span class="ydt" style="left:${(x / W * 100).toFixed(1)}%;top:${(y / HH * 100).toFixed(1)}%">${kz() ? b : a}</span>`; }).join('')}${h.pins.map((p) => { const [x, y] = P(p.c); return `<a class="ypin ${p.s || ''}" style="left:${(x / W * 100).toFixed(1)}%;top:${(y / HH * 100).toFixed(1)}%" href="${esc(go(L(p.wa)))}" target="_blank" rel="noopener"><i>${ic('pin')}</i><span><b>${L(p.t)}</b><small>${L(p.p)}</small></span></a>`; }).join('')}</div>`;
  }

  /* ---------- первые экраны ---------- */
  const H = {
    cine: (h) => `<section class="yh y-cine${h.img ? '' : ' art'}">${back(h)}<div class="wrap">${txt(h)}${h.opts ? `<div class="yop">${h.opts.map((c) => `<div>${ic(c.i)}<b>${L(c.t)}</b><p>${L(c.p)}</p>${btn(c.b, 'ya')}</div>`).join('')}</div>` : h.ask ? ask(h.ask) : h.ob && obj(h.ob) ? `<a class="yoff" href="#/a/${h.ob}"><small>${L(h.obk) || (kz() ? 'Бүгінгі нысан' : 'Объект недели')}</small><b>${priceS(obj(h.ob))}</b><span>${esc(ttl(obj(h.ob)))}</span>${ic('r')}</a>` : ''}</div></section>`,
    mosaic: (h) => `<section class="yh y-mos"><div class="wrap">${txt(h)}<div class="ymos">${h.pick.map(obj).filter(Boolean).map((o, i) => tag(o, 'm' + i)).join('')}</div></div></section>`,
    phone: (h) => `<section class="yh y-pho"><div class="wrap">${txt(h)}<div class="yphw">${art(h.art || { k: 'iso' })}${phone(h)}</div></div></section>`,
    iso: (h) => `<section class="yh y-iso"><div class="wrap">${txt(h)}<div class="yisow">${iso(h.art || {})}${h.badge ? `<div class="ybd">${ic(h.badge[0])}<div><b>${L(h.badge[1])}</b><span>${L(h.badge[2])}</span></div></div>` : ''}</div></div></section>`,
    quote: (h) => `<section class="yh y-quo">${art(h.art)}<div class="wrap"><figure><blockquote>${L(h.q)}</blockquote><figcaption>${ic('star')}${L(h.qs)}</figcaption></figure><div class="yq2"><h1>${t('hero_t')}</h1><div><p>${t('hero_p')}</p><div class="yb">${btn(h.b1, 'ya lg')}${btn(h.b2, 'yo lg')}</div></div></div>${facts(h.facts)}</div></section>`,
    arch: (h) => `<section class="yh y-arc"><div class="wrap">${txt(h)}<figure class="yarc"><img src="${esc(h.img)}" alt="" style="object-position:${h.pos || '50% 50%'}" fetchpriority="high">${h.cap ? `<figcaption>${L(h.cap)}</figcaption>` : ''}</figure></div></section>`,
    /* поиск по каталогу: заголовок по центру, снизу виды объектов с количеством */
    find: (h) => `<section class="yh y-fnd${h.img ? '' : ' art'}">${back(h)}<div class="wrap">${txt(h)}<div class="yfd">${h.s.map((c) => { const n = count(c.f); return `<a href="#/search${esc(buildQ({ deal: 'sale', ...c.f }))}">${ic(c.i)}<b>${L(c.t)}</b><span>${nf(n)} ${kz() ? 'нысан' : K.plural(n, ['объект', 'объекта', 'объектов'])}</span></a>`; }).join('')}</div></div></section>`,
    /* обмен: две карточки и стрелки между ними */
    swap: (h) => `<section class="yh y-swp"><div class="wrap">${txt(h)}<div class="ysw">${h.s.map((c, i) => `<a href="#/a/${c.ob}" class="s${i}"><img src="${esc(c.img)}" alt="" style="object-position:${c.pos || '50% 50%'}"><span><small>${L(c.k)}</small><b>${L(c.t)}</b></span></a>`).join('')}<i>${ic('swap')}</i></div></div></section>`,
    /* одно огромное число */
    big: (h) => `<section class="yh y-big ${h.tone || ''}">${art(h.art || { tone: h.tone })}<div class="wrap"><div class="ybg"><strong>${L(h.n)}</strong><span>${L(h.nk)}</span></div>${txt(h)}</div></section>`,
    /* диптих: два объекта на всю ширину */
    dip: (h) => `<section class="yh y-dip"><div class="wrap">${txt(h)}</div><div class="ydp">${h.s.map((c) => `<a href="#/a/${c.ob}"><img src="${esc(c.img)}" alt="" style="object-position:${c.pos || '50% 50%'}"><span><small>${L(c.k)}</small><b>${L(c.t)}</b><em>${L(c.p)}</em></span></a>`).join('')}</div></section>`,
    /* выбор ситуации прямо на первом экране */
    pickr: (h) => `<section class="yh y-pck${h.img ? ' im' : ''}">${h.img ? back(h) : h.art ? art(h.art) : ''}<div class="wrap">${txt(h)}<div class="ypk"><b>${L(h.qt)}</b>${h.s.map((c, i) => `<a href="${esc(c.wa ? go(L(c.wa)) : '#/')}"${c.go ? ` data-go="${c.go}"` : ' target="_blank" rel="noopener"'}><i>${c.i ? ic(c.i) : i + 1}</i><span><b>${L(c.t)}</b><small>${L(c.p)}</small></span>${ic('r')}</a>`).join('')}</div></div></section>`,
    /* лестница из шагов */
    stairs: (h) => `<section class="yh y-str"><div class="wrap">${txt(h)}<ol class="yss">${h.s.map(([a, b], i) => `<li style="--n:${i}"><i>${i + 1}</i><b>${L(a)}</b><span>${L(b)}</span></li>`).join('')}</ol></div></section>`,
    /* запись: светлый экран с карточкой выбора и крупными буквами на фоне */
    book: (h) => `<section class="yh y-bok">${h.art ? art(h.art) : ''}${h.big ? `<div class="ybl" aria-hidden="true">${L(h.big)}</div>` : ''}<div class="wrap">${txt(h)}${ask(h.ask)}</div></section>`,
    /* карта с городами */
    route: (h) => `<section class="yh y-rou"><div class="wrap">${txt(h)}${route(h)}</div></section>`,
    /* первый экран из плиток */
    tiles: (h) => `<section class="yh y-til"><div class="wrap"><div class="ytl"><div class="ytx">${txt(h)}</div>${h.s.map(tile).join('')}</div></div></section>`,
    /* готовые вопросы как сообщения */
    bub: (h) => `<section class="yh y-bub"><div class="wrap">${txt(h)}<div class="ybb"><small>${L(h.qt)}</small>${h.s.map((c, i) => `<a class="b${i % 3}" href="${esc(go(L(c.wa)))}" target="_blank" rel="noopener">${L(c.t)}${ic('wa')}</a>`).join('')}</div></div></section>`,
    pay: (h) => `<section class="yh y-pay ${h.tone || ''}" data-mort>${art(h.art)}<div class="wrap"><div class="yh-t"><span class="yk">${L(h.k)}</span><h1>${t('hero_t')}</h1><div class="ypay"><strong data-o="pay"></strong><span>${kz() ? 'айына' : 'в месяц'}</span></div><p>${t('hero_p')}</p><div class="yb"><a class="btn ya lg" data-o="wa" target="_blank" rel="noopener">${ic('wa')}<span>${kz() ? 'Есепті жіберу' : 'Отправить расчёт'}</span></a>${btn(h.b2, 'yo lg')}</div>${h.norate ? '' : rate()}${facts(h.facts)}</div>
      <div class="ysl">${rng('p', t('m_price'), 5000000, 100000000, 500000, h.v || 30000000)}${rng('d', t('m_down'), 0, 80, 5, 20)}${rng('y', t('m_term'), 1, 25, 1, 20)}${rng('r', t('m_rate'), 2, 25, .5, h.r || 16.5)}<dl><dt>${t('m_loan')}</dt><dd data-o="loan"></dd><dt>${t('m_income')}</dt><dd data-o="inc"></dd></dl><p class="note">${t('m_note')}</p><span hidden><i data-o="lbl"></i><i data-o="over"></i><i data-o="tot"></i></span></div></div></section>`,
  };


  /* ---------- третья волна первых экранов: живые данные каталога и рисунки под конкретную компанию ---------- */
  const mln = (v) => (v >= 1e6 ? (v / 1e6).toFixed(1).replace(/\.0$/, '').replace('.', ',') + ' млн ₸' : nf(v) + ' ₸');
  const sale = (k) => S.items.filter((o) => o.deal !== 'rent' && o.price && (!k || o.kind === k));
  const nob = (n) => nf(n) + ' ' + (kz() ? 'нысан' : K.plural(n, ['объект', 'объекта', 'объектов']));
  const mini = (o) => `<a class="ymi" href="#/a/${o.id}">${src(o) ? `<img src="${esc(src(o))}" alt="" decoding="async">` : `<i>${o.rooms || ic('bld')}</i>`}<span><b>${mln(o.price)}</b><small>${esc(ttl(o))}${o.district ? ', ' + esc(o.district) : ''}</small></span></a>`;
  const budL = (v, k) => { const l = sale(k).filter((o) => o.price <= v * 1e6 + 1).sort((a, b) => b.price - a.price); return [l.length, l.slice(0, 3).map(mini).join('')]; };
  const land = (o) => (o.land >= 100 ? num(o.land / 100) + ' га' : num(o.land) + (kz() ? ' сотық' : ' соток'));
  const shrt = (o) => o.title || [(o.rooms ? (kz() ? o.rooms + ' бөлмелі пәтер' : o.rooms + '-комнатная') : ttl(o)), o.complex ? (kz() ? o.complex + ' ТК' : 'ЖК ' + o.complex) : o.address || o.district || ''].filter(Boolean).join(', ');
  Object.assign(H, {
    /* вертикальное фото на половину экрана */
    tall: (h) => { const o = obj(h.ob); return `<section class="yh y-tal"><div class="wrap">${txt(h)}</div><a class="ytal" href="${o ? '#/a/' + o.id : '#/search'}"><img src="${esc(h.img)}" alt="" fetchpriority="high" style="object-position:${h.pos || '50% 50%'}">${o ? `<span><small>${L(h.obk)}</small><b>${priceS(o)}</b><em>${esc(ttl(o))}</em></span>` : ''}</a></section>`; },
    /* ползунок бюджета: сразу показывает, что подходит */
    bud: (h) => {
      const l = sale(h.kind).map((o) => o.price / 1e6).sort((a, b) => a - b), lo = Math.ceil(l[0]), hi = Math.ceil(l[l.length - 1]), v = h.v || Math.round((lo + hi) / 2), [n, c] = budL(v, h.kind);
      return `<section class="yh y-bud"><div class="wrap">${txt(h)}<div class="ybu" data-bud="${h.kind || ''}"><label><span>${kz() ? 'Бюджетіңіз' : 'Ваш бюджет'}</span><b data-bv>${v} млн ₸</b></label><input type="range" min="${lo}" max="${hi}" step=".5" value="${v}" aria-label="${kz() ? 'Бюджет' : 'Бюджет'}"><div class="ybm"><span>${lo} млн</span><span>${hi} млн</span></div><p>${kz() ? 'Сай келеді:' : 'Подходит:'} <b data-bn>${nob(n)}</b></p><div class="ybc" data-bl>${c}</div></div></div></section>`;
    },
    /* цены по числу комнат, считаются по каталогу */
    rooms: (h) => {
      const g = [1, 2, 3, 4].map((r) => [String(r), r === 4 ? '4+' : r, sale('flat').filter((o) => (r === 4 ? o.rooms >= 4 : o.rooms === r)), { kind: 'flat', rooms: String(r) }]).concat([['h', ic('house'), sale('house'), { kind: 'house' }]]).filter((x) => x[2].length);
      return `<section class="yh y-rms"><div class="wrap">${txt(h)}<div class="yrm">${g.map(([k, big, l, f]) => { const p = l.find((o) => src(o)), m = Math.min(...l.map((o) => o.price)); return `<a href="#/search${esc(buildQ({ deal: 'sale', ...f }))}"><strong>${big}</strong><span><b>${kz() ? mln(m) + '-ден' : 'от ' + mln(m)}</b><small>${k === 'h' ? (kz() ? 'үйлер' : 'дома') : kz() ? 'бөлме' : K.plural(+k, ['комната', 'комнаты', 'комнат'])} · ${nob(l.length)}</small></span>${p ? `<img src="${esc(src(p))}" alt="" decoding="async">` : ''}${ic('r')}</a>`; }).join('')}</div></div></section>`;
    },
    /* масштаб участков: квадраты от большего к меньшему */
    scale: (h) => {
      const l = h.s.map((c) => ({ ...c, o: obj(c.ob) })).filter((c) => c.o).sort((a, b) => b.o.land - a.o.land);
      return `<section class="yh y-scl"><div class="wrap">${txt(h)}<div class="ysq">${l.map((c, i) => `<a href="#/a/${c.ob}" style="--s:${(30 + 70 * (l.length - 1 - i) / (l.length - 1)).toFixed(1)}%;--i:${i}"><b>${land(c.o)}</b><span>${L(c.t)}${c.o.price ? ' · ' + mln(c.o.price) : ''}</span></a>`).join('')}</div></div></section>`;
    },
    /* стена объектов с печатью «Сатылды» */
    sold: (h) => `<section class="yh y-sld"><div class="wrap">${txt(h)}<div class="ysd">${h.s.map((c) => { const o = c.ob && obj(c.ob); return o ? `<a href="#/a/${c.ob}"><strong>${o.rooms || ''}<small>${kz() ? 'бөлме' : 'комн.'}</small></strong><b>${mln(o.price)}</b><span>${L(c.t)}</span></a>` : `<div class="z"><strong>${c.n || ''}<small>${kz() ? 'бөлме' : 'комн.'}</small></strong><span>${L(c.t)}</span><em>${L(h.st)}</em></div>`; }).join('')}</div></div></section>`,
    /* план посёлка: участки как на схеме */
    plots: (h) => `<section class="yh y-plt"><div class="wrap">${txt(h)}<div class="ypl">${h.s.map((c, i) => `<a class="${c.z || ''}" href="${c.ob ? '#/a/' + c.ob : esc(go(L(c.wa)))}"${c.ob ? '' : ' target="_blank" rel="noopener"'}><i>${i + 1}</i><b>${L(c.t)}</b><span>${L(c.p)}</span></a>`).join('')}<em>${kz() ? 'Сызба шартты, нақты орны көрсетілімде' : 'Схема условная, точное место на показе'}</em></div></div></section>`,
    /* табло объектов */
    board: (h) => `<section class="yh y-brd"><div class="wrap">${txt(h)}<div class="ybd2" role="table"><div class="hh"><span>${kz() ? 'Мәміле' : 'Сделка'}</span><span>${kz() ? 'Нысан' : 'Объект'}</span><span>${kz() ? 'Көлемі' : 'Размер'}</span><span>${kz() ? 'Бағасы' : 'Цена'}</span></div>${h.pick.map(obj).filter(Boolean).map((o, i) => `<a href="#/a/${o.id}" style="--i:${i}"><span class="${o.deal === 'rent' ? 'r' : ''}">${o.deal === 'rent' ? (kz() ? 'ЖАЛҒА' : 'АРЕНДА') : kz() ? 'САТУ' : 'ПРОДАЖА'}</span><b>${esc(shrt(o))}</b><span>${o.kind === 'land' ? (o.land ? land(o) : '') : o.area ? num(o.area) + ' м²' : ''}</span><span>${o.price ? mln(o.price) : kz() ? 'сұраңыз' : 'по запросу'}</span></a>`).join('')}</div></div></section>`,
    /* аренда или своё: сколько уйдёт за годы аренды */
    vs: (h) => `<section class="yh y-vs"><div class="wrap">${txt(h)}<div class="yvs" data-vs><div class="a"><small>${kz() ? 'Жалға алу' : 'Аренда'}</small><b data-vt></b><p data-vp></p><label>${kz() ? 'Айлық төлем' : 'Аренда в месяц'}<b data-vr></b><input type="range" data-k="r" min="80" max="450" step="10" value="${h.r || 180}" aria-label="${kz() ? 'Айлық төлем' : 'Аренда в месяц'}"></label><label>${kz() ? 'Неше жыл' : 'Сколько лет'}<b data-vy></b><input type="range" data-k="y" min="1" max="15" step="1" value="${h.y || 5}" aria-label="${kz() ? 'Жыл' : 'Лет'}"></label></div><div class="b">${ic('key')}<small>${L(h.k2)}</small><b>${L(h.b2t)}</b><p>${L(h.p2)}</p></div></div></div></section>`,
    /* план квартиры: комната = шаг или услуга */
    plan: (h) => `<section class="yh y-pln"><div class="wrap">${txt(h)}<div class="yfl">${h.s.map((c, i) => `<a class="p${i}" href="${esc(c.wa ? go(L(c.wa)) : c.h || '#/')}"${c.go ? ` data-go="${c.go}"` : ''}${c.wa ? ' target="_blank" rel="noopener"' : ''}>${ic(c.i)}<b>${L(c.t)}</b><span>${L(c.p)}</span></a>`).join('')}</div></div></section>`,
    /* дом, где каждое окно — оценка клиента */
    win: (h) => { const R = rnd(seed + 3), n = h.n || C().reviews_n; return `<section class="yh y-win"><div class="wrap">${txt(h)}<div class="ywn"><div class="bl" aria-hidden="true">${Array.from({ length: n }, () => `<i class="${R() < .62 ? 'o' : ''}" style="--d:${(R() * 5).toFixed(1)}s"></i>`).join('')}</div><p>${L(h.cap)}</p>${h.s.map((c, i) => `<a class="c${i}" href="${esc(c.u)}" target="_blank" rel="noopener"><b>${L(c.b)}</b><span>${L(c.s)}</span></a>`).join('')}</div></div></section>`; },
    /* стена с табличками услуг, как в офисе */
    wall: (h) => `<section class="yh y-wal"><div class="wrap">${txt(h)}<div class="ywl">${h.s.map((c) => `<a class="z${c.z || 1}" style="--r:${c.r || 0}deg" href="${esc(go(L(c.wa)))}" target="_blank" rel="noopener">${L(c.t)}</a>`).join('')}</div></div></section>`,
    /* ролики блогера: обложки-заголовки со ссылкой на Instagram */
    reels: (h) => `<section class="yh y-rel"><div class="wrap">${txt(h)}</div><div class="yrl">${h.s.map((c, i) => `<a class="v${i % 3}" href="https://www.instagram.com/reel/${c.c}/" target="_blank" rel="noopener"><i>${ic('play')}</i><b>${L(c.t)}</b><span>${L(c.p)}</span></a>`).join('')}</div></section>`,
    /* две полосы времени */
    bars: (h) => { const m = Math.max(...h.s.map((c) => c.v)); return `<section class="yh y-bar"><div class="wrap">${txt(h)}<div class="ybr">${h.s.map((c, i) => `<div class="${i ? 'g' : ''}"><small>${L(c.t)}</small><p style="--w:${(c.v / m * 100).toFixed(1)}%"><b>${L(c.l)}</b></p></div>`).join('')}<blockquote>${L(h.q)}<cite>${L(h.qs)}</cite></blockquote></div></div></section>`; },
    /* месяцы подготовки до ключей */
    cal: (h) => `<section class="yh y-cal"><div class="wrap">${txt(h)}<div class="ycl"><b>${L(h.ct)}</b><ol>${h.s.map((c, i) => `<li class="${i === h.s.length - 1 ? 'k' : ''}" style="--i:${i}"><small>${kz() ? i + 1 + '-ай' : i + 1 + '-й месяц'}</small>${ic(c.i || 'check')}<span>${L(c.t)}</span></li>`).join('')}</ol><p>${L(h.cp)}</p></div></div></section>`,
  });
  function after3(root) {
    $$('[data-bud]', root).forEach((B0) => { const i = $('input', B0), f = () => { const [n, c] = budL(+i.value, B0.dataset.bud); $('[data-bv]', B0).textContent = String(i.value).replace('.', ',') + ' млн ₸'; $('[data-bn]', B0).textContent = nob(n); $('[data-bl]', B0).innerHTML = c; }; i.addEventListener('input', f); });
    $$('[data-vs]', root).forEach((V) => { const r = $('[data-k=r]', V), y = $('[data-k=y]', V), f = () => { const n = +y.value; $('[data-vt]', V).textContent = mln(+r.value * 1000 * 12 * n); $('[data-vr]', V).textContent = nf(+r.value * 1000) + ' ₸'; $('[data-vy]', V).textContent = kz() ? n + ' жыл' : n + ' ' + K.plural(n, ['год', 'года', 'лет']); $('[data-vp]', V).textContent = kz() ? 'осынша ақша бөтен пәтерге кетеді' : 'уйдёт за чужую квартиру'; }; r.addEventListener('input', f); y.addEventListener('input', f); f(); });
  }

  /* ---------- блоки ---------- */
  const hd = (o, more = '') => (o.t ? `<header class="yhd${o.c ? ' c' : ''}">${o.k ? `<span class="yk">${esc(L(o.k))}</span>` : ''}<h2>${L(o.t)}</h2>${o.p ? `<p>${L(o.p)}</p>` : ''}${more}</header>` : '');
  const sec = (cls, body, o = {}) => `<section class="ys ${cls}${o.tone ? ' t-' + o.tone : ''}"${o.id ? ` id="${o.id}"` : ''}>${o.art ? art(o.art) : ''}<div class="wrap">${body}</div></section>`;
  const B = {
    revs: (o) => sec('y-revs' + (o.v ? ' v-' + o.v : ''), `${hd(o)}<div class="yrv">${C().rating ? `<a class="yrs" href="${esc(C().gis)}/tab/reviews" target="_blank" rel="noopener"><b>${esc(C().rating)}</b><i>★★★★★</i><span>${nf(C().reviews_n)} ${marks(C().reviews_n)}</span><u>${t('revs_all')}</u></a>` : ''}${o.s.map(([q, d]) => `<figure><blockquote>${L(q)}</blockquote><figcaption>${ic('star')}${kz() ? '2ГИС пікірі' : 'отзыв в 2ГИС'}, ${L(d)}</figcaption></figure>`).join('')}</div>`, o),
    cases: (o) => sec('y-cases', `${hd(o)}<div class="ycs">${o.s.map((c) => `<a${c.u ? ` href="${esc(c.u)}" target="_blank" rel="noopener"` : ''}><small>${L(c.k)}</small><b>${L(c.b)}</b><span>${L(c.s)}</span>${c.m ? `<em>${L(c.m)}</em>` : ''}${c.u ? `<u>${kz() ? 'Instagram-дағы пост' : 'Пост в Instagram'}${ic('r')}</u>` : ''}</a>`).join('')}</div>`, o),
    nums: (o) => sec('y-nums', `<dl class="ynm">${o.s.map(([b, s]) => `<div><dt>${L(b)}</dt><dd>${L(s)}</dd></div>`).join('')}</dl>`, o),
    tick: (o) => { const x = o.s.map((q) => `<span>${L(q)}</span>`).join(''); return `<div class="ytk" aria-hidden="true"><div>${x}${x}${x}</div></div>`; },
    bento: (o) => sec('y-ben', `${hd(o)}<div class="ybn">${o.s.map(tile).join('')}</div>`, o),
    story: (o) => sec('y-sto', `<div class="yst${o.rev ? ' flip' : ''}">${o.img ? `<figure><img src="${esc(o.img)}" alt="" loading="lazy" style="object-position:${o.pos || '50% 50%'}">${o.cap ? `<figcaption>${L(o.cap)}</figcaption>` : ''}</figure>` : `<figure class="dr">${art(o.pic || { k: 'iso' })}</figure>`}<div>${o.k ? `<span class="yk">${esc(L(o.k))}</span>` : ''}<h2>${L(o.t)}</h2><p>${L(o.p)}</p>${o.li ? `<ul>${o.li.map((x) => `<li>${ic('check')}<span>${L(x)}</span></li>`).join('')}</ul>` : ''}${o.b ? `<div class="yb">${o.b.map((b, i) => btn(b, i ? 'yo' : 'ya')).join('')}</div>` : ''}</div></div>`, o),
    path: (o) => sec('y-path' + (o.v ? ' v-' + o.v : ''), `<div class="ypt">${hd(o)}<ol>${o.s.map(([a, b]) => `<li><b>${L(a)}</b><p>${L(b)}</p></li>`).join('')}</ol></div>`, o),
    ask: (o) => sec('y-ask', `<div class="yaw">${hd(o)}${ask(o.ask)}</div>`, { tone: 'pr', ...o }),
    top: (o) => { const a = obj(o.ob); if (!a) return ''; return sec('y-top', `<a class="ytp" href="#/a/${a.id}"><img src="${esc(src(a))}" alt="" loading="lazy" style="object-position:${o.pos || '50% 50%'}"><div><small>${L(o.k)}</small><h2>${esc(ttl(a))}</h2><p>${esc(a.descr || '')}</p><b>${priceS(a)}</b><span class="btn ya">${kz() ? 'Толығырақ' : 'Смотреть'}${ic('r')}</span></div></a>`, o); },
    kinds: (o) => sec('y-kin', `${hd(o)}<div class="ykn">${o.s.map((c) => { const n = c.f ? count(c.f) : 0; const u = c.wa ? go(L(c.wa)) : '#/search' + buildQ({ deal: 'sale', ...(c.f || {}) }); return `<a href="${esc(u)}"${c.wa ? ' target="_blank" rel="noopener"' : ''}>${c.img ? `<img src="${esc(c.img)}" alt="" loading="lazy">` : ''}<div><b>${L(c.t)}</b><span>${n ? nf(n) + ' ' + (kz() ? 'нысан' : K.plural(n, ['объект', 'объекта', 'объектов'])) : L(c.p)}</span></div></a>`; }).join('')}</div>`, o),
    fin: (o) => `<section class="ys y-fin">${art(o.art || { land: 'steppe' })}<div class="wrap"><h2>${L(o.t)}</h2><p>${L(o.p)}</p><div class="yb">${btn(o.b1, 'ya lg')}${btn(o.b2, 'yo lg')}</div></div></section>`,
  };

  /* ---------- четвёртая волна: строгие экраны на настоящих фото (skin pro) ---------- */
  const zimg = (src, pos, cls = '') => `<img class="${cls}" src="${esc(src)}" alt="" decoding="async"${pos ? ` style="object-position:${pos}"` : ''}>`;
  const zt = (h, r = 1) => `<div class="zt">${h.k ? `<span class="zk">${esc(L(h.k))}</span>` : ''}<h1>${t('hero_t')}</h1><p>${t('hero_p')}</p><div class="yb">${btn(h.b1, 'za lg')}${btn(h.b2, 'zo lg')}</div>${r && !h.norate ? rate() : ''}</div>`;
  const zinfo = (h) => (h.info ? `<dl class="zinfo">${h.info.map(([a, b]) => `<div><dt>${esc(L(a))}</dt><dd>${esc(L(b))}</dd></div>`).join('')}</dl>` : '');
  Object.assign(H, {
    /* фото на весь экран, текст снизу */
    zfull: (h) => `<section class="yh z-full">${zimg(h.img, h.pos, 'zbg')}<div class="wrap">${zt(h)}${zinfo(h)}</div></section>`,
    /* текст слева, фото до края экрана справа */
    zside: (h) => `<section class="yh z-side${h.dark ? ' dk' : ''}${h.flip ? ' flip' : ''}"><div class="zl">${zt(h)}${zinfo(h)}</div><figure>${zimg(h.img, h.pos)}${h.cap ? `<figcaption>${esc(L(h.cap))}</figcaption>` : ''}</figure></section>`,
    /* крупный заголовок, под ним широкое фото */
    zwide: (h) => `<section class="yh z-wide"><div class="wrap">${zt(h)}<figure>${zimg(h.img, h.pos)}</figure>${zinfo(h)}</div></section>`,
    /* заголовок и сетка из трёх фото */
    ztrio: (h) => `<section class="yh z-trio"><div class="wrap">${zt(h)}<div class="zg3">${h.s.map((c) => { const o = obj(c.ob), T = o ? 'a' : 'div'; return `<${T}${o ? ` href="#/a/${o.id}"` : ''}>${zimg(c.img, c.pos)}${o ? `<span><b>${priceS(o)}</b><small>${esc(ttl(o))}</small></span>` : ''}</${T}>`; }).join('')}</div></div></section>`,
  });
  Object.assign(B, {
    /* строка крупных цифр */
    zfacts: (o) => `<section class="z-facts"><div class="wrap"><dl>${o.s.map(([a, b]) => `<div><dt>${L(a)}</dt><dd>${L(b)}</dd></div>`).join('')}</dl></div></section>`,
    /* услуги: заголовок и фото слева, список справа */
    zserv: (o) => `<section class="ys z-serv${o.dark ? ' dk' : ''}"><div class="wrap"><div class="zsl"><h2>${L(o.t)}</h2>${o.p ? `<p>${L(o.p)}</p>` : ''}${o.img ? zimg(o.img, o.pos) : ''}</div><div class="zsr">${o.s.map((c) => `<a href="${esc(c.wa ? go(L(c.wa)) : c.h || '#/')}"${c.wa ? ' target="_blank" rel="noopener"' : ''}><b>${L(c.t)}</b><span>${L(c.p)}</span>${ic('r')}</a>`).join('')}</div></div></section>`,
    /* галерея настоящих фото */
    zgal: (o) => `<section class="ys z-gal${o.dark ? ' dk' : ''}"><div class="wrap"><header><h2>${L(o.t)}</h2>${o.p ? `<p>${L(o.p)}</p>` : ''}</header><div class="zgr n${o.s.length}">${o.s.map((c) => `<figure>${zimg(c.img, c.pos)}${c.t ? `<figcaption>${L(c.t)}</figcaption>` : ''}</figure>`).join('')}</div></div></section>`,
    /* рассказ о компании с большим фото */
    zabout: (o) => `<section class="ys z-about${o.rev ? ' rev' : ''}${o.dark ? ' dk' : ''}"><div class="wrap"><figure>${zimg(o.img, o.pos)}</figure><div><h2>${L(o.t)}</h2><p>${L(o.p)}</p>${o.li ? `<ul>${o.li.map((x) => `<li>${L(x)}</li>`).join('')}</ul>` : ''}<div class="yb">${btn(o.b, 'za lg')}</div></div></div></section>`,
    /* отзывы */
    zrev: (o) => `<section class="ys z-rev${o.dark ? ' dk' : ''}"><div class="wrap"><header><h2>${L(o.t)}</h2>${C().rating ? `<a href="${esc(C().gis)}/tab/reviews" target="_blank" rel="noopener"><b>${esc(C().rating)}</b><span>${nf(C().reviews_n)} ${marks(C().reviews_n)}</span></a>` : ''}</header><div class="zrv n${o.s.length}">${o.s.map(([q, d]) => `<figure><i>★★★★★</i><blockquote>${L(q)}</blockquote><figcaption>${L(d)}, 2ГИС</figcaption></figure>`).join('')}</div></div></section>`,
    /* порядок работы */
    zproc: (o) => `<section class="ys z-proc${o.dark ? ' dk' : ''}"><div class="wrap"><h2>${L(o.t)}</h2><ol>${o.s.map(([a, b], i) => `<li><i>${i + 1}</i><b>${L(a)}</b><p>${L(b)}</p></li>`).join('')}</ol></div></section>`,
    /* финальный призыв на фото */
    zcta: (o) => `<section class="z-cta">${o.img ? zimg(o.img, o.pos, 'zbg') : ''}<div class="wrap"><h2>${L(o.t)}</h2><p>${L(o.p)}</p><div class="yb">${btn(o.b1, 'za lg')}${btn(o.b2, 'zo lg')}</div></div></section>`,
  });
  function after(root) {
    after3(root);
    $$('[data-yask]', root).forEach((F) => F.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = $$('fieldset', F).map((f) => { const v = $('input:checked', f); return v ? $('legend', f).textContent + ': ' + v.value : ''; }).concat($$('[data-f]', F).map((i) => (i.value.trim() ? i.dataset.f + ': ' + i.value.trim() : ''))).filter(Boolean), n = F.n.value.trim();
      window.open(go([F.dataset.m, ...q, n ? (kz() ? 'Атым: ' : 'Меня зовут ') + n : ''].filter(Boolean).join('\n')), '_blank', 'noopener');
    }));
  }
  return { H, B, after };
};
