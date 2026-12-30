// CRM: документы к объектам и сделкам. Договор, техпаспорт, договор купли-продажи лежат рядом с объектом и клиентом, на сайт не попадают.
import './photo.js';
import { A, $, $$, ic, esc, NB, dc, all, boss, wide, nameOf, api, op, set, act, toast, sheet, ask, inp, chips, er, dl, dayOf, take, hooks, LS, DEMO, oShort, who, obj } from './core.mjs';
import { ACT, sec } from './parts.mjs';
import { sgLine, sgOf, canSign, signSheet } from './sign.mjs';
import { API } from '../core.mjs';
import { req } from '../net.mjs';

export const DTN = { own: 'Договор с хозяином', tp: 'Техпаспорт', id: 'Удостоверение', dep: 'Договор задатка', dkp: 'Договор купли-продажи', rent: 'Договор аренды', sig: 'Подписан онлайн', oth: 'Другой документ' };
export const ACC = 'application/pdf,image/*,.pdf,.doc,.docx,.xls,.xlsx';
const DERR = { dbig: 'Файл тяжелее 25 МБ', dtype: 'Подходят PDF, фото, Word и Excel', dfull: 'Место для документов закончилось', dmany: 'Здесь уже 60 документов', deny: 'Документы добавляет тот, кто ведёт, или руководитель' };
const size = (n) => (n < 1e6 ? Math.max(1, Math.round(n / 1e3)) + NB + 'КБ' : dc(n / 1e6, 1) + NB + 'МБ'), bare = (n) => n.replace(/\.\w{3,4}$/, '');
export const docsOf = (k, id) => all('dc').filter((d) => d[k] === String(id)).sort((a, b) => b.ts - a.ts);

/* ---------- очередь отправки: видна там, куда добавили ---------- */
const J = []; let seq = 0, busy = false; // { n, file, t, ob, ld, p, er }; ob: 'new' ждёт, пока новый объект сохранят
const at = (k, id) => J.filter((j) => j[k] === String(id));
const line = (d) => `<button class="dcr" type="button" data-a="doc" data-id="${d.id}"><span class="dci ${d.x}">${d.x === 'jpg' || d.x === 'png' ? 'фото' : d.x}</span><span><b>${esc(bare(d.n))}</b><small>${esc([d.ls ? '' : DTN[d.t], size(d.z), dl(dayOf(d.ts)), d.by !== A.me.id && d.by !== 'site' ? nameOf(d.by) : '', sgLine(d)].filter(Boolean).join(', '))}</small></span></button>`;
const wait = (j) => `<div class="dcr ${j.er ? 'bad' : ''}" data-dj="${j.n}"><span class="dci">${j.er ? '!' : '…'}</span><span><b>${esc(bare(j.file.name))}</b><small>${esc(j.er || (j.ob === 'new' ? DTN[j.t] + '. Отправим, когда сохраните объект' : `Отправляем ${Math.round(j.p * 100)}%`))}</small></span><button class="lk" type="button" data-a="${j.er && j.again ? 'dre' : 'dno'}" data-n="${j.n}">${j.er && j.again ? 'Повторить' : 'Убрать'}</button></div>`;
const rows = (k, id) => at(k, id).map(wait).join('') + (id === 'new' ? '' : docsOf(k, id).map(line).join(''));
const fresh = () => $$('[data-dcs]').forEach((e) => { const [k, id] = e.dataset.dcs.split(':'), h = rows(k, id); if (e.innerHTML !== h) e.innerHTML = h; });
async function run() {
  if (busy) return; const j = J.find((x) => !x.er && x.ob !== 'new'); if (!j) return; busy = true;
  try {
    let b = j.file, n = j.file.name || 'Документ'; if (/^image\//.test(b.type) || /\.(jpe?g|png|heic|webp)$/i.test(n)) { b = (await window.CabPhoto.shrink(j.file, { big: 2200, q: 0.82, th: 160 })).big; n = bare(n) + '.jpg'; } // фото документа уменьшаем, но так, чтобы мелкий текст читался
    if (b.size > 2.5e7) throw Object.assign(new Error(DERR.dbig), { stop: 1 });
    const q = `/crm/doc?t=${j.t}&n=${encodeURIComponent(n)}${j.ob ? '&ob=' + j.ob : ''}${j.ld ? '&ld=' + j.ld : ''}${j.ls ? '&ls=' + j.ls : ''}`, H = { 'Content-Type': 'application/octet-stream' }, r = DEMO ? await api(q, { method: 'POST', body: b, headers: H }) : await window.CabPhoto.send(API + q, b, { ...H, Authorization: 'Bearer ' + LS.get('token') }, (z) => { j.p = z / b.size; fresh(); });
    J.splice(J.indexOf(j), 1); take(r.docs); busy = false; fresh(); if (!J.length) { toast('Документ на месте'); hooks.paint(); }
  } catch (e) { const k = e.message; j.er = DERR[k] || (e.code === 'heic' ? 'Фото в формате HEIC, снимите в JPG' : e.stop ? e.message : 'Не отправилось'); j.again = !DERR[k] && e.code !== 'heic' && !e.stop; toast(j.er, 1); busy = false; fresh(); }
  run();
}
export function sendDocs(files, x) { [...files].slice(0, 20).forEach((file) => J.push({ n: ++seq, file, t: 'oth', ob: '', ld: '', ls: '', p: 0, er: '', ...x })); fresh(); run(); }
export const adoptDocs = (id) => { at('ob', 'new').forEach((j) => { j.ob = String(id); }); run(); }, dropDocs = () => { at('ob', 'new').forEach((j) => J.splice(J.indexOf(j), 1)); fresh(); };
export const docsBusy = () => J.some((j) => !j.er && j.ob !== 'new');
addEventListener('beforeunload', (e) => { if (docsBusy()) e.preventDefault(); });
ACT.dre = (b) => { const j = J.find((x) => x.n === +b.dataset.n); if (j) { j.er = ''; j.p = 0; fresh(); run(); } };
ACT.dno = (b) => { const j = J.find((x) => x.n === +b.dataset.n); if (j) { J.splice(J.indexOf(j), 1); fresh(); } };

/* ---------- блок «Документы» ---------- */
const attr = (x) => Object.entries(x).filter(([, v]) => v).map(([k, v]) => ` data-${k}="${esc(v)}"`).join('');
export const docBox = (k, id, x = {}) => `<div class="dcs" data-dcs="${k}:${id}">${rows(k, id)}</div><p class="bts"><button class="bt sm li" type="button" data-a="dadd"${attr({ [k]: id, ...x })}>${ic('plus')}${k === 'ls' ? 'Добавить файл' : 'Добавить документ'}</button></p>`;
export const docList = (k, id) => `<div class="dcs" data-dcs="${k}:${id}">${rows(k, id)}</div>`;
export const docSec = (k, id, x) => { const n = docsOf(k, id).length; if (k === 'ls') return sec(`Файлы к уроку${n ? ` <i>${n}</i>` : ''}`, `${n || at(k, id).length ? '' : '<p class="sub">Памятка, образец договора, презентация в PDF.</p>'}${docBox(k, id, x)}`); return sec(`Документы${n ? ` <i>${n}</i>` : ''}`, `${n || at(k, id).length ? '' : `<p class="sub">${k === 'ob' ? 'Договор с хозяином, техпаспорт, фото документов.' : 'Договор, расписка, фото документов по сделке.'}</p>`}${docBox(k, id, x)}<p class="hn">Видит тот, кто ведёт, и руководитель. На сайт документы не попадают.</p>`); };
ACT.dadd = (b) => {
  const { ob, ld, ls, t } = b.dataset, l = ld && A.ld[ld], T = Object.keys(DTN).filter((k) => k !== 'sig'), t0 = t || (l && l.st === 'won' ? (['rent', 'lease'].includes(l.t) ? 'rent' : 'dkp') : ob ? 'own' : 'oth');
  sheet(ls ? 'Файл к уроку' : 'Добавить документ', `<form class="fm" novalidate>${ls ? '' : `<fieldset><legend>Что это</legend>${chips('t', T.map((k) => [k, DTN[k]]), t0)}</fieldset>`}<div class="bts"><label class="bt addp">${ic('doc')}Выбрать файлы<input type="file" accept="${ACC}" multiple data-df></label><label class="bt li addp cam">${ic('photo')}Сфотографировать<input type="file" accept="image/*" capture="environment" data-df></label></div><p class="hn">PDF, фото, Word или Excel до 25 МБ. Можно выбрать сразу несколько.</p></form>`, {
    open: (d, close) => $$('[data-df]', d).forEach((i) => i.addEventListener('change', () => { if (!i.files.length) return; const v = $('[name=t]:checked', d); sendDocs(i.files, { ob: ob || '', ld: ld || '', ls: ls || '', t: v ? v.value : 'oth' }); close(); })),
  });
};
// окно документа: ссылку берём заранее, поэтому «Открыть» это обычная ссылка, она работает и на iPhone
ACT.doc = (b) => {
  const d = A.dc[b.dataset.id]; if (!d) return; const o = d.ob && obj(d.ob), l = d.ld && A.ld[d.ld], can = wide() || (!d.ls && d.by === A.me.id && Date.now() - d.ts < 864e5); let url = '';
  sheet(d.ls ? 'Файл к уроку' : DTN[d.t], `<p class="big">${esc(bare(d.n))}</p><p class="sub">${esc([size(d.z), d.by === 'site' ? 'собран после подписей' : 'добавил(а) ' + nameOf(d.by), dl(dayOf(d.ts), 0, 1)].join(', '))}</p>${o || l ? `<p class="tx">${o ? `<a class="lk" href="#/object/${o.id}" data-v="o">${esc(oShort(o))}, № ${o.id}</a>` : ''}${o && l ? '<br>' : ''}${l ? `<a class="lk" href="#/lead/${l.id}" data-v="l">${esc(who(l))}</a>` : ''}</p>` : ''}<p class="bts"><a class="bt" target="_blank" rel="noopener" data-open aria-disabled="true">${ic('out')}Открыть</a><button class="bt li" type="button" data-v="share">${ic('share')}Отправить</button>${canSign(d) ? `<button class="bt li" type="button" data-v="sign">${ic('sign')}${sgOf(d.id) ? 'Подписи' : 'Подписать онлайн'}</button>` : ''}</p>${d.ls && !wide() ? '' : `<form class="fm gap1" novalidate>${inp('Название', 'n', d.n, 'maxlength="120"')}${d.ls ? '' : `<fieldset><legend>Что это</legend>${chips('t', Object.entries(DTN).filter(([k]) => k !== 'sig' || d.t === 'sig'), d.t)}</fieldset>`}${er}<p class="bts"><button class="bt li" type="submit">Сохранить</button>${can ? '<button class="bt li red" type="button" data-v="del">Удалить</button>' : ''}</p></form>`}`, {
    open: async (w) => { const a = $('[data-open]', w); try { const r = await api('/crm/doc/link', { json: { id: d.id } }); url = DEMO ? URL.createObjectURL(await (await req(r.u)).blob()) : API + r.u; a.href = url; a.removeAttribute('aria-disabled'); } catch (e) { toast(e.message, 1); } },
    submit: async (v) => { await set('dc', d.id, { n: v.n, ...(d.ls ? {} : { t: v.t }) }); toast('Сохранили'); },
    pick: async (v, close) => {
      if (v === 'sign') { close(); return void setTimeout(() => signSheet(d), 80); } if (v === 'o' || v === 'l') return close(); if (v === 'del') { if (await ask('Удалить документ?', `${esc(d.n)}. Вернуть его будет нельзя.`, 'Удалить')) { close(); act(() => op({ op: 'del', c: 'dc', id: d.id }), 'Удалили'); } return; }
      if (!url) return toast('Секунду, готовим файл'); try { const bl = await (await fetch(url)).blob(), f = new File([bl], /\.\w{3,4}$/.test(d.n) ? d.n : d.n + '.' + d.x, { type: bl.type }); if (navigator.canShare && navigator.canShare({ files: [f] })) return void (await navigator.share({ files: [f] })); const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); toast('Файл в загрузках, его можно отправить в WhatsApp'); } catch (e) { if (e.name !== 'AbortError') toast('Не получилось. Откройте документ и отправьте оттуда', 1); }
    },
  });
};
