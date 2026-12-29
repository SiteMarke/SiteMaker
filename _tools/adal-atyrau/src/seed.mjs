// Первые данные: объект, который прислала Бибинур 29.12.2026, и она сама. Дальше всё меняют в CRM.
import { toXY } from './geo.mjs';
const T = Date.parse('2026-12-29T11:36:00Z'), L = ['yard', 'liv', 'kit', 'bed', 'bath', 'hall', 'liv', 'yard', 'bed', 'bath', 'balc', 'liv', 'bath', 'entr', 'entr', 'yard', 'balc'];
export const STAFF = [{ id: 'own', n: 'Бибинур', nk: 'Бибінұр', ph: '77088207752', t: 'Руководитель', tk: 'Басшы', web: 1, ts: T, u: T }];
export const OBJS = [{
  id: 1, st: 'on', deal: 'sale', kind: 'flat', rooms: 2, area: 74, floor: 1, floors: 5, year: 2022, cond: 'с ремонтом', cx: 'Caspian Park', dist: 'nursaya', side: 'eu', at: toXY(47.107242, 51.848312),
  addr: { ru: 'пр. Абулхайр-хана, 56а', kk: 'Әбілқайыр хан даңғылы, 56а' }, has: ['glass', 'dom', 'play'],
  tx: {
    ru: 'Просторная квартира с ремонтом, заезжай и живи. Отличный вариант для тех, кто ищет готовую квартиру без дополнительных затрат на ремонт.',
    kk: 'Жөндеуі бар кең пәтер, бірден көшіп кіруге дайын. Жөндеуге қосымша қаражат жұмсамай, дайын пәтер іздегендерге қолайлы нұсқа.',
  },
  ph: L.map((l, i) => { const n = String(i + 1).padStart(2, '0'); return { b: `g/1/${n}.webp`, t: `g/1/${n}-s.webp`, w: 900, h: 1600, l }; }), own: 'own', by: 'own', ts: T, pts: T, cts: T, u: T,
}];
