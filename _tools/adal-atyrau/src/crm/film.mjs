// CRM: видео объектов. Сжимается в телефоне и уходит частями. Работа идёт на любом экране, пока CRM открыта, и сама прикрепляет видео к объекту.
import { A, $, $$, ic, esc, NB, dc, all, api, op, set, act, toast, ask, sheet, c, LS, DEMO, wide, oShort, hooks } from './core.mjs';
import { ACT, sec } from './parts.mjs';
import { API } from '../core.mjs';

/* global VJS */ // файл со сжатием, грузится, когда он понадобился
const J = [], MAXV = 3, W = { wait: 'В очереди', zip: 'Сжимаем', send: 'Отправляем' }; let busy = false, lib = null, lock = null, seq = 0;
export const mb = (n) => (n >= 1e9 ? dc(n / 1e9, 1) + NB + 'ГБ' : n < 1e6 ? 'меньше 1' + NB + 'МБ' : Math.round(n / 1e6) + NB + 'МБ'), len = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
const lead = (j) => j.st === 'err' ? j.er : j.st === 'wait' ? W.wait : `${W[j.st]} ${Math.round(j.p * 100)}%`, live = (j) => j.st !== 'err';
// видео нового объекта ждёт здесь, пока объект не сохранят: у него ещё нет номера. Сервер хранит такое видео двое суток
const box = () => { const x = LS.get('vd_new'); return x && Date.now() - x.at < 47 * 36e5 ? x.L : []; }, keep = (L) => (L.length ? LS.set('vd_new', { at: Date.now(), L }) : LS.del('vd_new'));
const vds = (id) => (id ? (A.ob[id] || {}).vd || [] : box()), jobs = (id) => J.filter((j) => j.ob === id);
export const newVd = () => box(), drop = () => { jobs('').forEach(quit); keep([]); }; // «Начать заново»
export const adopt = (id) => { J.forEach((j) => { if (!j.ob) j.ob = String(id); }); keep([]); refresh(''); }; // новый объект сохранили: недогруженное видео теперь его

/* ---------- плитки ---------- */
const tile = (v, id, i) => `<button class="vt" type="button" data-a="film" data-id="${id}" data-i="${i}" aria-label="Смотреть видео"><img src="${esc(c.img(v.t))}" alt=""><b>${ic('play')}</b><i>${len(v.s)}</i></button>`;
const jobT = (j) => `<div class="vt ${live(j) ? 'wt' : 'bad'}" data-vj="${j.id}"><p>${esc(lead(j))}</p>${live(j) ? `<em style="--p:${Math.round(j.p * 100)}%"></em><small>Не закрывайте CRM</small>` : ''}<button class="lk" type="button" data-a="${live(j) ? 'vstop' : 'vre'}" data-id="${j.id}">${live(j) ? 'Отменить' : j.no ? 'Убрать' : 'Повторить'}</button></div>`;
const inner = (id, can) => { const V = vds(id), Q = jobs(id); return V.map((v, i) => tile(v, id, i)).join('') + Q.map(jobT).join('') + (can && !Q.length && V.length < MAXV ? `<button class="vadd" type="button" data-a="vadd" data-id="${id}">${ic('play')}Добавить видео</button>` : ''); };
export const films = (id, can) => (DEMO || !(can || vds(id).length) ? '' : `<div class="vds" data-vds="${id}"${can ? ' data-can' : ''}>${inner(id, can)}</div>`);
function refresh(id) { $$(`[data-vds="${id}"]`).forEach((e) => { e.innerHTML = inner(id, 'can' in e.dataset); }); strip(); }
function tick(j) { $$(`[data-vj="${j.id}"]`).forEach((e) => { $('p', e).textContent = lead(j); const m = $('em', e); if (m) m.style.setProperty('--p', Math.round(j.p * 100) + '%'); }); strip(); }
export function strip() { // полоска под шапкой: видно на любом экране, кроме того, где есть сама плитка
  let e = $('.vst'); const j = J.find((x) => x.st === 'zip' || x.st === 'send') || J.find((x) => x.st === 'wait') || J[0], t = $('.net'); if (!j || $(`[data-vj="${j.id}"]`)) { if (e) e.remove(); return; } if (!t) return;
  if (!e) { e = document.createElement('a'); e.className = 'vst'; e.setAttribute('role', 'status'); t.after(e); } const o = j.ob && A.ob[j.ob], n = J.filter(live).length; e.href = j.ob ? '#/object/' + j.ob : '#/edit/new'; e.classList.toggle('bad', !live(j));
  e.innerHTML = `<span>${ic('play')}<b>${esc(live(j) ? lead(j) : 'Видео не отправилось')}</b>${esc(o ? oShort(o) : 'новый объект')}${n > 1 ? `, ещё ${n - 1}` : ''}</span><small>${live(j) ? 'Не закрывайте CRM' : esc(j.er)}</small><i style="--p:${Math.round((j.st === 'send' ? 0.5 + j.p / 2 : j.st === 'zip' ? j.p / 2 : 0) * 100)}%"></i>`;
}

/* ---------- выбрать файл ---------- */
let inp = null; ACT.vadd = (b) => { // поле живёт отдельно от страницы: пока человек выбирает видео, экран может обновиться
  const id = b.dataset.id; if (inp) inp.remove(); inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'video/*'; inp.multiple = true; inp.className = 'vh'; document.body.append(inp); inp.addEventListener('change', () => { add([...inp.files], id); inp.remove(); inp = null; }); inp.click();
};
function add(F, id) {
  const free = MAXV - vds(id).length - jobs(id).length; if (F.length > free) toast(`У объекта может быть до ${MAXV} видео`, 1); F.slice(0, Math.max(0, free)).forEach((file) => { if (file.type && !/^video\//.test(file.type)) { toast('Это не видео', 1); return; } J.push({ id: ++seq, file, ob: String(id), st: 'wait', p: 0 }); }); refresh(id); next();
}

/* ---------- работа: по одному видео ---------- */
const load = () => { lib = lib || new Promise((ok, no) => { const s = document.createElement('script'); s.src = '../' + VJS; s.onload = () => ok(window.AdVideo); s.onerror = () => { lib = null; s.remove(); no(Object.assign(new Error('net'), { code: 'net' })); }; document.head.append(s); }); return lib; };
const awake = async (on) => { try { if (on && !lock && navigator.wakeLock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } if (!on && lock) { await lock.release(); lock = null; } } catch (e) { lock = null; } }; // экран не гаснет, иначе телефон усыпит страницу
document.addEventListener('visibilitychange', () => { if (!document.hidden && busy) awake(1); });
addEventListener('beforeunload', (e) => { if (J.some(live)) { e.preventDefault(); e.returnValue = ''; } });
const SAY = { open: 'Видео не открылось. Попробуйте ещё раз или перешлите его себе в WhatsApp и возьмите оттуда', codec: 'Здесь такое видео не сжать. Перешлите его себе в WhatsApp и возьмите оттуда', big: 'Видео слишком тяжёлое, а сжать его здесь не получится. Перешлите его себе в WhatsApp и возьмите оттуда', net: 'Нет связи. Видео осталось здесь, нажмите «Повторить»' };
async function next() {
  if (busy) return; const j = J.find((x) => x.st === 'wait'); if (!j) { awake(0); return; } busy = true; awake(1); j.ab = new AbortController(); const go1 = (st) => { j.st = st; j.p = 0; refresh(j.ob); }, H = () => ({ Authorization: 'Bearer ' + LS.get('token') }), S = (p, b, t, f) => window.CabPhoto.send(API + p, b, { ...H(), 'Content-Type': t }, f, j.ab.signal);
  try {
    if (!j.r) { go1('zip'); const f = await load(); j.r = await f(j.file, { step: (p) => { if (p - j.p > 0.01 || p >= 1) { j.p = p; tick(j); } }, signal: j.ab.signal }); if (j.r.cut) toast('Видео длиннее трёх минут: взяли первые три'); }
    const r = j.r, B = r.blob; go1('send'); if (!j.t) j.t = (await S('/crm/photo', r.pic, 'image/jpeg')).key; if (!j.up) j.up = { ...(await api('/crm/video', { json: { z: B.size } })), L: [] };
    const u = j.up, N = Math.ceil(B.size / u.part); for (let n = u.L.length + 1; n <= N; n++) { const at = (n - 1) * u.part; u.L.push(await S(`/crm/video/part?k=${u.k}&n=${n}&u=${encodeURIComponent(u.u)}`, B.slice(at, at + u.part), 'application/octet-stream', (b) => { j.p = Math.min(0.99, (at + b) / B.size); tick(j); })); }
    if (!j.z) j.z = (await api('/crm/video/done', { json: { k: u.k, u: u.u, parts: u.L } })).z; const v = { b: u.k, t: j.t, s: r.s, w: r.w, h: r.h, z: j.z };
    if (!j.ob) keep([...box(), v]); else if (A.ob[j.ob]) await set('ob', j.ob, { vd: [...vds(j.ob), v] }); quit(j); toast(j.ob ? 'Видео добавлено' + (['on', 'dep'].includes((A.ob[j.ob] || {}).st) ? ', оно уже на сайте' : '') : 'Видео готово, сохраните объект'); hooks.paint();
  } catch (e) { if (J.includes(j)) { if (e.code === 'stop') quit(j); else { j.no = ['open', 'codec', 'big', 'vbig', 'video'].includes(e.code); if (e.status === 404 || e.status >= 500 || (e.code && e.code[0] === 'v')) { j.up = null; } j.er = SAY[e.code] || (e.code && e.code !== 'http' ? e.message : 'Видео не отправилось. Проверьте интернет и нажмите «Повторить»'); j.st = 'err'; if (!SAY[e.code]) console.warn(e); refresh(j.ob); toast(j.er, 1); } } }
  busy = false; next();
}
function quit(j) { const i = J.indexOf(j); if (i >= 0) J.splice(i, 1); if (j.ab) j.ab.abort(); refresh(j.ob); }
const byId = (b) => J.find((j) => j.id === +b.dataset.id);
ACT.vstop = (b) => { const j = byId(b); if (j) quit(j); }; ACT.vre = (b) => { const j = byId(b); if (!j) return; if (j.no) return quit(j); j.st = 'wait'; j.p = 0; refresh(j.ob); next(); };
export const stopAll = () => [...J].forEach(quit);

/* ---------- посмотреть, удалить ---------- */
ACT.film = (b) => {
  const id = b.dataset.id, i = +b.dataset.i, v = vds(id)[i], o = id && A.ob[id], can = !id || wide() || (o && o.own === A.me.id); if (!v) return;
  sheet(`Видео, ${len(v.s)}`, `<div class="vpl"><video controls autoplay playsinline preload="metadata" poster="${esc(c.img(v.t))}" src="${esc(c.img(v.b))}"></video></div>${can ? `<p class="vpf"><span>${v.z ? 'Занимает ' + mb(v.z) : ''}</span><button class="bt li red sm" type="button" data-v="del">Удалить видео</button></p>` : ''}`, { cls: 'full', pick: async (_, close) => { if (!(await ask('Удалить видео?', 'Оно пропадёт и с сайта.', 'Удалить'))) return; close(); if (!id) { keep(box().filter((x) => x.b !== v.b)); refresh(''); } else act(() => set('ob', id, { vd: vds(id).filter((x) => x.b !== v.b) }), 'Видео удалили'); } });
};

/* ---------- сколько места занято: настройки сайта ---------- */
export function room() {
  const V = all('ob').filter((o) => (o.vd || []).length), z = (L) => L.reduce((n, o) => n + o.vd.reduce((m, v) => m + (v.z || 0), 0), 0), old = V.filter((o) => o.st === 'sold' || o.st === 'off'), n = V.reduce((m, o) => m + o.vd.length, 0); if (!n) return '';
  return sec('Видео', `<p class="tx">Видео: ${n}, занимают ${mb(z(V))} из 5${NB}ГБ.</p><i class="pb1" style="--p:${Math.max(1, Math.round((z(V) / 5e9) * 100))}%"></i>${old.length ? `<p class="bts"><button class="bt sm li" type="button" data-a="vclean">Удалить видео проданных и архивных: ${mb(z(old))}</button></p>` : ''}`);
}
ACT.vclean = async () => { const L = all('ob').filter((o) => (o.vd || []).length && (o.st === 'sold' || o.st === 'off')); if (L.length && (await ask('Удалить видео?', `Объектов в проданных и в архиве: ${L.length}. Фото и описание останутся.`, 'Удалить видео'))) act(async () => { for (let i = 0; i < L.length; i += 30) await op(...L.slice(i, i + 30).map((o) => ({ op: 'set', c: 'ob', id: String(o.id), d: { vd: [] } }))); }, 'Место освободили'); };
