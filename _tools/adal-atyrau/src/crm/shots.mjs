// CRM: лента фото для форм, где нет объекта (новостройки). Телефон уменьшает фото сам и отправляет по два, как в объекте.
import './photo.js';
import { esc, c, LS, api, toast, sheet, demoPic, DEMO } from './core.mjs';
import { API } from '../core.mjs';
import { pic } from '../net.mjs';

export function shots(box, list, { max = 20, change = () => {} } = {}) {
  const L = (list || []).map((p) => ({ ...p })), Q = []; let run = 0; const live = () => box.isConnected;
  const draw = () => { if (live()) box.innerHTML = L.map((p, i) => `<button type="button" data-i="${i}" class="${p.er ? 'bad' : p.b ? '' : 'wt'}" aria-label="Фото ${i + 1}">${p.url || p.t ? `<img src="${esc(p.url || c.img(p.t))}" alt="">` : ''}${p.er ? `<i>${esc(p.er)}</i>` : p.b ? (i ? '' : '<i>Обложка</i>') : `<em style="--p:${p.pr || 0}%"></em>`}</button>`).join(''); };
  const key = async (p, b, base, total) => (DEMO ? await api('/crm/photo', { method: 'POST', body: b, headers: { 'Content-Type': 'image/jpeg' } }) : await window.CabPhoto.send(API + '/crm/photo', b, { Authorization: 'Bearer ' + LS.get('token'), 'Content-Type': 'image/jpeg' }, (n) => { p.pr = 8 + Math.round((92 * (base + n)) / total); const e = box.querySelector(`[data-i="${L.indexOf(p)}"] em`); if (e) e.style.setProperty('--p', p.pr + '%'); })).key;
  async function work() {
    run++; const p = Q.shift();
    try { if (L.includes(p)) { p.er = ''; const r = await window.CabPhoto.shrink(p.file, { big: 1600, th: 640 }), n = r.big.size + r.thumb.size; p.url = URL.createObjectURL(r.thumb); p.w = r.w; p.h = r.h; p.pr = 8; draw(); p.t = await key(p, r.thumb, 0, n); const b = await key(p, r.big, r.thumb.size, n); if (DEMO) for (const k of [p.t, b]) demoPic[k] = await pic(k); p.b = b; delete p.file; } }
    catch (e) { p.er = e.code === 'heic' ? 'Формат HEIC' : e.code === 'read' || e.code === 'decode' ? 'Не открылось' : 'Не отправилось'; toast(p.er === 'Не отправилось' ? 'Фото не отправилось. Нажмите на него, чтобы повторить' : 'Это фото не открылось. Выберите его ещё раз', 1); }
    run--; draw(); if (p.b) change(); if (Q.length) work();
  }
  const go = () => { while (run < 2 && Q.length) work(); };
  const add = (F) => { const free = max - L.length; if (F.length > free) toast(`Можно до ${max} фото. Добавим первые ${Math.max(0, free)}`, 1); [...F].slice(0, Math.max(0, free)).forEach((file) => { const p = { file }; L.push(p); Q.push(p); }); draw(); go(); };
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-i]'), i = b ? +b.dataset.i : -1, p = L[i]; if (!p) return; if (p.er) { if (p.er === 'Не отправилось' && p.file) { p.er = ''; Q.push(p); draw(); go(); } else { L.splice(i, 1); draw(); } return; } if (!p.b) return;
    sheet(`Фото ${i + 1} из ${L.length}`, `<div class="pz"><img src="${esc(p.url || c.img(p.t))}" alt=""></div><p class="bts">${i ? '<button class="bt li sm" type="button" data-v="0">Сделать обложкой</button><button class="bt li sm" type="button" data-v="-">Раньше</button>' : ''}${i < L.length - 1 ? '<button class="bt li sm" type="button" data-v="+">Позже</button>' : ''}<button class="bt li sm red" type="button" data-v="del">Удалить</button></p>`, { pick: (v, close) => { L.splice(i, 1); if (v !== 'del') L.splice(v === '0' ? 0 : v === '-' ? i - 1 : i + 1, 0, p); draw(); change(); close(); } });
  });
  draw(); return { add, value: () => L.filter((p) => p.b).map(({ b, t, w, h }) => ({ b, t, w, h })), busy: () => L.filter((p) => !p.b && !p.er).length };
}
