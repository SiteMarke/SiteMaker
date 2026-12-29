// Дело одной строкой: «завтра в 10 забрать ключи» превращается в день, время и текст. Без DOM, проверяется в test/api.mjs
import { addD, dow } from '../core.mjs';
const WD = ['понедельник', 'вторник', 'среду', 'четверг', 'пятницу', 'субботу', 'воскресенье'], MG = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'], p2 = (n) => String(n).padStart(2, '0'), H = '([01]?\\d|2[0-3])';
const NOT = '(?! (?:подъезд|квартир|дом|этаж|банк|офис|мкр|микрорайон|агентств|адрес|комнат|млн|тыс|%))'; // «в 5 подъезд» это не пять часов
const TIME = [
  [new RegExp(` (?:в |к |на )?${H}:([0-5]\\d)(?=[ ,.!])`, 'i')], [new RegExp(`(?:^ (?:в )?| в | к )${H}\\.([0-5]\\d)(?=[ ,])`, 'i')],
  [new RegExp(` (?:в |к )?${H}() (?:ч|час|часа|часов)(?=[ ,.!])`, 'i'), 1], [new RegExp(`^ в ${H}()(?= )${NOT}`, 'i'), 1], [new RegExp(` (?:в|к) ${H}()(?=[ ,.!]*$)`, 'i'), 1],
];
export function say(s, today, d0 = today) {
  let x = ' ' + String(s || '').trim().replace(/\s+/g, ' ') + ' ', d = '', tm = '', m; const all = x.trim(), cut = () => { x = ' ' + (x.slice(0, m.index) + ' ' + x.slice(m.index + m[0].length)).replace(/ +/g, ' ').replace(/^[ ,.!-]+/, ''); };
  if ((m = / (сегодня|завтра|послезавтра)(?=[ ,.!])/i.exec(x))) { d = addD(today, ['сегодня', 'завтра', 'послезавтра'].indexOf(m[1].toLowerCase())); cut(); }
  else if ((m = new RegExp(` во? (${WD.join('|')})(?=[ ,.!])`, 'i').exec(x))) { d = addD(today, 1); while (dow(d) !== WD.indexOf(m[1].toLowerCase()) + 1) d = addD(d, 1); cut(); }
  else if ((m = new RegExp(` (?:на )?([0-2]?\\d|3[01]) (${MG.join('|')})(?=[ ,.!])`, 'i').exec(x)) && +m[1]) { const M = MG.indexOf(m[2].toLowerCase()) + 1, y = +today.slice(0, 4), z = (n) => `${n}-${p2(M)}-${p2(m[1])}`; if (+m[1] <= new Date(Date.UTC(y, M, 0)).getUTCDate()) { d = z(y) < today ? z(y + 1) : z(y); cut(); } }
  for (const [r, bare] of TIME) if ((m = r.exec(x))) { const h = +m[1]; tm = p2(bare && h > 0 && h < 8 ? h + 12 : h) + ':' + (m[2] || '00'); cut(); break; } // «в 3» это 15:00
  x = x.replace(/^[ ,.!-]+|[ ,-]+$/g, ''); if (!x) x = all; return { x: x[0] ? x[0].toUpperCase() + x.slice(1) : '', d: d || d0, tm, t: /^(позвон|перезвон|звонок|набрать|созвон)/i.test(x) ? 'call' : 'other' };
}
