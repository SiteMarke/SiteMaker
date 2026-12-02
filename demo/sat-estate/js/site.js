/* Общие функции сайта SAT Estate: карточки объектов, окно объекта, заявки */
(function () {
  const D = SAT.get(), $ = (s, r = document) => r.querySelector(s), esc = SAT.esc;
  const ST = Object.fromEntries(SAT.STATUS_OBJ);

  function art(o) {
    const h = (o.id.charCodeAt(o.id.length - 1) * 37) % 360;
    return o.type === 'Коммерция'
      ? `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice"><rect width="400" height="300" fill="hsl(${h},28%,22%)"/><rect x="60" y="120" width="280" height="140" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="3"/><rect x="80" y="150" width="110" height="110" fill="rgba(226,70,107,.35)"/><rect x="210" y="150" width="110" height="70" fill="rgba(255,255,255,.12)"/><path d="M50 120 H350 L330 90 H70Z" fill="rgba(255,255,255,.18)"/></svg>`
      : `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice"><rect width="400" height="300" fill="hsl(${h},30%,20%)"/><g fill="rgba(255,255,255,.12)"><rect x="40" y="90" width="80" height="210"/><rect x="250" y="60" width="100" height="240"/></g><rect x="140" y="40" width="100" height="260" fill="rgba(255,255,255,.2)"/><g fill="rgba(255,214,120,.7)">${[0, 1, 2, 3, 4, 5].map((r) => [0, 1, 2].map((c) => (r + c + o.rooms) % 3 ? '' : `<rect x="${152 + c * 28}" y="${58 + r * 38}" width="18" height="22"/>`).join('')).join('')}</g><text x="20" y="282" fill="rgba(255,255,255,.85)" font-family="Montserrat,sans-serif" font-weight="800" font-size="44">${o.rooms ? o.rooms + 'К' : ''}</text></svg>`;
  }
  function photo(o) { return o.photos && o.photos[0] ? `<img src="${o.photos[0]}" alt="${esc(o.title)}" loading="lazy">` : art(o); }
  function badges(o) {
    return `<div class="badges">${o.hot && o.status === 'sale' ? '<span class="bdg hot">🔥 Горячее</span>' : ''}${o.status !== 'sale' ? `<span class="bdg ${o.status}">${ST[o.status]}</span>` : ''}${o.demo ? '<span class="demo-tag">пример</span>' : ''}</div>`;
  }
  function card(o) {
    const meta = [o.rooms ? o.rooms + '-комн.' : o.type, o.area ? o.area + ' м²' : '', o.floor ? 'этаж ' + o.floor : ''].filter(Boolean).join(' · ');
    return `<article class="obj ${o.status}" data-oid="${o.id}"><div class="ph">${photo(o)}${badges(o)}</div><div class="ob"><span class="pr">${SAT.mln(o.price)}</span><span class="t">${esc(o.title)}</span><span class="m">${esc(meta)}</span><span class="m">📍 ${esc([o.district, o.complex].filter(Boolean).join(', '))}</span></div></article>`;
  }

  function openObj(id) {
    const o = D.objects.find((x) => x.id === id); if (!o) return;
    const a = SAT.agent(o.agent) || D.agents[0];
    const gal = o.photos && o.photos.length ? o.photos.map((p) => `<img src="${p}" alt="">`).join('') : `<div>${art(o)}</div>`;
    $('#mObj .mcont').innerHTML = `<div class="gal">${gal}</div><div class="mbody">
      ${o.demo ? '<span class="demo-tag">пример объекта</span>' : ''}
      <h2 class="mt" style="font-size:28px;margin:8px 0 4px">${esc(o.title)}</h2>
      <div style="font:800 26px Montserrat,sans-serif;color:var(--rose)">${SAT.money(o.price)}</div>
      <div class="specs"><div><small>Комнат</small><b>${o.rooms || '—'}</b></div><div><small>Площадь</small><b>${o.area || '—'} м²</b></div><div><small>Этаж</small><b>${esc(o.floor || '—')}</b></div><div><small>Статус</small><b>${ST[o.status]}</b></div></div>
      <p>📍 ${esc([o.district, o.complex].filter(Boolean).join(', '))}</p>
      <p style="color:var(--mut);margin:10px 0 18px">${esc(o.desc || '')}</p>
      <div style="display:flex;align-items:center;gap:12px;background:var(--sand);border-radius:16px;padding:12px;margin-bottom:16px">
        <div class="av" style="width:52px;height:52px;font-size:18px;margin:0">${a.photo ? `<img src="${a.photo}" alt="">` : SAT.initials(a.name)}</div>
        <div><b>${esc(a.name)}</b><div style="color:var(--mut);font-size:14px">${esc(a.role)}</div></div></div>
      ${o.status === 'sold' ? '<p><b>Объект продан.</b> Напишите — подберём похожий.</p>' : ''}
      <form class="form" id="objForm"><input name="name" placeholder="Ваше имя" required><input name="phone" placeholder="Телефон" inputmode="tel" required>
      <button class="btn b-rose full">${o.status === 'sold' ? 'Подобрать похожий' : 'Записаться на показ'}</button></form></div>`;
    $('#mObj').classList.add('open'); document.body.style.overflow = 'hidden';
    $('#objForm').onsubmit = (e) => {
      e.preventDefault(); const f = new FormData(e.target);
      lead({ name: f.get('name'), phone: f.get('phone'), need: (o.status === 'sold' ? 'Похожий на: ' : 'Показ: ') + o.title + ', ' + SAT.mln(o.price), agent: a.id, object: o.id });
    };
  }
  function closeObj() { $('#mObj').classList.remove('open'); document.body.style.overflow = ''; }

  function lead(l) {
    SAT.addLead(l);
    const a = SAT.agent(l.agent) || D.agents[0];
    const t = `Здравствуйте! Заявка с сайта SAT Estate.\nИмя: ${l.name}\nТелефон: ${l.phone}\n${l.need || ''}`;
    window.open(SAT.wa(a.phone || D.settings.wa, t), '_blank', 'noopener');
  }

  document.addEventListener('click', (e) => {
    const c = e.target.closest('[data-oid]'); if (c) openObj(c.dataset.oid);
    if (e.target.closest('.mx') || e.target.classList.contains('modal')) closeObj();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeObj(); });

  window.SITE = { card, openObj, lead, art };
})();
