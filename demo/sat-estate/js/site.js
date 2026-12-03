/* SAT Estate — карточки объектов, окно объекта, заявки */
(function () {
  const D = SAT.get(), $ = (s, r = document) => r.querySelector(s), esc = SAT.esc;
  const ICON_PLAY = '<svg viewBox="0 0 24 24" fill="#15130f"><path d="M6 4l14 8-14 8z"/></svg>';
  const ICON_WA = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.5-.3Z"/></svg>';

  const priceText = (o) => o.price ? SAT.money(o.price) : (o.rent ? o.rent : 'Цена по запросу');
  const roomsText = (o) => o.type === 'Коммерция' ? (o.deal || 'Коммерция') : (o.rooms ? o.rooms + '-комн.' + (o.studio ? ' студийная' : '') : 'Квартира');

  function typo(o, extra = '') {
    return `<div class="ph typo">${extra}<span class="m2">${o.area||''}</span><div class="big"><i>${esc(o.cls || o.type)}${o.dev ? ' · ' + esc(o.dev) : ''}</i>${esc(o.type === 'Коммерция' ? o.title : o.complex.replace(/^ЖК\s*/, ''))}</div><div class="ln"></div>
      <div class="sp"><div>Площадь<b>${o.area?o.area+' м²':'уточняйте'}</b></div><div>${o.type === 'Коммерция' ? 'Потолки' : 'Этаж'}<b>${esc(o.type === 'Коммерция' ? o.ceil : o.floor)}</b></div></div></div>`;
  }
  function photo(o, extra = '') {
    if (!o.photos || !o.photos.length) return typo(o, extra);
    return `<div class="ph"><img src="${o.photos[0]}" alt="${esc(o.title + ', ' + o.complex)}" loading="lazy">${extra}</div>`;
  }
  function card(o) {
    const tags = [o.hot && o.status === 'sale' ? '<span class="tg hot">Горячее</span>' : '', o.cls && o.type !== 'Коммерция' ? `<span class="tg">${esc(o.cls)}</span>` : '', o.status === 'reserved' ? '<span class="tg dark">Бронь</span>' : '', o.status === 'sold' ? '<span class="tg dark">Продано</span>' : ''].join('');
    const ph = photo(o, `<div class="tags">${tags}</div>${o.video ? `<span class="vid" title="Есть видео-обзор">${ICON_PLAY}</span>` : ''}`);
    return `<article class="obj rv" data-oid="${o.id}">${ph}<div class="ob"><div class="row"><h3>${esc(o.type === 'Коммерция' ? o.title : o.complex)}</h3><span class="pr ${o.price ? '' : 'q'}">${esc(priceText(o))}</span></div><div class="m">${o.type === 'Коммерция' ? esc(o.complex) + ' · ' + esc(o.deal || '') : esc(roomsText(o)) + (o.area ? ' · ' + o.area + ' м²' : '') + (o.floor ? ' · этаж ' + esc(o.floor) : '')}${o.tag ? ' — ' + esc(o.tag) : ''}</div></div></article>`;
  }

  function openObj(id) {
    const o = D.objects.find((x) => x.id === id); if (!o) return;
    const pa = window.SAT_PAGE_AGENT ? SAT.agent(window.SAT_PAGE_AGENT) : null;
    const a = SAT.agent(o.agent) || pa || { id: '', name: 'SAT — Центр недвижимости', role: 'Покажет любой риэлтор агентства', phone: D.settings.wa, logo: true };
    const phone = o.phone || a.phone || D.settings.wa;
    const pics = o.photos && o.photos.length ? o.photos.map((p) => `<img src="${p}" alt="">`) : [typo(o)];
    const lv = /\.mp4$/i.test(o.video || ''); const vi = Math.min(1, pics.length);
    if (lv) pics.splice(vi, 0, `<video src="${o.video}" controls playsinline preload="none" poster="${o.video.replace(/\.mp4$/i, '.jpg')}"></video>`);
    const ask = `Здравствуйте! Интересует ${o.title}, ${o.complex}${o.area ? ', ' + o.area + ' м²' : ''}${o.floor ? ', этаж ' + o.floor : ''}. ${o.price ? 'Хочу посмотреть.' : 'Подскажите цену?'}`;
    $('#mObj .mcont').innerHTML = `<div class="gal"><div class="track">${pics.join('')}</div>${pics.length > 1 ? `<div class="dots">${pics.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>` : ''}</div>
      <div class="mbody">
        <span class="cx">${esc(o.complex)}</span>
        <h2>${esc(o.title)}</h2>
        ${o.tag ? `<p style="color:var(--mut)">${esc(o.tag)}</p>` : ''}
        <div class="${o.price ? 'mprice' : 'mprice q'}">${esc(priceText(o))}</div>
        <div class="specs"><div><small>Площадь</small><b>${o.area ? o.area + ' м²' : 'уточняйте'}</b></div><div><small>${o.type === 'Коммерция' ? 'Тип' : 'Комнат'}</small><b>${o.type === 'Коммерция' ? esc(o.deal || '—') : (o.rooms ? o.rooms + (o.studio ? ' студ.' : '') : 'уточняйте')}</b></div><div><small>Потолки</small><b>${esc(o.ceil || '—')}</b></div>
          <div><small>Этаж</small><b>${esc(o.floor || '—')}</b></div><div><small>Класс</small><b>${esc(o.cls || '—')}</b></div><div><small>Застройщик</small><b>${esc(o.dev || '—')}</b></div></div>
        ${o.desc ? `<p>${esc(o.desc)}</p>` : ''}
        <div class="agent-row"><div class="mono"${a.logo ? ' style="background:#fff;border:1px solid var(--line)"' : ''}>${a.logo ? '<img src="img/logo-mark.png" alt="SAT" style="object-fit:contain;padding:8px">' : a.photo ? `<img src="${a.photo}" alt="">` : SAT.initials(a.name)}</div><div style="flex:1"><b>${esc(a.name)}</b><div class="fine">${esc(a.role)}</div></div><a class="btn b-wa" style="padding:11px 16px" target="_blank" rel="noopener" href="${SAT.wa(phone, ask)}">${ICON_WA}WhatsApp</a></div>
        ${o.video ? (lv ? `<button type="button" class="btn b-line" id="playVid">▶ Смотреть видео-обзор</button>` : `<a class="btn b-line" target="_blank" rel="noopener" href="${o.video}">▶ Смотреть видео-обзор</a>`) : ''}
        <form class="mform" id="objForm"><input name="name" placeholder="Ваше имя" required><input name="phone" placeholder="Телефон" inputmode="tel" required><button class="btn b-ink">${o.status === 'sold' ? 'Подобрать похожий' : o.price ? 'Записаться на показ' : 'Узнать цену и записаться на показ'}</button></form>
        <p class="fine">Заявка уйдёт риэлтору в WhatsApp. Перезвоним и ответим на вопросы.</p>
      </div>`;
    $('#mObj').classList.add('open'); document.body.style.overflow = 'hidden';
    if (lv) { const tr = $('#mObj .track'), v = tr.querySelector('video'); $('#playVid').onclick = () => { tr.scrollTo({ left: tr.clientWidth * vi, behavior: 'smooth' }); setTimeout(() => v.play().catch(() => {}), 350); }; tr.addEventListener('scroll', () => { if (Math.abs(tr.scrollLeft - tr.clientWidth * vi) > tr.clientWidth / 2) v.pause(); }, { passive: true }); }
    const tr = $('#mObj .track'), dots = [...document.querySelectorAll('#mObj .dots i')];
    tr.addEventListener('scroll', () => { const i = Math.round(tr.scrollLeft / tr.clientWidth); dots.forEach((d, k) => d.classList.toggle('on', k === i)); });
    $('#objForm').onsubmit = (e) => {
      e.preventDefault(); const f = new FormData(e.target);
      lead({ name: f.get('name'), phone: f.get('phone'), need: (o.price ? 'Показ: ' : 'Узнать цену: ') + o.title + ', ' + o.complex + (o.area ? ', ' + o.area + ' м²' : ''), agent: a.id, object: o.id, to: phone });
    };
  }
  function closeObj() { $('#mObj').querySelectorAll('video').forEach((v) => v.pause()); $('#mObj').classList.remove('open'); document.body.style.overflow = ''; }

  function lead(l) {
    const to = l.to; delete l.to;
    SAT.addLead(l);
    const a = SAT.agent(l.agent) || D.agents[0];
    const t = `Здравствуйте! Заявка с сайта SAT.\nИмя: ${l.name}\nТелефон: ${l.phone}\n${l.need || ''}`;
    window.open(SAT.wa(to || a.phone || D.settings.wa, t), '_blank', 'noopener');
  }

  function reveal(root = document) {
    const io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { threshold: 0.08 });
    root.querySelectorAll('.rv:not(.in)').forEach((e) => io.observe(e));
  }

  document.addEventListener('click', (e) => {
    const c = e.target.closest('[data-oid]'); if (c) openObj(c.dataset.oid);
    if (e.target.closest('.mx') || e.target.classList.contains('modal')) closeObj();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeObj(); });

  window.SITE = { card, openObj, lead, reveal, priceText, ICON_WA };
})();
