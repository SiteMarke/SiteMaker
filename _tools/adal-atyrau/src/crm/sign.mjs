// CRM: договор онлайн. PDF из документов подписывают обе стороны ЭЦП в eGov Mobile, готовый файл с подписями ложится рядом с договором.
import { A, $, ic, esc, all, wide, op, set, act, api, toast, sheet, ask, dl, dayOf, hm, take, hooks, copy, phf, waTo, SITE, DEMO } from './core.mjs';
import { ACT } from './parts.mjs';

export const sgOf = (dc) => all('sg').find((s) => s.dc === dc && s.st !== 'off');
export const sgLine = (d) => { const s = sgOf(d.id); return !s ? '' : s.st === 'done' ? 'подписан обеими сторонами' : s.c ? 'ждёт подписи центра' : s.a ? 'ждёт подписи клиента' : 'на подписи'; };
export const canSign = (d) => !DEMO && d.x === 'pdf' && !d.ls && d.t !== 'sig';
const url = (s, k) => `${SITE}podpis/?k=${s.id}-${k}`, side = (n, y, b) => `<li${y ? ' class="ok"' : ''}><i>${y ? ic('check') : ''}</i><span><b>${n}</b><small>${y ? `${y.n ? esc(y.n) + ', ' : ''}${dl(dayOf(y.t))} в ${hm(y.t)}` : 'ещё не подписано'}</small></span>${y ? '' : b}</li>`;
export function signSheet(d) {
  const s = sgOf(d.id); if (!s) {
    return sheet('Подписать онлайн', `<p class="tx">Договор подпишут обе стороны своей ЭЦП в приложении eGov Mobile. Приезжать в офис не нужно.</p><ul class="nts"><li>Подходит для договора услуг, аренды и задатка.</li><li>Для купли-продажи квартиры одной ЭЦП мало: право всё равно регистрируют. Как оформить такую сделку, решите с юристом.</li><li>Проверьте файл сейчас: после первой подписи его уже не изменить.</li></ul><p class="bts"><button class="bt" type="button" data-v="go">Отправить на подпись</button></p><p class="hn">Подписи проверяет и хранит сервис SIGEX. Бесплатно у него до 40 документов в месяц, файл до 3,5 МБ.</p>`, { pick: async (v, close, b) => { b.disabled = true; const r = await act(() => api('/crm/sign', { json: { dc: d.id } }).then((x) => { take(x.docs); return x; })); b.disabled = false; if (r) { close(); setTimeout(() => signSheet(d), 80); } } });
  }
  const l = s.ld && A.ld[s.ld], o = s.ob && A.ob[s.ob], pv = (o && o.pv) || {}, ph = l ? l.ph : pv.op || '', n = l ? l.n : pv.on || '', cu = url(s, s.kc), kk = l && l.lang === 'kk', text = kk ? `Сәлеметсіз бе${n ? ', ' + n : ''}! «${s.n}» дайын. Оқып шығып, eGov Mobile арқылы телефоннан қол қойыңыз:\n${cu.replace(SITE, SITE + 'kz/')}` : `Здравствуйте${n ? ', ' + n : ''}! «${s.n}» готов. Прочитайте его и подпишите с телефона через eGov Mobile:\n${cu}`;
  sheet(s.st === 'done' ? 'Договор подписан' : 'Договор на подписи', `<p class="big">${esc(s.n)}</p><ul class="sgs">${side('Центр «Адал»', s.a, s.ka ? `<a class="bt sm" target="_blank" rel="noopener" href="${esc(url(s, s.ka))}">Подписать</a>` : '<small class="r">Подписывает руководитель</small>')}${side(n ? 'Клиент: ' + esc(n) : 'Клиент', s.c, '')}</ul>${s.st === 'done' ? (s.card && A.dc[s.card] ? `<p class="bts"><button class="bt" type="button" data-a="doc" data-id="${s.card}">${ic('doc')}Открыть подписанный</button></p>` : '<p class="bts"><button class="bt" type="button" data-v="card">Собрать файл с подписями</button></p>')
    : `${s.c ? '' : `<p class="bts"><a class="bt wa" target="_blank" rel="noopener" href="${ph ? waTo(ph, text) : 'https://wa.me/?text=' + encodeURIComponent(text)}">${ic('wa')}Отправить клиенту</a><button class="bt li" type="button" data-v="copy">${ic('copy')}Скопировать ссылку</button></p>${ph ? `<p class="hn">Уйдёт на ${phf(ph)}</p>` : ''}`}<p class="bts"><button class="bt li red" type="button" data-v="off">Отменить подписание</button></p>`}`, {
    pick: async (v, close) => {
      if (v === 'copy') return copy(cu, 'Ссылка скопирована'); if (v === 'card') return void act(() => api('/crm/sign/card', { json: { id: s.id } }).then((x) => take(x.docs)), 'Файл готов').then((r) => { if (r) { close(); hooks.paint(); } });
      if (v === 'off' && (await ask('Отменить подписание?', 'Ссылка у клиента перестанет работать. Договор останется в документах, его можно отправить снова.', 'Отменить', 'Оставить'))) { close(); act(() => set('sg', s.id, { st: 'off' }), 'Отменили'); }
    },
  });
}
ACT.sign = (b) => { const d = A.dc[b.dataset.id]; if (d) signSheet(d); };
