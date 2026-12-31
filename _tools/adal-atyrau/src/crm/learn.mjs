// CRM: обучение. Курсы из коротких уроков: текст, видео по ссылке, файлы, пара вопросов в конце. Сотрудник проходит, руководитель видит, кто сколько прошёл.
import { A, $, $$, ic, esc, NB, pl, all, boss, wide, nameOf, team, c, LS, op, set, act, toast, sheet, go, ask, inp, area, sel, er, dl, dayOf, waTo, SITE } from './core.mjs';
import { ACT, sec, empty } from './parts.mjs';
import { docSec, docsOf, docList } from './docs.mjs';
import { shots } from './shots.mjs';

const GO = { '#/edit/new': 'Добавить объект', '#/objects': 'Открыть объекты', '#/leads': 'Открыть клиентов', '#/calendar': 'Открыть планер', '#/deals': 'Открыть сделки', '#/money': 'Открыть комиссию', '#/actual': 'Открыть актуализацию', '#/nb': 'Открыть новостройки', '#/page': 'Открыть мою страницу', '#/me': 'Открыть профиль' };
// урок «Сделка» добавили в базу, когда у сотрудников был раздел «Моя комиссия»; теперь его нет
const NOCOM = (l) => (!l || !/Моя комиссия/.test(l.x + JSON.stringify(l.qz || [])) ? l : { ...l, n: l.n === 'Сделка и ваша комиссия' ? 'Как закрыть сделку' : l.n, go: l.go === '#/money' ? '#/deals' : l.go, x: String(l.x || '').split('\n\n').filter((p) => !/Моя комиссия/.test(p)).join('\n\n'), qz: (l.qz || []).map((q) => (/Моя комиссия/.test(q.a.join()) ? { ...q, q: 'Где посмотреть закрытые сделки?', a: ['«Ещё», «Сделки»', '«Планер»', '«Объекты»'] } : q)) });
const les = (n) => `${n} ${pl(n, 'урок', 'урока', 'уроков')}`, lp = (own, id) => A.lp[own + '_' + id], on = () => all('ls').filter((l) => l.st === 'on');
const courses = () => { const M = new Map(); all('ls').filter((l) => wide() || l.st === 'on').map(NOCOM).sort((a, b) => a.ts - b.ts).forEach((l) => M.set(l.cr, [...(M.get(l.cr) || []), l])); return [...M].map(([cr, L]) => [cr, L.sort((a, b) => (a.no || 0) - (b.no || 0) || a.ts - b.ts)]); };
export const lsLeft = () => on().filter((l) => !lp(A.me.id, l.id)).length, lsAll = () => on().length;
const bar = (n, of) => `<span class="pbr" role="img" aria-label="${n} из ${of}"><i style="width:${of ? Math.round((n / of) * 100) : 0}%"></i></span>`;

export function learn() {
  const C = courses(), W = wide(), O = on(), my = O.filter((l) => lp(A.me.id, l.id)).length, P = W ? team().filter((s) => s.id !== 'own') : [];
  const item = (l, i) => { const p = lp(A.me.id, l.id), x = [p ? 'Пройден ' + dl(dayOf(p.ts)) : '', l.st === 'draft' ? 'Черновик, сотрудники не видят' : '', l.vid ? 'с видео' : '', !p && (l.qz || []).length ? `${l.qz.length} ${pl(l.qz.length, 'вопрос', 'вопроса', 'вопросов')}` : ''].filter(Boolean).join(', '); return `<li${p ? ' class="ok"' : ''}><a href="#/lesson/${l.id}"><i>${p ? ic('check') : i + 1}</i><span><b>${esc(l.n)}</b>${x ? `<small>${x}</small>` : ''}</span></a></li>`; };
  return {
    t: 'Обучение', back: '#/more', act: W && C.length ? `<a class="ib" href="#/lse/new" aria-label="Добавить урок">${ic('plus')}</a>` : '',
    h: `<div class="nar">${C.length ? '' : empty('Уроков пока нет', W ? 'Возьмите готовый курс о работе в CRM и с клиентами или напишите свой урок.' : 'Когда руководитель добавит уроки, они появятся здесь.', W ? '<p class="bts"><button class="bt" type="button" data-a="lsready">Добавить готовый курс</button><a class="bt li" href="#/lse/new">Свой урок</a></p>' : '')}
${C.length && !boss() ? `<div class="lpt"><b>${my === O.length ? 'Все уроки пройдены' : `Пройдено ${my} из ${O.length}`}</b>${bar(my, O.length)}</div>` : ''}${W && P.length && O.length ? sec('Кто прошёл', P.map((s) => { const n = O.filter((l) => lp(s.id, l.id)).length; return `<button class="lpr" type="button" data-a="lpw" data-id="${s.id}"><b>${esc(nameOf(s.id))}</b><span>${n} из ${O.length}</span>${bar(n, O.length)}</button>`; }).join('')) : ''}
${C.map(([cr, L]) => sec(`${esc(cr)} <i>${boss() ? L.length : `${L.filter((l) => lp(A.me.id, l.id)).length} из ${L.length}`}</i>`, `<ol class="lsn">${L.map(item).join('')}</ol>`)).join('')}${W && C.length ? `<p class="bts gap1"><a class="bt li" href="#/lse/new">${ic('plus')}Добавить урок</a></p>` : ''}</div>`,
  };
}
ACT.lsready = async (b) => { b.disabled = true; await act(async () => { const r = await fetch('learn.json'); if (!r.ok) throw new Error('Не получилось загрузить курс. Проверьте интернет'); const L = await r.json(); await op(...L.map((d) => ({ op: 'set', c: 'ls', d, quiet: 1 }))); }, 'Готовый курс добавлен'); b.disabled = false; };
ACT.lpw = (b) => { // что прошёл один сотрудник
  const s = A.st[b.dataset.id], O = on(), n = O.filter((l) => lp(s.id, l.id)).length, rest = O.length - n; sheet(nameOf(s.id), `<p class="sub">Пройдено ${n} из ${O.length}</p>${courses().map(([cr, L]) => `<h3 class="lpc">${esc(cr)}</h3><ul class="lpl">${L.filter((l) => l.st === 'on').map((l) => { const p = lp(s.id, l.id); return `<li${p ? ' class="ok"' : ''}><span>${esc(l.n)}</span><small>${p ? `${dl(dayOf(p.ts))}${p.of ? `, верно ${p.ok || 0} из ${p.of}` : ''}` : 'ещё нет'}</small></li>`; }).join('')}</ul>`).join('')}${rest ? `<p class="bts"><a class="bt wa" target="_blank" rel="noopener" href="${waTo(s.ph, `${s.n}, добрый день! Пройдите, пожалуйста, обучение в CRM, осталось ${les(rest)}, каждый на пару минут: ${SITE}crm/#/learn`)}">${ic('wa')}Напомнить</a></p>` : ''}<p class="hn">«Верно» это ответы с первой попытки. Урок засчитан, когда все ответы верные.</p>`);
};

/* ---------- текст урока: абзацы, списки, шаги ---------- */
const inl = (x) => esc(x).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/https?:\/\/[^\s<]+[^\s<.,)]/g, (u) => `<a class="lk" href="${u}" target="_blank" rel="noopener">${u.replace(/^https?:\/\//, '').slice(0, 48)}</a>`);
export function md(x) {
  const out = []; let k = '', L = []; const end = () => { if (L.length) out.push(k === 'p' ? `<p>${L.join('<br>')}</p>` : `<${k}>${L.map((y) => `<li>${y}</li>`).join('')}</${k}>`); L = []; };
  String(x || '').split('\n').forEach((s) => { const t = s.trim(), m = /^(?:[-•]\s+|(\d+)[.)]\s+)(.+)$/.exec(t), n = !t ? '' : m ? (m[1] ? 'ol' : 'ul') : 'p'; if (n !== k) { end(); k = n; } if (t) L.push(inl(m ? m[2] : t)); }); end(); return out.join('');
}
const YT = /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|(shorts)\/|embed\/|live\/))([\w-]{11})/;
const film = (u) => { if (!u) return ''; const y = YT.exec(u); return y ? `<div class="ytv${y[1] ? ' up' : ''}"><iframe src="https://www.youtube-nocookie.com/embed/${y[2]}?rel=0" title="Видео урока" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" loading="lazy"></iframe></div>` : /\.mp4($|\?)/i.test(u) ? `<video class="lvd" controls playsinline preload="metadata" src="${esc(u)}"></video>` : `<p class="bts"><a class="bt li" href="${esc(u)}" target="_blank" rel="noopener">${ic('play')}Смотреть видео</a></p>`; };
// ответы перемешаны одинаково у всех: порядок зависит от текста, а не от случая
const hash = (s) => [...s].reduce((h, x) => ((h * 31 + x.charCodeAt(0)) >>> 0), 7), mix = (q) => q.a.map((x, i) => [i, x, hash(q.q + x)]).sort((a, b) => a[2] - b[2]);

const T = {}; // первая попытка: сколько ответов верно
export function lesson(id) {
  const l = NOCOM(A.ls[id]); if (!l) return { t: 'Урок', back: '#/learn', h: empty('Урока нет', 'Его удалили или спрятали.', '<a class="bt sm" href="#/learn">Все уроки</a>') };
  const L = (courses().find(([cr]) => cr === l.cr) || [0, [l]])[1], i = L.findIndex((y) => y.id === l.id), flat = courses().flatMap((x) => x[1]), nx = flat.slice(flat.findIndex((y) => y.id === l.id) + 1).find((y) => !lp(A.me.id, y.id)) || L[i + 1], p = lp(A.me.id, id), Q = l.qz || [], files = docsOf('ls', id);
  return {
    t: 'Урок', back: '#/learn', act: wide() ? `<a class="ib" href="#/lse/${l.id}" aria-label="Изменить урок">${ic('edit')}</a>` : '',
    h: `<article class="nar les"><p class="sub">${esc(l.cr)}, урок ${i + 1} из ${L.length}${l.st === 'draft' ? '. Черновик' : ''}</p><h2>${esc(l.n)}</h2>${film(l.vid)}<div class="lsx">${md(l.x)}</div>${(l.ph || []).length ? `<div class="lsp">${l.ph.map((x) => `<img src="${esc(c.img(x.b))}" alt="" width="${x.w}" height="${x.h}" loading="lazy">`).join('')}</div>` : ''}${l.go ? `<p class="bts"><a class="bt li" href="${esc(l.go)}">${GO[l.go] || 'Открыть'}</a></p>` : ''}
${wide() ? docSec('ls', id) : files.length ? sec('Файлы к уроку', docList('ls', id)) : ''}
${p ? `<div class="ak okk"><p><b>Урок пройден</b>${dl(dayOf(p.ts))}${p.of ? `, верных ответов с первого раза ${p.ok || 0} из ${p.of}` : ''}</p>${nx ? `<p class="bts"><a class="bt" href="#/lesson/${nx.id}">Дальше: ${esc(nx.n)}</a></p>` : '<p class="bts"><a class="bt" href="#/learn">Все уроки</a></p>'}</div>`
    : Q.length ? sec('Проверьте себя', `<form class="fm" data-qz novalidate>${Q.map((q, n) => `<fieldset data-n="${n}"><legend>${esc(q.q)}</legend>${mix(q).map(([k, x]) => `<label class="qo"><input type="radio" name="q${n}" value="${k}"><span>${esc(x)}</span></label>`).join('')}</fieldset>`).join('')}${er}<button class="bt go" type="submit">Проверить</button></form>`) : `<p class="bts gap1"><button class="bt" type="button" data-a="lsok" data-id="${l.id}">Урок пройден</button></p>`}</article>`,
    init(el) {
      const f = $('[data-qz]', el); if (!f) return; f.addEventListener('change', (e) => { const s = e.target.closest('fieldset'); s.classList.remove('no'); $('.er', f).hidden = true; });
      f.addEventListener('submit', (e) => { e.preventDefault(); const V = Q.map((_, n) => (f.elements['q' + n].value === '' ? -1 : +f.elements['q' + n].value)), m = $('.er', f), ok = V.filter((v) => v === 0).length; if (V.includes(-1)) { m.textContent = Q.length > 1 ? 'Ответьте на все вопросы' : 'Выберите ответ'; m.hidden = false; return; } T[id] = T[id] || { ok, of: Q.length }; $$('fieldset', f).forEach((s, n) => { s.classList.toggle('no', V[n] !== 0); s.classList.toggle('ok', V[n] === 0); }); if (ok < Q.length) { m.textContent = Q.length - ok > 1 ? 'Есть неверные ответы, они отмечены красным. Перечитайте урок и ответьте ещё раз.' : 'Один ответ неверный, он отмечен красным. Перечитайте урок и ответьте ещё раз.'; m.hidden = false; return; } pass(id, T[id]); });
    },
  };
}
const pass = (id, x = {}) => act(() => set('lp', '', { ls: id, ...x })); // зелёный блок сам скажет, что урок пройден
ACT.lsok = (b) => pass(b.dataset.id);

/* ---------- урок: написать или изменить ---------- */
const key = (id) => 'lse_' + id, MAXQ = 5;
export function lsEdit(id) {
  const l0 = id === 'new' ? null : A.ls[id]; if (!wide()) return { t: 'Урок', back: '#/learn', h: empty('Уроки пишет руководитель', 'Пройти их можно в разделе «Обучение».') }; if (id !== 'new' && !l0) return { t: 'Урок', back: '#/learn', h: empty('Урока нет', 'Его удалили.') };
  const sv = LS.get(key(id)), back = sv && Date.now() - sv.at < 14 * 864e5 && (!l0 || sv.u === l0.u), l = back ? sv.d : l0 || { cr: (courses().slice(-1)[0] || [''])[0] }, Q = l.qz || [], show = Math.min(MAXQ, Q.length + (Q.length ? 0 : 1));
  return {
    t: l0 ? 'Изменить урок' : 'Новый урок', back: l0 ? '#/lesson/' + id : '#/learn', edit: 1,
    h: `<form class="fm ed" id="lsf" novalidate>${back ? '<p class="note">Продолжаем с того места, где вы остановились. <button class="lk" type="button" data-a="lsclear">Начать заново</button></p>' : ''}
<fieldset><legend>Урок</legend>${inp('Название урока', 'n', l.n || '', 'maxlength="120" placeholder="Например, как встретить клиента в офисе"')}<div class="tw">${inp('Курс', 'cr', l.cr || '', 'maxlength="80" list="crs" placeholder="Например, для новых сотрудников"')}${inp('Какой по счёту', 'no', l.no || '', 'inputmode="numeric" maxlength="3" placeholder="Последним"')}</div><datalist id="crs">${courses().map(([x]) => `<option value="${esc(x)}">`).join('')}</datalist></fieldset>
<fieldset><legend>Видео</legend>${inp('Ссылка на видео', 'vid', l.vid || '', 'type="url" inputmode="url" placeholder="https://youtu.be/…"')}<p class="hn">Загрузите видео на YouTube и выберите доступ «По ссылке»: в поиске его не будет, а в уроке оно откроется прямо здесь.</p></fieldset>
<fieldset><legend>Текст</legend>${area('Коротко и по шагам', 'x', l.x || '', 'rows="12" maxlength="20000"')}<p class="hn">Строка с дефисом станет пунктом списка, строка с «1.» шагом. **Важное** в двойных звёздочках будет жирным.</p></fieldset>
<fieldset><legend>Фото</legend><div class="ph" id="lph"></div><label class="bt li addp">${ic('photo')}Добавить фото<input type="file" accept="image/*" multiple id="lfi"></label></fieldset>
<fieldset><legend>Вопросы в конце</legend><p class="sub">Урок засчитается, когда сотрудник ответит верно. Без вопросов он просто нажмёт «Урок пройден».</p>${Array.from({ length: MAXQ }, (_, n) => { const q = Q[n] || { a: [] }; return `<div class="qe" data-q="${n}"${n < show ? '' : ' hidden'}>${inp(`Вопрос ${n + 1}`, 'q' + n, q.q || '', 'maxlength="300"')}${inp('Верный ответ', 'r' + n, q.a[0] || '', 'maxlength="200"')}<div class="tw">${inp('Неверный', 'w' + n, q.a[1] || '', 'maxlength="200"')}${inp('Ещё неверный', 'z' + n, q.a[2] || '', 'maxlength="200"')}</div></div>`; }).join('')}<p class="bts"><button class="bt sm li" type="button" data-qmore>${ic('plus')}Ещё вопрос</button></p></fieldset>
<fieldset><legend>Кнопка под текстом</legend>${sel('Куда ведёт', 'go', [['', 'Без кнопки'], ...Object.entries(GO)], l.go || '')}</fieldset>
${l0 ? '' : '<p class="hn">Файлы (PDF, Word) можно приложить на странице урока, когда сохраните его.</p>'}${er}<div class="sv"><button class="bt" type="submit" value="on">${l0 && l0.st === 'on' ? 'Сохранить' : 'Показать всем'}</button><button class="bt li" type="submit" value="draft">${l0 && l0.st === 'on' ? 'Спрятать' : 'В черновики'}</button></div>${l0 ? '<p class="bts gap1"><button class="bt li red" type="button" data-a="lsdel" data-id="' + id + '">Удалить урок</button></p>' : ''}</form>`,
    init(el) {
      const f = $('#lsf', el), S = shots($('#lph', f), l.ph, { max: 10, change: () => keep() }); let t, done = 0;
      const read = () => { const v = Object.fromEntries(new FormData(f)); return { n: v.n.trim(), cr: v.cr.trim(), no: +v.no || 0, vid: v.vid.trim(), x: v.x.trim(), go: v.go, ph: S.value(), qz: Array.from({ length: MAXQ }, (_, n) => ({ q: v['q' + n].trim(), a: [v['r' + n], v['w' + n], v['z' + n]].map((y) => y.trim()) })).filter((q) => q.q || q.a.some(Boolean)) }; };
      const keep = () => { if (!done && f.isConnected) LS.set(key(id), { d: read(), u: l0 ? l0.u : 0, at: Date.now() }); }, more = () => { $('[data-qmore]', f).hidden = !$('.qe[hidden]', f); }; more();
      f.addEventListener('input', () => { clearTimeout(t); t = setTimeout(keep, 700); }); $('#lfi', f).addEventListener('change', (e) => { S.add([...e.target.files]); e.target.value = ''; }); $('[data-qmore]', f).addEventListener('click', () => { const q = $('.qe[hidden]', f); if (q) { q.hidden = false; $('input', q).focus(); } more(); });
      f.addEventListener('submit', async (e) => {
        e.preventDefault(); const d = read(), st = (e.submitter && e.submitter.value) || 'on', m = $('.er', f), no = (x) => { m.textContent = x; m.hidden = false; m.scrollIntoView({ block: 'center' }); }; m.hidden = true; if (!d.n) return no('Укажите название урока'); if (st === 'on' && !d.x && !d.vid && !d.ph.length) return no('Добавьте текст, видео или фото'); if (S.busy()) return no(`Ещё отправляются фото: ${S.busy()}. Подождите немного.`); const bad = d.qz.findIndex((q) => !q.q || !q.a[0] || !q.a[1]); if (bad >= 0) return no(`Вопрос ${bad + 1}: нужны сам вопрос, верный ответ и хотя бы один неверный`); d.qz = d.qz.map((q) => ({ q: q.q, a: q.a.filter(Boolean) }));
        const B = $$('[type=submit]', f); B.forEach((x) => { x.disabled = true; }); try { const r = await set('ls', l0 ? id : '', { ...d, st }); done = 1; clearTimeout(t); LS.del(key(id)); toast(st === 'on' ? 'Сотрудники видят урок' : 'Урок в черновиках'); go('#/lesson/' + r.docs.find((x) => x[0] === 'ls')[1]); } catch (x) { no(x.message); if (!x.code) console.error(x); B.forEach((y) => { y.disabled = false; }); }
      });
    },
  };
}
ACT.lsclear = () => ask('Начать заново?', 'Всё, что вы ввели и не сохранили, пропадёт.', 'Начать заново').then((y) => { if (y) { LS.del(key(location.hash.split('/')[2] || 'new')); go(location.hash); } });
ACT.lsdel = async (b) => { const l = A.ls[b.dataset.id]; if (l && (await ask('Удалить урок?', `${esc(l.n)}. Вместе с файлами и отметками, кто его прошёл. Вернуть нельзя.`, 'Удалить')) && (await act(() => op({ op: 'del', c: 'ls', id: l.id }), 'Удалили'))) { LS.del(key(l.id)); go('#/learn'); } };
