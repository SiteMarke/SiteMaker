(() => {
'use strict';
const API = (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? window.GH_API_LOCAL : '') || 'https://golden-api.tamerlankajrolla2.workers.dev'; /* сервер кабинета; если он молчит, объекты берутся из data.js, а заявки уходят в WhatsApp */
const SM = { wa: '77476128411', phone: '8 747 612 84 11' };
const PAGE = 20;

/* ---------------- default content (admin can override) ---------------- */
const DEF = window.GH_DEF;
/* map: only objects with an exact point (set in the admin) are shown */
const DC = {};
const CITY = [52.2871, 76.9674];
const CITY_C = { pavlodar: [52.2871, 76.9674], aksu: [52.0406, 76.9266] };

/* ---------------- state ---------------- */
const LS = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
const LSset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const S = {
  items: [], sold: [], C: { ...DEF }, loaded: false, failed: false,
  lang: LS('gh_lang', 'ru'), theme: LS('gh_theme', 'light'),
  fav: new Set(LS('gh_fav', [])), recent: LS('gh_recent', []),
};

/* ---------------- utils ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const t = (k, v) => { const L = window.GH_T; let s = (L[S.lang] && L[S.lang][k]) ?? L.ru[k] ?? k; if (v) for (const x in v) s = s.split('{' + x + '}').join(v[x]); return s; };
const nf = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const num = (n) => (n == null ? '' : String(Math.round(n * 10) / 10).replace('.', ','));
const money = (n) => (n ? nf(n) + ' ₸' : '—');
const short = (n) => { if (!n) return '—'; if (n >= 1e6) return String(Math.round(n / 1e5) / 10).replace('.', ',') + (S.lang === 'kz' ? ' млн' : ' млн'); return nf(Math.round(n / 1000)) + (S.lang === 'kz' ? ' мың' : ' тыс'); };
const digits = (s) => String(s || '').replace(/\D/g, '');
const waNum = (p) => { let d = digits(p); if (d.length === 11 && d[0] === '8') d = '7' + d.slice(1); if (d.length === 10) d = '7' + d; return d; };
const telHref = (p) => 'tel:+' + waNum(p);
const waHref = (p, text) => 'https://wa.me/' + waNum(p) + (text ? '?text=' + encodeURIComponent(text) : '');
const plural = (n, f) => { n = Math.abs(n) % 100; const n1 = n % 10; if (n > 10 && n < 20) return f[2]; if (n1 > 1 && n1 < 5) return f[1]; if (n1 === 1) return f[0]; return f[2]; };
const nObj = (n) => (S.lang === 'kz' ? n + ' нысан' : n + ' ' + plural(n, ['объект', 'объекта', 'объектов']));
const nViews = (n) => n + ' ' + (S.lang === 'kz' ? t('views') : plural(n, ['просмотр', 'просмотра', 'просмотров']));
const cases = () => (Array.isArray(C().cases) && C().cases.length ? C().cases : window.GH_CASES || []);
/* примерный платёж: условия расчёта меняются в кабинете */
const calc = () => ({ r: 16.5, d: 20, y: 20, ...(C().calc || {}) });
const yrs = (n) => n + ' ' + (S.lang === 'kz' ? 'жыл' : n % 10 === 1 && n % 100 !== 11 ? 'год' : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? 'года' : 'лет');
const payOf = (price, d) => { const k = calc(); return annuity(price * (1 - (d == null ? k.d : d) / 100), k.y, k.r); };
const canPay = (o) => o.deal !== 'rent' && o.status !== 'sold' && o.price && (o.kind === 'flat' || o.kind === 'house');
const round = (n, k) => Math.round(n / k) * k;
const MON = { ru: ['янв.', 'фев.', 'мар.', 'апр.', 'мая', 'июн.', 'июл.', 'авг.', 'сен.', 'окт.', 'ноя.', 'дек.'], kz: ['қаң.', 'ақп.', 'нау.', 'сәу.', 'мам.', 'мау.', 'шіл.', 'там.', 'қыр.', 'қаз.', 'қар.', 'жел.'] };
const rel = (ts) => { if (!ts) return ''; const d = new Date(ts), n = new Date(); const d0 = new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime(); if (ts >= d0) return t('today'); if (ts >= d0 - 864e5) return t('yesterday'); return d.getDate() + ' ' + MON[S.lang === 'kz' ? 'kz' : 'ru'][d.getMonth()] + (d.getFullYear() !== n.getFullYear() ? ' ' + d.getFullYear() : ''); };
const photoURL = (k) => (/\//.test(k) ? k : API + '/p/' + k);
const hashCode = (s) => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
const AVC = ['#1B2A5E', '#8A6A1E', '#2563EB', '#0E9F6E', '#F59E0B', '#DB2777', '#0891B2', '#9333EA', '#EA580C', '#16A34A'];
const initials = (n) => String(n || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
const ava = (m, cls = '') => m && m.photo ? `<span class="ava ${cls}"><img src="${esc(photoURL(m.photo))}" alt="" loading="lazy"></span>` : `<span class="ava ${cls}" style="background:${AVC[hashCode(m ? m.name : '?') % AVC.length]}">${esc(initials(m ? m.name : '?'))}</span>`;
let toastT;
const toast = (m) => { $$('.toast').forEach((x) => x.remove()); const d = document.createElement('div'); d.className = 'toast'; d.textContent = m; document.body.appendChild(d); clearTimeout(toastT); toastT = setTimeout(() => d.remove(), 2200); };
const C = () => S.C;
const team = () => (Array.isArray(C().team) && C().team.length ? C().team : DEF.team);
const agentOf = (o) => team().find((m) => m.id === o.agent) || team()[0];
const siteURL = () => location.href.split('#')[0];
const objURL = (o) => siteURL() + '#/a/' + o.id;

/* ---------------- icons ---------------- */
const P = {
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  map: '<path d="M14.1 6.06 9.9 3.94a2 2 0 0 0-1.8 0L3.55 6.22A1 1 0 0 0 3 7.11V20a1 1 0 0 0 1.45.9l3.65-1.84a2 2 0 0 1 1.8 0l4.2 2.12a2 2 0 0 0 1.8 0l4.55-2.28a1 1 0 0 0 .55-.89V4a1 1 0 0 0-1.45-.9l-3.65 1.84a2 2 0 0 1-1.8 0Z"/><path d="M15 5.76v15M9 3.24v15"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  cam: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z"/><circle cx="12" cy="13" r="3"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  filter: '<path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3Z"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  r: '<path d="m9 18 6-6-6-6"/>', l: '<path d="m15 18-6-6 6-6"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1Z"/><path d="m9 12 2 2 4-4"/>',
  bld: '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>',
  house: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .71-1.53l7-6a2 2 0 0 1 2.58 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
  store: '<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4M2 7h20M22 7v3a2 2 0 0 1-2 2 2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"/>',
  key: '<path d="m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4"/><path d="m21 2-9.6 9.6"/><circle cx="7.5" cy="15.5" r="5.5"/>',
  pct: '<path d="M19 5 5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
  star: '<path d="M11.5 2.3a.5.5 0 0 1 1 0l2.3 4.7a2 2 0 0 0 1.5 1.1l5.2.8a.5.5 0 0 1 .3.9l-3.8 3.7a2 2 0 0 0-.6 1.8l.9 5.2a.5.5 0 0 1-.8.6l-4.6-2.5a2 2 0 0 0-1.9 0l-4.6 2.5a.5.5 0 0 1-.8-.6l.9-5.2a2 2 0 0 0-.6-1.8L1.9 9.8a.5.5 0 0 1 .3-.9l5.2-.8A2 2 0 0 0 8.9 7Z"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
  gear: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2Z"/><circle cx="12" cy="12" r="3"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5Z"/>',
  bolt: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
  down: '<path d="M16 17h6v-6"/><path d="m22 17-8.5-8.5-5 5L2 7"/>',
  spark: '<path d="M9.94 15.5A2 2 0 0 0 8.5 14.06l-6.14-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.14a.5.5 0 0 1 .96 0L14.06 8.5A2 2 0 0 0 15.5 9.94l6.14 1.58a.5.5 0 0 1 0 .96L15.5 14.06a2 2 0 0 0-1.44 1.44l-1.58 6.14a.5.5 0 0 1-.96 0Z"/>',
  cal: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  doc: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M10 9H8M16 13H8M16 17H8"/>',
  play: '<circle cx="12" cy="12" r="10"/><path d="m10 8 6 4-6 4Z"/>',
  user: '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
  more: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
  tag: '<path d="M12.59 2.59A2 2 0 0 0 11.17 2H4a2 2 0 0 0-2 2v7.17a2 2 0 0 0 .59 1.42l8.7 8.7a2.43 2.43 0 0 0 3.42 0l6.58-6.58a2.43 2.43 0 0 0 0-3.42Z"/><circle cx="7.5" cy="7.5" r=".5"/>',
  sofa: '<path d="M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3"/><path d="M2 16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0ZM4 18v2M20 18v2"/>',
  land: '<path d="M2 22 16 8M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94ZM7.47 8.53 9 7l1.53 1.53a3.5 3.5 0 0 1 0 4.94L9 15l-1.53-1.53a3.5 3.5 0 0 1 0-4.94ZM11.47 4.53 13 3l1.53 1.53a3.5 3.5 0 0 1 0 4.94L13 11l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"/>',
  ig: '<rect width="20" height="20" x="2" y="2" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37zM17.5 6.5h.01"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  roof: '<path d="M2 12 12 3l10 9"/><path d="M5 10v10h14V10"/>',
};
const ic = (n, cls = '') => n === 'wa'
  ? `<svg class="${cls}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.11.57-.08 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.27-.2-.57-.35m-5.42 7.4h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.17-3.48-8.41Z"/></svg>`
  : `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;
const LOGO = '<svg viewBox="0 0 100 100" aria-hidden="true" fill="currentColor"><circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" stroke-width="7.5"/><circle cx="50" cy="50" r="36.4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M54.5 21.5v36L49.6 54.6 44 57.8v-3l3.6-3.2-4-4 4-4-4-4 4-4-4-4 4-4-3.4-2.6z"/><path d="M57 27l3 2.6v31.2l-3-1.8z"/><path d="M50 57.5 67.5 67.6v5.2L50 62.8 32.5 72.8v-5.2z"/><path d="M34.5 76l4.5-2.6v10.4l-4.5-2.4zM65.500 76 61 73.400v10.4l4.5-2.4z"/><path d="M45.400 68.500h4v4h-4zM50.600 68.500h4v4h-4zM45.400 73.700h4v4h-4zM50.600 73.700h4v4h-4z"/></svg>';
const isIG = (u) => /instagram\.com\/(reel|p|tv)\//.test(u || '');
const igEmbed = (u) => { const m = String(u || '').match(/instagram\.com\/(reel|p|tv)\/([\w-]+)/); return m ? 'https://www.instagram.com/' + (m[1] === 'tv' ? 'reel' : m[1]) + '/' + m[2] + '/embed' : ''; };
const cityName = (c) => t(c === 'aksu' ? 'aksu' : 'pavlodar');
const kzAddr = (s) => (S.lang === 'kz' ? String(s || '').replace(/(\S+)\s*мкр/g, '$1 ш/а').replace(/дом\s+(\S+)/g, '$1-үй') : s);
/* send a request from the site to the CRM (admin → «Заявки») */
const hit = (k, a) => { try { fetch(API + '/hit', { method: 'POST', body: JSON.stringify({ k, a: a || '' }), keepalive: true }).catch(() => {}); } catch (e) {} };
async function sendLead(type, name, phone, data, obj) {
  if (!API) return false;
  try {
    const r = await fetch(API + '/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true, body: JSON.stringify({ type, name, phone, data, obj: obj || null, website: '' }) });
    return r.ok;
  } catch (e) { return false; }
}
const telOk = (p) => digits(p).length >= 10;

/* ---------------- object helpers ---------------- */
const KINDS = ['flat', 'house', 'commercial', 'land', 'business'];
function otitle(o) {
  const parts = [];
  if (o.kind === 'flat' && !o.title) parts.push(o.rooms ? t('r_flat', { r: o.rooms }) : t('flat'));
  else if (o.kind === 'house') parts.push(o.title ? o.title + (o.rooms ? ', ' + o.rooms + (S.lang === 'kz' ? ' бөлме' : ' комн.') : '') : o.rooms ? t('r_house', { r: o.rooms }) : t('house'));
  else if (o.kind === 'flat' && o.title) parts.push(o.title);
  else if (o.title) parts.push(o.title);
  else parts.push(t(o.kind));
  if (o.area) parts.push(num(o.area) + ' ' + t('m2'));
  if (o.kind === 'flat' && o.floor) parts.push(o.floors ? t('fl', { f: o.floor, t: o.floors }) : t('fl1', { f: o.floor }));
  if ((o.kind === 'house' || o.kind === 'land') && o.land) parts.push(t('sot', { n: num(o.land) }));
  return parts.join(' · ');
}
const oaddr = (o) => [cityName(o.city), o.complex ? (S.lang === 'kz' ? 'ТҮК ' : 'ЖК ') + o.complex : '', kzAddr(o.district), kzAddr(o.address)].filter(Boolean).join(', ');
const ppm = (o) => (o.price && o.area && o.deal === 'sale' && (o.kind === 'flat' || o.kind === 'house' || o.kind === 'commercial') ? Math.round(o.price / o.area) : 0);
const priceTxt = (o) => (o.price ? nf(o.price) + ' ' + (o.deal === 'rent' ? (o.rent_period === 'day' ? t('per_day') : t('per_month')) : '₸') : (S.lang === 'kz' ? 'Келісім бойынша' : 'Цена договорная'));
const isDown = (o) => o.price_old && o.price && o.price_old > o.price;
const isNewB = (o) => o.newb || (o.year && o.year >= new Date().getFullYear() - 1);
function badges(o, max = 3) {
  const b = [];
  if (o.status === 'sold') b.push(`<span class="bdg sold">${t('b_sold')}</span>`);
  if (o.status === 'deposit') b.push(`<span class="bdg dep">${t('b_dep')}</span>`);
  if (o.hot) b.push(`<span class="bdg hot">${ic('flame')}${t('b_hot')}</span>`);
  if (o.urgent) b.push(`<span class="bdg urg">${ic('bolt')}${t('b_urg')}</span>`);
  if (isDown(o)) b.push(`<span class="bdg down">${ic('down')}${t('b_down')}</span>`);
  if (isNewB(o) && o.kind === 'flat') b.push(`<span class="bdg new">${t('b_new')}</span>`);
  return b.slice(0, max).join('');
}
function coords(o) {
  if (o.lat && o.lng) return { lat: o.lat, lng: o.lng, approx: !o.precise };
  const key = Object.keys(DC).find((k) => o.district && o.district.toLowerCase().replace(/ё/g, 'е').includes(k));
  const base = key ? DC[key] : null;
  if (!base) return null;
  const h = hashCode('x' + o.id), a = (h % 360) * Math.PI / 180, r = 0.0012 + ((h >> 3) % 100) / 100 * 0.0035;
  return { lat: base[0] + Math.sin(a) * r, lng: base[1] + Math.cos(a) * r * 1.6, approx: true };
}

/* ---------------- card renderers ---------------- */
function phBlock(o, big = false) {
  const ph = o.photos || [];
  const sold = o.status === 'sold';
  const big1 = o.kind === 'flat' && o.rooms ? (S.lang === 'kz' ? o.rooms + ' бөлме' : o.rooms + '-комн.') : (o.title || t(o.kind));
  const img = ph.length
    ? `<img src="${esc(photoURL(big ? ph[0].b : ph[0].t || ph[0].b))}" alt="${esc(otitle(o))}" loading="lazy" decoding="async" data-i="0">`
    : `<div class="nophoto bs${hashCode('n' + o.id) % 4}"><svg class="roof" viewBox="0 0 64 30" aria-hidden="true"><path d="M4 26 32 4l28 22" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg><b>${esc(big1)}</b><span>${o.area ? num(o.area) + ' м²' : ''}${o.area && o.floor ? ' · ' : ''}${o.floor ? (o.floors ? o.floor + '/' + o.floors : o.floor) + (S.lang === 'kz' ? ' қабат' : ' эт.') : ''}</span><small>${esc(kzAddr(o.district) || cityName(o.city))}</small>${o.video ? `<em>${ic('play')}${t('vid')}</em>` : ''}</div>`;
  const zones = ph.length > 1 ? `<div class="zones">${ph.slice(0, 6).map((_, i) => `<span data-z="${i}"></span>`).join('')}</div><div class="dots">${ph.slice(0, 6).map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>` : '';
  const pc = ph.length ? `<span class="pc">${ic('cam')}${ph.length}${o.video ? ' · ' + ic('play') : ''}</span>` : '';
  return `<div class="ph" data-ph="${o.id}">${img}${zones}<div class="badges">${badges(o)}</div>${sold ? '' : favBtn(o.id)}${pc}</div>`;
}
const favBtn = (id) => `<button class="fav ${S.fav.has(id) ? 'on' : ''}" data-fav="${id}" aria-label="${t('nav_fav')}">${ic('heart')}</button>`;
function card(o) {
  const p = ppm(o);
  return `<article class="card"><a href="#/a/${o.id}">${phBlock(o)}</a>
  <a class="cb" href="#/a/${o.id}">
    <div class="price">${priceTxt(o)}${isDown(o) ? `<s>${nf(o.price_old)}</s>` : ''}</div>
    ${canPay(o) ? `<div class="mpay">${t('pm', { p: money(round(payOf(o.price), 1000)) })}</div>` : p ? `<div class="ppm">${nf(p)} ${t('per_m2')}</div>` : ''}
    <div class="ttl">${esc(otitle(o))}</div>
    <div class="addr">${ic('pin')}<span>${esc(oaddr(o))}</span></div>
    <div class="meta"><span>${ic('clock')}${rel(o.created)}</span>${o.views ? `<span>${ic('eye')}${o.views}</span>` : ''}</div>
  </a></article>`;
}
function rowCard(o) {
  const p = ppm(o), m = agentOf(o);
  const tags = [];
  if (o.video && o.photos && o.photos.length) tags.push(`<span class="tag v">${ic('play')}${t('vid')}</span>`);
  if (o.mortgage) tags.push(`<span class="tag g">${ic('check')}${t('mortgage_ok')}</span>`);
  if (o.bargain) tags.push(`<span class="tag">${ic('tag')}${t('b_barg')}</span>`);
  if (o.furniture && !/без/i.test(o.furniture)) tags.push(`<span class="tag">${ic('sofa')}${esc(o.furniture)}</span>`);
  if (o.condition) tags.push(`<span class="tag">${esc(o.condition)}</span>`);
  if (o.material) tags.push(`<span class="tag">${esc(o.material)}</span>`);
  if (o.year) tags.push(`<span class="tag">${o.year} ${S.lang === 'kz' ? 'ж.' : 'г.'}</span>`);
  const snip = (o.descr || o.near || '').replace(/\s+/g, ' ').slice(0, 220);
  const msg = t('wa_obj', { id: o.id, t: otitle(o), p: priceTxt(o), u: objURL(o) });
  return `<article class="row" data-id="${o.id}"><a href="#/a/${o.id}">${phBlock(o)}</a>
  <div class="cb">
    <div class="top"><div><div class="price">${priceTxt(o)}${isDown(o) ? `<s>${nf(o.price_old)}</s>` : ''}</div>${p ? `<div class="ppm">${nf(p)} ${t('per_m2')}</div>` : ''}</div></div>
    <a class="ttl" href="#/a/${o.id}">${esc(otitle(o))}</a>
    <div class="addr">${ic('pin')}<span>${esc(oaddr(o))}</span></div>
    ${snip ? `<div class="snip">${esc(snip)}</div>` : ''}
    ${tags.length ? `<div class="tags">${tags.slice(0, 5).join('')}</div>` : ''}
    <div class="bot"><div class="ag-mini">${ava(m)}<div><b>${esc(m.name)}</b><br>${rel(o.created)}${o.views ? ' · ' + nViews(o.views) : ''}</div></div>
    <div class="acts"><a class="btn sm gh" href="${telHref(m.phone || C().phone)}" aria-label="${t('call')}">${ic('phone')}</a><a class="btn sm wa" href="${waHref(m.wa || m.phone || C().phone, msg)}" target="_blank" rel="noopener">${ic('wa')}<span class="hide-s">${t('wa')}</span></a></div></div>
  </div></article>`;
}

/* ---------------- filters ---------------- */
const FKEYS = ['deal', 'city', 'kind', 'rooms', 'pmin', 'pmax', 'amin', 'amax', 'fmin', 'fmax', 'nf', 'nl', 'ymin', 'mat', 'cond', 'd', 'ph', 'mo', 'ur', 'dn', 'fu', 'bg', 'nb', 'hot', 'agent', 'vid', 'sort', 'view', 'q'];
function parseQ(q) { const p = new URLSearchParams(q || ''); const f = {}; FKEYS.forEach((k) => { const v = p.get(k); if (v != null && v !== '') f[k] = v; }); if (!f.deal) f.deal = 'sale'; return f; }
function buildQ(f) { const p = new URLSearchParams(); FKEYS.forEach((k) => { if (f[k] != null && f[k] !== '' && !(k === 'deal' && f[k] === 'sale') && !(k === 'sort' && f[k] === 'new') && !(k === 'view' && f[k] === 'list')) p.set(k, f[k]); }); const s = p.toString(); return s ? '?' + s : ''; }
const listOf = (v) => (v ? String(v).split('|').filter(Boolean) : []);
function match(o, f) {
  if (f.deal && o.deal !== f.deal) return false;
  if (f.city && (o.city || 'pavlodar') !== f.city) return false;
  if (f.vid && !o.video) return false;
  if (f.kind && o.kind !== f.kind) return false;
  if (f.rooms) { const rs = listOf(f.rooms).map(Number); const r = o.rooms || 0; if (!rs.some((x) => (x >= 4 ? r >= x : r === x))) return false; }
  const pr = o.price || 0;
  if (f.pmin && pr < +f.pmin) return false;
  if (f.pmax && (!pr || pr > +f.pmax)) return false;
  if (f.amin && (o.area || 0) < +f.amin) return false;
  if (f.amax && (!o.area || o.area > +f.amax)) return false;
  if (f.fmin && (o.floor || 0) < +f.fmin) return false;
  if (f.fmax && (!o.floor || o.floor > +f.fmax)) return false;
  if (f.nf && o.floor === 1) return false;
  if (f.nl && o.floor && o.floors && o.floor === o.floors) return false;
  if (f.ymin && (o.year || 0) < +f.ymin) return false;
  if (f.mat && !listOf(f.mat).some((m) => (o.material || '').toLowerCase().includes(m.toLowerCase()))) return false;
  if (f.cond && !listOf(f.cond).includes(o.condition)) return false;
  if (f.d && !listOf(f.d).includes(o.district)) return false;
  if (f.ph && !(o.photos && o.photos.length)) return false;
  if (f.mo && !o.mortgage) return false;
  if (f.ur && !o.urgent) return false;
  if (f.dn && !isDown(o)) return false;
  if (f.fu && !(o.furniture && !/без/i.test(o.furniture))) return false;
  if (f.bg && !o.bargain) return false;
  if (f.nb && !isNewB(o)) return false;
  if (f.hot && !(o.hot || o.featured || o.urgent)) return false;
  if (f.agent && o.agent !== f.agent) return false;
  if (f.q) { const q = f.q.toLowerCase(); if (!(otitle(o) + ' ' + oaddr(o) + ' ' + (o.descr || '') + ' ' + o.id).toLowerCase().includes(q)) return false; }
  return true;
}
function sortL(arr, s) {
  const a = arr.slice();
  const tie = (x, y) => (y.featured - x.featured) || (y.created - x.created) || (y.id - x.id);
  if (s === 'cheap') a.sort((x, y) => (x.price || 9e15) - (y.price || 9e15));
  else if (s === 'exp') a.sort((x, y) => (y.price || 0) - (x.price || 0));
  else if (s === 'ppm') a.sort((x, y) => (ppm(x) || 9e15) - (ppm(y) || 9e15));
  else if (s === 'area') a.sort((x, y) => (y.area || 0) - (x.area || 0));
  else a.sort((x, y) => (y.created - x.created) || (y.id - x.id));
  return a;
}
const hasMap = () => S.items.some((o) => o.lat && o.lng);
const countBy = (arr, fn) => { const m = {}; arr.forEach((o) => { const k = fn(o); if (k) m[k] = (m[k] || 0) + 1; }); return m; };

/* ---------------- data ---------------- */
function applyData(d) {
  S.items = (d.items || []).map((o) => ({ ...o, featured: !!o.featured, created: o.created || 0 }));
  S.sold = d.sold || [];
  S.C = { ...DEF, ...(d.content || {}) };
  ['team', 'reviews'].forEach((k) => { if (!Array.isArray(S.C[k]) || !S.C[k].length) S.C[k] = DEF[k]; });
  S.loaded = true; S.failed = false;
}
async function load() {
  if (!API) { applyData(window.GH_DATA); render(); return; }
  const cached = LS('gh_cache', null);
  if (cached && cached.items) { applyData(cached); render(); }
  try {
    const r = await fetch(API + '/objects', { cache: 'no-cache', signal: AbortSignal.timeout ? AbortSignal.timeout(9000) : undefined });
    if (!r.ok) throw new Error(r.status);
    const d = await r.json();
    LSset('gh_cache', d);
    applyData(d);
  } catch (e) { if (!S.loaded) applyData(window.GH_DATA); }
  render();
}

/* ---------------- router ---------------- */
const app = () => $('#app');
let cur = { r: '', q: '' };
let mapInst = null;
function route() {
  const h = location.hash.replace(/^#/, '') || '/';
  const [path, q] = h.split('?');
  return { path, q: q || '', parts: path.split('/').filter(Boolean) };
}
function render() {
  const R = route();
  const key = R.path + '?' + R.q;
  const same = cur.r === R.path;
  if (mapInst) { try { mapInst.remove(); } catch (e) {} mapInst = null; }
  document.documentElement.lang = S.lang === 'kz' ? 'kk' : 'ru';
  const p0 = R.parts[0] || '';
  let html = '', real = true;
  if (!S.loaded && p0 !== 'sell' && p0 !== 'ipoteka') real = false;
  if (!S.loaded && !S.failed && p0 !== 'sell' && p0 !== 'ipoteka') html = `<div class="wrap" style="padding:30px 20px"><div class="loading"><div class="skel"></div><div class="skel"></div><div class="skel"></div></div></div>`;
  else if (S.failed && !S.loaded && p0 !== 'sell' && p0 !== 'ipoteka') html = `<div class="wrap" style="padding:40px 20px"><div class="empty">${ic('house')}<b>${t('err_load')}</b><br><button class="btn pr" onclick="location.reload()">${t('retry')}</button></div></div>`;
  else if (p0 === 'search') html = vSearch(parseQ(R.q));
  else if (p0 === 'a') html = vDetail(+R.parts[1]);
  else if (p0 === 'fav') html = vFav();
  else if (p0 === 'sell') html = vSell();
  else if (p0 === 'ipoteka') html = vMort(new URLSearchParams(R.q));
  else if (p0 === 'agency') html = vAgency();
  else if (p0 === 'stories') html = vStories();
  else if (p0 === 'agent') html = vAgent(R.parts[1]);
  else html = vHome();
  app().innerHTML = html;
  cur = { r: R.path, q: R.q };
  hdrState(p0);
  if (!same || p0 !== 'search') window.scrollTo(0, 0);
  if (real) after(p0, R);
}
window.addEventListener('hashchange', render);

function hdrState(p0) {
  const f = parseQ(route().q);
  $$('.nav a, .tabbar a').forEach((a) => a.classList.remove('on'));
  const map = { '': 'home', search: f.deal === 'rent' ? 'rent' : 'buy', sell: 'sell', ipoteka: 'mort', agency: 'agency', stories: 'stories', fav: 'fav', a: 'buy', agent: 'agency' };
  const k = map[p0] || '';
  $$(`[data-nav="${k}"]`).forEach((a) => a.classList.add('on'));
  if (p0 === 'search' || p0 === 'a') $$('[data-nav="search"]').forEach((a) => a.classList.add('on'));
  $$('.favcnt').forEach((x) => { x.textContent = S.fav.size; x.hidden = !S.fav.size; });
}
function setMeta(title, desc) {
  document.title = title;
  const m = $('meta[name=description]'); if (m && desc) m.setAttribute('content', desc);
}

/* ---------------- HOME ---------------- */
const HP = { v: 200000, d: 20 };
let HS = { kind: 'flat', rooms: [], pmax: '', d: '', city: '' };
const tru = (k) => (window.GH_T.ru[k] || k);
const dsortK = (a, b) => (parseInt(a, 10) || 999) - (parseInt(b, 10) || 999) || String(a).localeCompare(String(b), 'ru');
function homeCount() { const f = { deal: 'sale', kind: HS.kind }; if (HS.city) f.city = HS.city; if (HS.rooms.length) f.rooms = HS.rooms.join('|'); if (HS.pmax) f.pmax = HS.pmax; if (HS.d) f.d = HS.d; return { f, n: S.items.filter((o) => match(o, f)).length }; }
function vHome() {
  setMeta('Golden Home — ипотека и квартиры в Павлодаре', 'Ипотека, рефинансирование и кредиты, покупка и продажа квартир в Павлодаре и Аксу. 5,0 в 2ГИС, каталог квартир с ценами, расчёт платежа и заявка в WhatsApp.');
  const it = S.items, sale = it.filter((o) => o.deal === 'sale');
  const cnt = (f) => it.filter((o) => match(o, f)).length;
  const dists = countBy(sale.filter((o) => (o.city || 'pavlodar') === (HS.city || 'pavlodar')), (o) => o.district);
  // eslint-disable-next-line
  const distOpts = Object.keys(dists).sort(dsortK).map((d) => `<option value="${esc(d)}" ${HS.d === d ? 'selected' : ''}>${esc(kzAddr(d))}</option>`).join('');
  const kinds = ['flat', 'house'].filter((k) => it.some((o) => o.kind === k));
  const cities = [...new Set(it.map((o) => o.city || 'pavlodar'))];
  const hot = sortL(it.filter((o) => o.hot || o.featured || o.urgent), 'new').slice(0, 10);
  const down = sortL(it.filter(isDown), 'new').slice(0, 10);
  const fresh = sortL(it, 'new').slice(0, 9);
  const tiles = [
    ['t_r1', { kind: 'flat', rooms: '1' }, 'bld'], ['t_r2', { kind: 'flat', rooms: '2' }, 'bld'], ['t_r3', { kind: 'flat', rooms: '3' }, 'bld'], ['t_r4', { kind: 'flat', rooms: '4' }, 'bld'],
    ['t_house', { kind: 'house' }, 'house'], ['t_big', { amin: '100' }, 'grid'], ['with_video', { vid: '1' }, 'play'], ['b_down', { dn: '1' }, 'down'], ['t_com', { kind: 'commercial' }, 'store'],
  ].map(([k, f, icn]) => { const ff = { deal: 'sale', ...f }; const n = cnt(ff); if (!n) return ''; return `<a class="tile" href="#/search${buildQ(ff)}"><i>${ic(icn)}</i><div><b>${t(k)}</b><br><span>${nObj(n)}</span></div></a>`; }).filter(Boolean).slice(0, 8).join('');
  const hc = homeCount();
  const kindOpts = kinds.map((k) => `<option value="${k}" ${HS.kind === k ? 'selected' : ''}>${t('k_' + k)}</option>`).join('');
  return `
  <section class="top1"><div class="gh-ph" aria-hidden="true"></div><div class="wrap gh-g">
    <div class="gh-t"><h1>${t('hero_t')}</h1><p>${t('hero_p')}</p>
      <div class="gh-b"><a class="btn gold lg" href="#/ipoteka">${t('cta_mort')}</a><a class="gh-r" href="${esc(C().gis)}" target="_blank" rel="noopener"><b>${esc(C().rating)}</b><span>${t('revs_n', { n: C().reviews_n })}</span></a></div></div>
    <form class="pay" id="pay"><label for="pyS">${t('py_q')}</label><output id="pyV" for="pyS"></output>
      <input type="range" id="pyS" min="80000" max="600000" step="5000" value="${HP.v}">
      <div class="py-d" role="group" aria-label="${t('py_d')}"><span>${t('py_d')}</span>${[0, 10, 20, 30].map((d) => `<button type="button" data-pd="${d}" aria-pressed="${HP.d === d}">${d ? d + '%' : t('py_0')}</button>`).join('')}</div>
      <p class="py-k"><span>${t('py_k', { r: num(calc().r), y: yrs(calc().y) })}</span><a href="#/ipoteka">${t('py_m')}</a></p>
      <p class="py-r" id="pyR"></p><a class="btn pr lg blk" id="pyG" href="#/search"></a><small>${t('py_n')}</small></form>
  </div><div class="wrap"><div class="py-l" id="pyL" aria-live="polite"></div></div></section>
  ${hot.length >= 3 ? `<section class="sec"><div class="wrap"><div class="sec-h"><div><h2>${t('hot_t')}</h2><p>${t('hot_p')}</p></div><a class="more" href="#/search?hot=1">${t('more')}${ic('r')}</a></div><div class="hscroll">${hot.map(card).join('')}</div></div></section>` : ''}
  ${down.length >= 3 ? `<section class="sec"><div class="wrap"><div class="sec-h"><div><h2>${t('down_t')}</h2><p>${t('down_p')}</p></div><a class="more" href="#/search?dn=1">${t('more')}${ic('r')}</a></div><div class="hscroll">${down.map(card).join('')}</div></div></section>` : ''}
  ${dualBlock()}
  <section class="sec" id="catalog"><div class="wrap"><div class="sec-h"><div><h2>${t('new_t')}</h2><p>${t('new_p')}</p></div><a class="more" href="#/search">${t('all_n', { n: it.length })}${ic('r')}</a></div>
    <div class="gh-s">    <div class="sbox">
      <div class="sbt">${ic('search')}${S.lang === 'kz' ? 'Пәтер іздеу' : 'Поиск квартиры'}</div>
      <div class="srow">
        ${cities.length > 1 ? `<div class="sf"><label>${t('city')}</label><select id="hC"><option value="">${t('any')}</option>${cities.map((c) => `<option value="${c}" ${HS.city === c ? 'selected' : ''}>${cityName(c)}</option>`).join('')}</select></div>` : ''}
        ${kinds.length > 1 ? `<div class="sf ${cities.length > 1 ? '' : 'full'}"><label>${t('what')}</label><select id="hKind">${kindOpts}</select></div>` : ''}
        <div class="sf rooms" ${HS.kind === 'flat' || HS.kind === 'house' ? '' : 'hidden'}><label>${t('rooms')}</label><div class="rchips">${['1', '2', '3', '4'].map((r) => `<button data-hr="${r}" class="${HS.rooms.includes(r) ? 'on' : ''}">${r === '4' ? '4+' : r}</button>`).join('')}</div></div>
        <div class="sf"><label>${t('price_to')}</label><input id="hP" inputmode="numeric" placeholder="${t('any2')}" value="${HS.pmax ? nf(HS.pmax) : ''}"></div>
        <a class="btn pr lg" id="hGo" href="#/search${buildQ(hc.f)}">${ic('search')}<span>${t('show_n', { n: nObj(hc.n) })}</span></a>
      </div>
      <div class="slinks"><a href="#/search">${ic('filter')}${t('adv_search')}</a>${hasMap() ? `<a href="#/search?view=map">${ic('map')}${t('on_map')}</a>` : ''}<a href="#" data-pick>${ic('spark')}${t('ask_pick')}</a></div>
    </div>
</div>
    <div class="grid g3">${fresh.slice(0, 9).map(card).join('')}</div>
    <div class="more-btn"><a class="btn ln lg" href="#/search">${t('all_listings')} · ${it.length}</a></div></div></section>
  ${casesBlock(7)}
  <section class="sec"><div class="wrap"><div class="sec-h"><div><h2>${t('mb_t')}</h2><p>${t('mb_p')}</p></div></div><div class="two mort-two"><div class="box" style="margin-top:0"><h2>${t('mort_calc')}</h2>${mortWidget(20000000)}</div>${apForm()}</div>
    <h3 class="how">${t('how_h')}</h3><ol class="msteps row4">${[1, 2, 3, 4].map((i) => `<li><b>${t('ms' + i)}</b><span>${t('ms' + i + 'p')}</span></li>`).join('')}</ol></div></section>
  ${revBlock()}
  <section class="sec"><div class="wrap">${sellBlock()}</div></section>
  ${S.sold.length ? `<section class="sec"><div class="wrap"><div class="sec-h"><div><h2>${t('sold_t')}</h2><p>${t('sold_p')}</p></div></div><div class="hscroll">${S.sold.map(card).join('')}</div></div></section>` : ''}
  ${faqBlock()}
  ${contBlock()}`;
}
const MONF = { ru: ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'], kz: ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан'] };
const caseCity = (c) => (c.city === 'a' ? 'Астана' : t(c.city === 'x' ? 'aksu' : 'pavlodar'));
const caseRow = (c) => { const d = new Date(c.ts + 5 * 36e5), tg = [c.a && t('cs_a'), c.b && t('cs_b')].filter(Boolean), g = c.code ? 'a' : 'div'; return `<li><${g} ${c.code ? `href="https://www.instagram.com/p/${esc(c.code)}/" target="_blank" rel="noopener" title="${t('cs_open')}"` : ''}><time>${MONF[S.lang === 'kz' ? 'kz' : 'ru'][d.getUTCMonth()]} ${d.getUTCFullYear()}</time><b>${t('cs_flat', { r: c.rooms })}<small>${caseCity(c)}</small></b><span>${(tg.length ? tg : [t('cs_c')]).join('<br>')}</span></${g}></li>`; };
function casesBlock(n) {
  const all = cases().slice().sort((x, y) => y.ts - x.ts), a = all.filter((c) => c.a).length, b = all.filter((c) => c.b).length; if (!all.length) return '';
  return `<section class="tale${n ? '' : ' all'}"><div class="wrap tl-g"><div class="tl-h"><i aria-hidden="true">${LOGO}</i><h2>${t('cs_t')}</h2><p>${t('cs_s', { n: all.length, a, b })}</p><a class="btn gold lg" href="${waHref(C().wa, t('cs_ask_wa'))}" target="_blank" rel="noopener">${t('cs_ask')}</a><small>${t('cs_note')}</small></div>
  <div><ol>${(n ? all.slice(0, n) : all).map(caseRow).join('')}</ol>${n && all.length > n ? `<a class="tl-m" href="#/stories">${t('cs_all')}${ic('r')}</a>` : ''}</div></div></section>`;
}
function vStories() {
  setMeta(t('cs_t') + ' — Golden Home', t('cs_p'));
  return `<div class="wrap pg" style="padding-bottom:0"><div class="crumbs"><a href="#/">${t('home')}</a><i>/</i><span>${t('nav_st')}</span></div></div>${casesBlock(0)}${revBlock()}`;
}
const SVC = [['mort', 'sv1'], ['mort', 'sv2'], ['ref', 'sv3'], ['cred', 'sv4'], ['pick', 'sv5'], ['sell', 'sv6']];
function dualBlock() {
  return `<section class="sec sv"><div class="wrap sv-g"><figure><img src="img/office.webp" alt="${t('du3')}" loading="lazy" width="1080" height="1100"><figcaption><b>${t('du3')}</b><span>${t('du3p')}</span><a class="btn gold" href="${waHref(C().wa, t('du3w'))}" target="_blank" rel="noopener">${t('du3b')}</a></figcaption></figure>
  <div><h2>${t('sv_t')}</h2><ul>${SVC.map(([k, i], n) => `<li>${k === 'sell' ? `<a href="#/sell">` : `<button type="button" data-ask="${n}">`}<b>${t(i)}</b><span>${t(i + 'p')}</span>${ic('r')}${k === 'sell' ? '</a>' : '</button>'}</li>`).join('')}</ul></div></div></section>`;
}
/* короткая заявка: имя и телефон, дальше перезвонит специалист */
function askSheet(n) {
  const [type, i] = SVC[n], wa = type === 'pick' ? C().wa2 : C().wa;
  const s = sheet(t(i), `<form class="form" id="askF" novalidate><p class="note" style="margin-top:0">${t('ask_p')}</p><div><label>${t('f_name')}</label><input class="inp" name="n" autocomplete="name" required></div><div><label>${t('f_phone')}</label><input class="inp" name="p" type="tel" inputmode="tel" placeholder="+7 7__ ___ __ __" autocomplete="tel" required></div><input name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true"><button class="btn pr lg blk" type="submit">${t('ask_b')}</button></form>`);
  const F = $('#askF', s.el);
  F.addEventListener('submit', async (e) => {
    e.preventDefault(); if (F.website.value) return;
    if (!F.n.value.trim()) { F.n.focus(); return toast(S.lang === 'kz' ? 'Атыңызды жазыңыз' : 'Укажите имя'); } if (!telOk(F.p.value)) { F.p.focus(); return toast(t('need_phone')); }
    const b = $('button[type=submit]', F); b.disabled = true;
    if (await sendLead(type, F.n.value.trim(), F.p.value.trim(), { 'Нужно': tru(i), 'Язык сайта': S.lang === 'kz' ? 'казахский' : 'русский' })) return leadDone(F);
    b.disabled = false; window.open(waHref(wa, [t('qk_wa'), t(i), t('f_name') + ': ' + F.n.value.trim(), t('f_phone') + ': ' + F.p.value.trim()].join('\n')), '_blank');
  });
}
/* первый экран: платёж в месяц → на какую квартиру хватит */
function bindPay() {
  const F = $('#pay'); if (!F) return; const r = $('#pyS');
  const list = S.items.filter(canPay).sort((a, b) => b.price - a.price); let last = '';
  const upd = () => {
    const k = calc(); HP.v = +r.value; const n = k.y * 12, q = k.r / 1200, loan = q ? HP.v * (1 - Math.pow(1 + q, -n)) / q : HP.v * n, max = loan / (1 - HP.d / 100);
    r.style.setProperty('--f', ((HP.v - r.min) / (r.max - r.min)) * 100 + '%'); r.setAttribute('aria-valuetext', money(HP.v));
    const L = list.filter((o) => o.price <= max), top = L.slice(0, 4);
    $('#pyV').textContent = money(HP.v); $('#pyR').innerHTML = t('py_r', { p: '<b>' + money(round(max, 100000)) + '</b>' });
    const g = $('#pyG'); g.textContent = L.length ? t('show_n', { n: nObj(L.length) }) : t('py_all'); g.href = L.length ? '#/search?pmax=' + Math.floor(max) + '&sort=exp' : '#/search';
    const key = top.map((o) => o.id).join() + HP.d; if (key === last) return; last = key;
    $('#pyL').innerHTML = top.length ? top.map((o) => `<a class="pc1" href="#/a/${o.id}">${o.photos && o.photos[0] ? `<img src="${esc(photoURL(o.photos[0].t || o.photos[0].b))}" alt="" width="280" height="200">` : ''}<span><b>${t('pm', { p: money(round(payOf(o.price, HP.d), 1000)) })}</b><em>${esc(otitle(o))}</em><small>${money(o.price)}</small></span></a>`).join('') : `<p class="py-e">${t('py_e')}</p>`;
  };
  r.addEventListener('input', upd);
  F.addEventListener('click', (e) => { const b = e.target.closest('[data-pd]'); if (!b) return; HP.d = +b.dataset.pd; $$('[data-pd]', F).forEach((x) => x.setAttribute('aria-pressed', x === b)); upd(); });
  F.addEventListener('submit', (e) => e.preventDefault()); upd();
}

function mortBand() {
  return `<section class="sec mband"><div class="wrap"><div class="mb-g">
    <div class="mb-t"><span class="kick">${ic('pct')}${t('nav_mort')}</span><h2>${t('mb_t')}</h2><p class="lead">${t('mb_p')}</p>
      <ol class="msteps">${[1, 2, 3, 4].map((i) => `<li><b>${t('ms' + i)}</b><span>${t('ms' + i + 'p')}</span></li>`).join('')}</ol>
      <a class="btn ln" href="#/ipoteka">${ic('pct')}${t('mort_calc')}</a></div>
    ${apForm()}
  </div></div></section>`;
}
function apForm(price, obj) {
  const c = C();
  return `<form class="box form apf" data-ap ${obj ? `data-obj="${obj}"` : ''} novalidate>
    <h3>${t('ap_t')}</h3><p class="note" style="margin:0 0 4px">${t('ap_p')}</p>
    <div class="r2"><div><label>${t('f_name')}</label><input class="inp" name="n" autocomplete="name" required></div><div><label>${t('f_phone')}</label><input class="inp" name="p" type="tel" inputmode="tel" placeholder="+7 7__ ___ __ __" autocomplete="tel" required></div></div>
    <div class="r2"><div><label>${t('city')}</label><select class="inp" name="c"><option value="Павлодар">${t('pavlodar')}</option><option value="Аксу">${t('aksu')}</option><option value="Другой город">${S.lang === 'kz' ? 'Басқа қала' : 'Другой город'}</option></select></div><div><label>${t('ap_price')}</label><input class="inp" name="pr" inputmode="numeric" data-money value="${price ? nf(price) : ''}" placeholder="${S.lang === 'kz' ? 'Мысалы, 20 000 000' : 'Например, 20 000 000'}"></div></div>
    <div class="r2"><div><label>${t('ap_income')}</label><select class="inp" name="inc">${['inc_off', 'inc_ip', 'inc_pens', 'inc_no'].map((k) => `<option value="${esc(tru(k))}">${t(k)}</option>`).join('')}</select></div><div><label>${t('ap_hist')}</label><select class="inp" name="h">${['hist_ok', 'hist_none', 'hist_bad', 'hist_ref'].map((k) => `<option value="${esc(tru(k))}">${t(k)}</option>`).join('')}</select></div></div>
    <input name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
    <button class="btn pr lg blk" type="submit">${t('ap_send')}</button>
    <a class="btn wa blk" href="${waHref(c.wa || c.phone, S.lang === 'kz' ? 'Сәлеметсіз бе! Ипотека бойынша кеңес керек.' : 'Здравствуйте! Нужна консультация по ипотеке.')}" target="_blank" rel="noopener">${ic('wa')}${t('ap_or')}</a>
  </form>`;
}
function leadDone(form, msg) {
  form.innerHTML = `<div class="done">${ic('check')}<b>${msg || t('ap_sent')}</b><a class="btn wa" href="${waHref(C().wa || C().phone, S.lang === 'kz' ? 'Сәлеметсіз бе! Сайттан өтінім қалдырдым.' : 'Здравствуйте! Оставил(а) заявку на сайте.')}" target="_blank" rel="noopener">${ic('wa')}${t('write_wa')}</a></div>`;
}
function bindAp(root) {
  $$('[data-money]', root).forEach((el) => el.addEventListener('input', () => { const v = digits(el.value); el.value = v ? nf(+v) : ''; }));
  $$('form[data-ap]', root).forEach((F) => F.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (F.website.value) return;
    if (!F.n.value.trim()) { F.n.focus(); return toast(S.lang === 'kz' ? 'Атыңызды жазыңыз' : 'Укажите имя'); }
    if (!telOk(F.p.value)) { F.p.focus(); return toast(t('need_phone')); }
    const b = $('button[type=submit]', F); b.disabled = true;
    const data = { 'Город': F.c.value, 'Стоимость жилья': F.pr.value ? F.pr.value + ' ₸' : '', 'Доход': F.inc.value, 'Кредитная история': F.h.value, 'Язык сайта': S.lang === 'kz' ? 'казахский' : 'русский' };
    const obj = +F.dataset.obj || null;
    if (obj) { const o = S.items.find((x) => x.id === obj); if (o) data['Объект'] = '№' + o.id + ' ' + otitle(o) + ', ' + priceTxt(o); }
    const ok = await sendLead('mort', F.n.value.trim(), F.p.value.trim(), data, obj);
    if (ok) leadDone(F); else { b.disabled = false; const L = [S.lang === 'kz' ? 'Сәлеметсіз бе! Ипотека бойынша өтінім.' : 'Здравствуйте! Заявка на ипотеку с сайта.', ...Object.entries(data).filter(([k, v]) => v && k !== 'Язык сайта').map(([k, v]) => k + ': ' + v), t('f_name') + ': ' + F.n.value.trim(), t('f_phone') + ': ' + F.p.value.trim()]; window.open(waHref(C().wa, L.join('\n')), '_blank'); }
  }));
}
function whyBlock() {
  const c = C();
  const svc = [['s_mort', 's_mort_p', 'pct', '#/ipoteka'], ['s_appr', 's_appr_p', 'shield', '#/ipoteka'], ['s_buy', 's_buy_p', 'bld', '#/search'], ['s_sell', 's_sell_p', 'tag', '#/sell'], ['s_ref', 's_ref_p', 'down', '#/ipoteka'], ['s_cred', 's_cred_p', 'doc', '#/ipoteka']];
  return `<section class="sec band"><div class="wrap why"><div><h2>${t('why_t')}</h2><p class="lead">${t('why_p')}</p>
    <div class="stats"><div class="stat"><b>${esc(c.rating)} ★</b><span>${t('st_rating')}</span></div><div class="stat"><b>${S.items.length}</b><span>${t('st_objs')}</span></div><div class="stat"><b>${cases().length}</b><span>${t('st_cases')}</span></div></div></div>
    <div class="svc">${svc.map(([a, b, i, h]) => `<a href="${h}"><i>${ic(i)}</i><div><b>${t(a)}</b><span>${t(b)}</span></div></a>`).join('')}</div></div></section>`;
}
function pledgeBlock() {
  return `<div class="sell pl"><div><h2>${t('pl_t')}</h2><p>${t('pl_p')}</p><ul>${['pl_l1', 'pl_l2', 'pl_l3', 'pl_l4'].map((k) => `<li>${ic('check')}${t(k)}</li>`).join('')}</ul></div>
  <div class="sbtns"><div class="zero">${t('zero')}<small>${t('zero_s')}</small></div><a class="btn pr lg blk" href="#/sell?pl=1">${t('free_eval')}</a><a class="btn wa lg blk" href="${waHref(C().wa || C().phone, S.lang === 'kz' ? 'Сәлеметсіз бе! Ипотекадағы пәтерді сату бойынша кеңес керек.' : 'Здравствуйте! Хочу продать квартиру, которая в ипотеке.')}" target="_blank" rel="noopener">${ic('wa')}${t('write_wa')}</a></div></div>`;
}
function sellBlock() {
  return `<div class="sell"><div><h2>${t('sell_t')}</h2><p>${t('sell_p')}</p><ul>${['sell_l1', 'sell_l2', 'sell_l3', 'sell_l4'].map((k) => `<li>${ic('check')}${t(k)}</li>`).join('')}</ul></div>
  <div class="sbtns"><div class="zero">${t('zero')}<small>${t('zero_s')}</small></div><a class="btn pr lg blk" href="#/sell">${t('free_eval')}</a><a class="btn wa lg blk" href="${waHref(C().wa2, t('wa_sell'))}" target="_blank" rel="noopener">${ic('wa')}${t('write_wa')}</a></div></div>`;
}
function teamBlock(title = true) {
  const cnts = countBy(S.items, (o) => o.agent);
  return `<section class="sec"><div class="wrap">${title ? `<div class="sec-h"><div><h2>${t('team_t')}</h2><p>${t('team_p')}</p></div></div>` : ''}<div class="team">${team().map((m) => `<div class="mem">${ava(m)}<b>${esc(m.name)}</b><span>${esc(S.lang === 'kz' && m.role_kz ? m.role_kz : m.role || '')}</span>
    <div class="mb"><a href="${telHref(m.phone || C().phone)}" aria-label="${t('call')}">${ic('phone')}</a><a class="w" href="${waHref(m.wa || m.phone || C().wa || C().phone, S.lang === 'kz' ? 'Сәлеметсіз бе!' : 'Здравствуйте!')}" target="_blank" rel="noopener" aria-label="WhatsApp">${ic('wa')}</a>${m.insta ? `<a href="https://instagram.com/${esc(m.insta)}" target="_blank" rel="noopener" aria-label="Instagram">${ic('ig')}</a>` : ''}</div>
    ${cnts[m.id] ? `<a class="cnt" href="${m.id === 'estate' || (m.site && m.site.off) ? '#/agent/' + esc(m.id) : 'agent.html?a=' + esc(m.id)}">${nObj(cnts[m.id])}</a>` : ''}</div>`).join('')}</div></div></section>`;
}
function revBlock() {
  const c = C(), rv = (c.reviews || []).slice(0, route().parts[0] === 'stories' ? 60 : 5);
  if (!rv.length) return '';
  return `<section class="sec"><div class="wrap"><div class="sec-h"><div><h2>${t('revs_t')}</h2></div></div>
  <div class="rating"><b>${esc(c.rating)}</b><div><div class="st">★★★★★</div><span>${t('revs_n', { n: c.reviews_n })}</span></div><a class="btn ln sm" href="${esc(c.gis)}" target="_blank" rel="noopener">${t('revs_all')}</a></div>
  <div class="revs">${rv.map((r) => `<div class="rev"><div class="st">${'★'.repeat(r.stars || 5)}</div><p>${esc(r.text)}</p><b>${esc(r.name)}<small>${S.lang === 'kz' ? '2ГИС пікірі' : 'отзыв в 2ГИС'}</small></b></div>`).join('')}</div></div></section>`;
}
function faqBlock() {
  return `<section class="sec"><div class="wrap"><div class="sec-h"><div><h2>${t('faq_t')}</h2></div></div><div class="faq">${[1, 2, 3, 4, 5].map((i) => `<details><summary>${t('q' + i)}</summary><p>${t('a' + i)}</p></details>`).join('')}</div></div></section>`;
}
const offices = () => (Array.isArray(C().offices) && C().offices.length ? C().offices : DEF.offices);
const offGis = (f, i) => (i === 0 && C().gis ? C().gis : 'https://2gis.kz/' + (/аксу/i.test(f.city) ? 'aksu' : 'pavlodar') + '/search/' + encodeURIComponent(f.map_q || f.address));
const mapSrc = (q) => 'https://maps.google.com/maps?q=' + encodeURIComponent(q) + '&z=16&output=embed';
function contBlock() {
  const c = C(), of = offices();
  const hrs = S.lang === 'kz' && c.hours_kz ? c.hours_kz : c.hours;
  return `<section class="sec" id="contacts"><div class="wrap"><div class="sec-h"><div><h2>${t('cont_t')}</h2></div></div><div class="contacts">
  <div class="cinfo">
    ${of.map((f, i) => `<button class="ci off ${i ? '' : 'on'}" data-off="${i}"><i>${ic('pin')}</i><div><small>${t('office')} · ${esc(S.lang === 'kz' && f.city_kz ? f.city_kz : f.city)}</small><b>${esc(S.lang === 'kz' && f.address_kz ? f.address_kz : f.address)}</b><small>${esc(S.lang === 'kz' && f.note_kz ? f.note_kz : f.note || '')}</small><a href="${esc(offGis(f, i))}" target="_blank" rel="noopener">${t('route')} →</a></div></button>`).join('')}
    <div class="ci"><i>${ic('clock')}</i><div><small>${t('hours')}</small><b>${esc(hrs)}</b></div></div>
    <div class="ci"><i>${ic('phone')}</i><div><small>${t('ph_mort')}</small><b><a href="${telHref(c.phone)}">${esc(c.phone)}</a></b><small style="margin-top:8px">${t('ph_est')}</small><b><a href="${telHref(c.phone2)}">${esc(c.phone2)}</a></b></div></div>
    <div class="ci"><i>${ic('ig')}</i><div><small>Instagram</small><b><a href="https://instagram.com/${esc(c.insta)}" target="_blank" rel="noopener">@${esc(c.insta)}</a>${c.insta2 ? ` · <a href="https://instagram.com/${esc(c.insta2)}" target="_blank" rel="noopener">@${esc(c.insta2)}</a>` : ''}</b></div></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px"><a class="btn wa" href="${waHref(c.wa || c.phone, S.lang === 'kz' ? 'Сәлеметсіз бе!' : 'Здравствуйте!')}" target="_blank" rel="noopener">${ic('wa')}${t('write_wa')}</a><a class="btn ln" href="${telHref(c.phone)}">${ic('phone')}${t('call')}</a></div>
  </div>
  <div class="cmap"><iframe id="cmapF" loading="lazy" title="map" referrerpolicy="no-referrer-when-downgrade" src="${mapSrc(of[0] ? of[0].map_q || of[0].address : 'Павлодар')}"></iframe></div>
  </div></div></section>`;
}
function bindOffices(root) {
  $$('[data-off]', root).forEach((b) => b.addEventListener('click', (e) => {
    if (e.target.closest('a')) return;
    const f = offices()[+b.dataset.off]; if (!f) return;
    $$('[data-off]', root).forEach((x) => x.classList.toggle('on', x === b));
    const fr = $('#cmapF'); if (fr) fr.src = mapSrc(f.map_q || f.address);
  }));
}

/* ---------------- SEARCH ---------------- */
let SF = {}; let shown = PAGE;
function vSearch(f) {
  SF = f; shown = PAGE;
  const h = sTitle(f);
  setMeta(h + ' — Golden Home', h + '. Актуальные объявления агентства Golden Home: цены, фото, характеристики.');
  const isMap = f.view === 'map' && hasMap();
  return `<div class="wrap">
    <div class="crumbs"><a href="#/">${t('home')}</a><i>/</i><span>${esc(h)}</span></div>
    <h1 class="sh1" id="sH1">${esc(h)}</h1><div class="found" id="sFound"></div>
    <div class="slay ${isMap ? 'map' : ''}" id="slay">
      <aside class="flt" id="flt">${filtersHTML(f)}</aside>
      <div class="sres">
        <div class="sbar">
          <button class="btn sm ln mfbtn" id="mfOpen">${ic('filter')}${t('filters')}<span id="fcnt"></span></button>
          <span class="sp"></span>
          <select id="sSort">${[['new', 'sort_new'], ['cheap', 'sort_cheap'], ['exp', 'sort_exp'], ['ppm', 'sort_ppm'], ['area', 'sort_area']].map(([v, k]) => `<option value="${v}" ${(f.sort || 'new') === v ? 'selected' : ''}>${t(k)}</option>`).join('')}</select>
          ${hasMap() ? `<div class="vtog"><button data-view="list" class="${isMap ? '' : 'on'}">${ic('list')}<span>${t('list')}</span></button><button data-view="map" class="${isMap ? 'on' : ''}">${ic('map')}<span>${t('map')}</span></button></div>` : ''}
        </div>
        <div class="actf" id="actf"></div>
        <div class="rlist" id="rlist"></div>
      </div>
      ${isMap ? `<div class="mapbox" id="smap"></div>` : ''}
    </div></div>`;
}
function sTitle(f) {
  let what;
  if (f.kind === 'flat' && f.rooms && listOf(f.rooms).length === 1) what = t('h_rooms', { r: listOf(f.rooms)[0] === '4' ? '4+' : listOf(f.rooms)[0] });
  else what = t('h_' + (f.kind || 'flat'));
  if (!f.kind) what = S.lang === 'kz' ? 'жылжымайтын мүлік' : 'недвижимости';
  const cty = f.city === 'aksu' ? 'aksu' : 'pavlodar';
  if (S.lang === 'kz') return cityName(cty) + (f.d ? ', ' + listOf(f.d).map(kzAddr).join(', ') : '') + ': ' + what + ' — ' + (f.deal === 'rent' ? 'жалға беру' : 'сату');
  return (f.deal === 'rent' ? t('rent_of') : t('sale_of')) + ' ' + what + ' ' + t('in_' + cty) + (f.d && listOf(f.d).length === 1 ? ', ' + listOf(f.d)[0] : '');
}
function filtersHTML(f) {
  const base = S.items.filter((o) => o.deal === (f.deal || 'sale') && (!f.kind || o.kind === f.kind) && (!f.city || (o.city || 'pavlodar') === f.city));
  const dists = countBy(base, (o) => o.district);
  const has = (fn) => S.items.some(fn);
  const mats = [...new Set(S.items.map((o) => o.material).filter(Boolean))];
  const conds = [...new Set(S.items.map((o) => o.condition).filter(Boolean))];
  const kinds = KINDS.filter((k) => has((o) => o.kind === k));
  const cities = [...new Set(S.items.map((o) => o.city || 'pavlodar'))];
  const ch = (k, v, lbl, extra = '') => `<button class="chip ${listOf(f[k]).includes(v) ? 'on' : ''}" data-mk="${k}" data-v="${esc(v)}">${lbl}${extra}</button>`;
  const cb = (k, lbl, n) => `<label class="chk"><input type="checkbox" data-ck="${k}" ${f[k] ? 'checked' : ''}>${lbl}${n != null ? `<small>${n}</small>` : ''}</label>`;
  const showRooms = !f.kind || f.kind === 'flat' || f.kind === 'house';
  const showFloor = !f.kind || f.kind === 'flat' || f.kind === 'commercial';
  const dsort = (a, b) => (parseInt(a, 10) || 999) - (parseInt(b, 10) || 999) || a.localeCompare(b, 'ru');
  return `<div class="fhead"><b>${t('filters')}</b><button class="ib" id="mfClose" aria-label="${t('close')}">${ic('x')}</button></div>
  <div class="fbody">
  ${has((o) => o.deal === 'rent') ? `<div class="fg"><b>${t('deal')}</b><div class="seg"><button data-set="deal" data-v="sale" class="${f.deal !== 'rent' ? 'on' : ''}">${t('buy')}</button><button data-set="deal" data-v="rent" class="${f.deal === 'rent' ? 'on' : ''}">${t('rent')}</button></div></div>` : ''}
  ${cities.length > 1 ? `<div class="fg"><b>${t('city')}</b><div class="chips"><button class="chip ${!f.city ? 'on' : ''}" data-set="city" data-v="">${t('any')}</button>${cities.map((c) => `<button class="chip ${f.city === c ? 'on' : ''}" data-set="city" data-v="${c}">${cityName(c)}</button>`).join('')}</div></div>` : ''}
  ${kinds.length > 1 ? `<div class="fg"><b>${t('kind')}</b><div class="chips"><button class="chip ${!f.kind ? 'on' : ''}" data-set="kind" data-v="">${t('any')}</button>${kinds.map((k) => `<button class="chip ${f.kind === k ? 'on' : ''}" data-set="kind" data-v="${k}">${t('kp_' + k)}</button>`).join('')}</div></div>` : ''}
  ${showRooms ? `<div class="fg"><b>${t('rooms')}</b><div class="chips">${['1', '2', '3', '4', '5'].map((r) => ch('rooms', r, r === '5' ? '5+' : r)).join('')}</div></div>` : ''}
  <div class="fg"><b>${t('price')}</b><div class="rng"><input class="inp" data-in="pmin" inputmode="numeric" placeholder="${t('from')}" value="${f.pmin ? nf(f.pmin) : ''}"><input class="inp" data-in="pmax" inputmode="numeric" placeholder="${t('to')}" value="${f.pmax ? nf(f.pmax) : ''}"></div>
    <div class="chips" style="margin-top:8px">${(f.deal === 'rent' ? [100000, 150000, 200000, 300000] : [15e6, 20e6, 30e6, 50e6]).map((v) => `<button class="chip ${+f.pmax === v ? 'on' : ''}" data-pmax="${v}">${t('to')} ${short(v)}</button>`).join('')}</div></div>
  <div class="fg"><b>${t('area')}</b><div class="rng"><input class="inp" data-in="amin" inputmode="numeric" placeholder="${t('from')}" value="${f.amin || ''}"><input class="inp" data-in="amax" inputmode="numeric" placeholder="${t('to')}" value="${f.amax || ''}"></div></div>
  ${showFloor ? `<div class="fg"><b>${t('floor')}</b><div class="rng"><input class="inp" data-in="fmin" inputmode="numeric" placeholder="${t('from')}" value="${f.fmin || ''}"><input class="inp" data-in="fmax" inputmode="numeric" placeholder="${t('to')}" value="${f.fmax || ''}"></div><div style="margin-top:6px">${cb('nf', t('not_first'))}${cb('nl', t('not_last'))}</div></div>` : ''}
  ${Object.keys(dists).length ? `<div class="fg"><b>${t('district')}</b><div class="dlist">${Object.keys(dists).sort(dsort).map((d) => `<label class="chk"><input type="checkbox" data-dk="${esc(d)}" ${listOf(f.d).includes(d) ? 'checked' : ''}>${esc(kzAddr(d))}<small>${dists[d]}</small></label>`).join('')}</div></div>` : ''}
  ${has((o) => o.year) ? `<div class="fg"><b>${t('year_from')}</b><div class="chips">${[1980, 2000, 2010, 2020].map((y) => `<button class="chip ${+f.ymin === y ? 'on' : ''}" data-ymin="${y}">${y}+</button>`).join('')}</div></div>` : ''}
  ${mats.length ? `<div class="fg"><b>${t('material')}</b><div class="chips">${mats.map((m) => ch('mat', m, m[0].toUpperCase() + m.slice(1))).join('')}</div></div>` : ''}
  ${conds.length ? `<div class="fg"><b>${t('condition')}</b><div class="chips">${conds.map((c) => ch('cond', c, esc(c))).join('')}</div></div>` : ''}
  <div class="fg"><b>${t('extra')}</b>${has((o) => o.video) ? cb('vid', t('with_video')) : ''}${has((o) => isDown(o)) ? cb('dn', t('price_down')) : ''}${has((o) => o.bargain) ? cb('bg', t('bargain_ok')) : ''}${has((o) => o.mortgage) ? cb('mo', t('mortgage_ok')) : ''}${has((o) => o.urgent) ? cb('ur', t('urgent_only')) : ''}${has((o) => o.furniture && !/без/i.test(o.furniture)) ? cb('fu', t('furnished')) : ''}${has((o) => isNewB(o)) ? cb('nb', t('b_new')) : ''}${has((o) => o.photos && o.photos.length) ? cb('ph', t('with_photo')) : ''}</div>
  </div>
  <div class="fbtns"><button class="btn gh" id="fReset">${t('reset')}</button><button class="btn pr" id="fApply" style="flex:1"></button></div>`;
}
function sUpdate(rebuildFilters) {
  const f = SF;
  const res = sortL(S.items.filter((o) => match(o, f)), f.sort);
  const h = sTitle(f);
  $('#sH1').textContent = h; $('.crumbs span:last-child').textContent = h;
  $('#sFound').textContent = t('found', { n: nObj(res.length) });
  const fa = $('#fApply'); if (fa) fa.textContent = t('apply', { n: nObj(res.length) });
  // active filter chips
  const act = [];
  const lbl = { pmin: () => t('price') + ' ' + t('from') + ' ' + short(+f.pmin), pmax: () => t('price') + ' ' + t('to') + ' ' + short(+f.pmax), amin: () => t('from') + ' ' + f.amin + ' м²', amax: () => t('to') + ' ' + f.amax + ' м²', fmin: () => t('floor') + ' ' + t('from') + ' ' + f.fmin, fmax: () => t('floor') + ' ' + t('to') + ' ' + f.fmax, nf: () => t('not_first'), nl: () => t('not_last'), ymin: () => f.ymin + '+', mo: () => t('mortgage_ok'), dn: () => t('price_down'), ur: () => t('urgent_only'), bg: () => t('bargain_ok'), fu: () => t('furnished'), nb: () => t('b_new'), ph: () => t('with_photo'), hot: () => t('hot_t'), vid: () => t('with_video'), city: () => cityName(f.city), q: () => '«' + f.q + '»', agent: () => (team().find((m) => m.id === f.agent) || {}).name || f.agent };
  if (f.kind) act.push(['kind', '', t('kp_' + f.kind)]);
  listOf(f.rooms).forEach((r) => act.push(['rooms', r, r + (S.lang === 'kz' ? ' бөлме' : '-комн.')]));
  listOf(f.d).forEach((d) => act.push(['d', d, kzAddr(d)]));
  listOf(f.mat).forEach((d) => act.push(['mat', d, d]));
  listOf(f.cond).forEach((d) => act.push(['cond', d, d]));
  Object.keys(lbl).forEach((k) => { if (f[k]) act.push([k, '', lbl[k]()]); });
  $('#actf').innerHTML = act.map(([k, v, l]) => `<button data-rm="${k}" data-v="${esc(v)}">${esc(l)}${ic('x')}</button>`).join('');
  $('#actf').hidden = !act.length;
  const fc = $('#fcnt'); if (fc) fc.textContent = act.length ? ' · ' + act.length : '';
  // list
  const L = $('#rlist');
  if (!res.length) L.innerHTML = `<div class="empty">${ic('search')}<b>${t('nothing')}</b>${t('nothing_p')}<div style="margin-top:14px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="btn gh" id="fReset2">${t('reset')}</button><button class="btn pr" data-pick>${t('ask_pick')}</button></div></div>`;
  else L.innerHTML = res.slice(0, shown).map(rowCard).join('') + (res.length > shown ? `<div class="more-btn"><button class="btn ln lg" id="sMore">${t('show_more')} · ${res.length - shown}</button></div>` : '');
  bindPh(L);
  if (rebuildFilters) { const fl = $('#flt'), fb0 = $('.fbody', fl), st = fb0 ? fb0.scrollTop : 0, st2 = fl.scrollTop; fl.innerHTML = filtersHTML(f); const fb1 = $('.fbody', fl); if (fb1) fb1.scrollTop = st; fl.scrollTop = st2; const fa2 = $('#fApply'); if (fa2) fa2.textContent = t('apply', { n: nObj(res.length) }); }
  if (f.view === 'map' && hasMap()) drawSearchMap(res);
}
function sSet(patch, rebuild) {
  Object.assign(SF, patch);
  Object.keys(SF).forEach((k) => { if (SF[k] === '' || SF[k] == null) delete SF[k]; });
  if (!SF.deal) SF.deal = 'sale';
  shown = PAGE;
  history.replaceState(null, '', '#/search' + buildQ(SF));
  cur.q = buildQ(SF).slice(1);
  sUpdate(rebuild);
  hdrState('search');
}
function toggleList(k, v) { const l = listOf(SF[k]); const i = l.indexOf(v); if (i >= 0) l.splice(i, 1); else l.push(v); return l.join('|'); }
function bindSearch() {
  const root = $('#slay').parentElement;
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.set) { const p = { [b.dataset.set]: b.dataset.v }; if (b.dataset.set === 'deal' || b.dataset.set === 'kind') { p.pmin = ''; p.pmax = ''; if (b.dataset.set === 'kind' && b.dataset.v !== 'flat' && b.dataset.v !== 'house') p.rooms = ''; } sSet(p, true); return; }
    if (b.dataset.mk) { sSet({ [b.dataset.mk]: toggleList(b.dataset.mk, b.dataset.v) }, true); return; }
    if (b.dataset.pmax) { sSet({ pmax: +SF.pmax === +b.dataset.pmax ? '' : b.dataset.pmax }, true); return; }
    if (b.dataset.ymin) { sSet({ ymin: +SF.ymin === +b.dataset.ymin ? '' : b.dataset.ymin }, true); return; }
    if (b.dataset.rm) { const k = b.dataset.rm; sSet({ [k]: b.dataset.v ? toggleList(k, b.dataset.v) : '' }, true); return; }
    if (b.dataset.view) { SF.view = b.dataset.view; location.hash = '#/search' + buildQ(SF); return; }
    if (b.id === 'fReset' || b.id === 'fReset2') { SF = { deal: SF.deal || 'sale', view: SF.view, sort: SF.sort }; sSet({}, true); return; }
    if (b.id === 'sMore') { shown += PAGE; sUpdate(false); return; }
    if (b.id === 'mfOpen') { $('#flt').classList.add('open'); document.body.style.overflow = 'hidden'; return; }
    if (b.id === 'mfClose' || b.id === 'fApply') { $('#flt').classList.remove('open'); document.body.style.overflow = ''; if (b.id === 'fApply') window.scrollTo(0, 0); return; }
  });
  root.addEventListener('change', (e) => {
    const el = e.target;
    if (el.dataset.ck) sSet({ [el.dataset.ck]: el.checked ? '1' : '' }, false);
    else if (el.dataset.dk != null) sSet({ d: toggleList('d', el.dataset.dk) }, false);
    else if (el.id === 'sSort') sSet({ sort: el.value }, false);
  });
  let tm;
  root.addEventListener('input', (e) => {
    const el = e.target; if (!el.dataset.in) return;
    const raw = digits(el.value);
    if (el.dataset.in[0] === 'p') { const pos = el.value.length - el.selectionStart; el.value = raw ? nf(+raw) : ''; try { const np = Math.max(0, el.value.length - pos); el.setSelectionRange(np, np); } catch (_) {} }
    clearTimeout(tm); tm = setTimeout(() => sSet({ [el.dataset.in]: raw }, false), 350);
  });
}

/* ---------------- MAP ---------------- */
let LF = null;
function loadLeaflet() {
  if (window.L) return Promise.resolve(window.L);
  if (LF) return LF;
  LF = new Promise((res, rej) => {
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'; document.head.appendChild(css);
    const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'; s.onload = () => res(window.L); s.onerror = rej; document.head.appendChild(s);
  });
  return LF;
}
function tiles(L, m) {
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(m);
}
async function drawSearchMap(res) {
  const el = $('#smap'); if (!el) return;
  const L = await loadLeaflet().catch(() => null); if (!L || !$('#smap')) return;
  if (mapInst) { try { mapInst.remove(); } catch (e) {} }
  const m = mapInst = L.map(el, { zoomControl: true, scrollWheelZoom: true }).setView(CITY, 12);
  tiles(L, m);
  const pts = [];
  res.forEach((o) => {
    const c = coords(o); if (!c) return;
    pts.push([c.lat, c.lng]);
    const icon = L.divIcon({ className: '', html: `<span class="pm ${c.approx ? 'appr' : ''}" data-mid="${o.id}">${short(o.price)}</span>`, iconSize: [0, 0] });
    const mk = L.marker([c.lat, c.lng], { icon }).addTo(m);
    const ph = o.photos && o.photos[0];
    mk.bindPopup(`<a class="mpop" href="#/a/${o.id}">${ph ? `<div class="ph"><img src="${esc(photoURL(ph.t || ph.b))}" alt=""></div>` : ''}<b>${priceTxt(o)}</b><span>${esc(otitle(o))}</span><span>${esc(oaddr(o))}</span></a>`, { closeButton: false, maxWidth: 250 });
  });
  if (pts.length) m.fitBounds(pts, { padding: [40, 40], maxZoom: 14 });
}

/* ---------------- DETAIL ---------------- */
let G = { i: 0, o: null };
function vDetail(id) {
  let o = S.items.find((x) => x.id === id) || S.sold.find((x) => x.id === id);
  if (!o) {
    if (API) fetch(API + '/object/' + id).then((r) => (r.ok ? r.json() : null)).then((d) => { if (d && route().parts[1] == id) { S.sold.push(d); render(); } }).catch(() => {});
    return `<div class="wrap" style="padding:40px 20px"><div class="empty">${ic('search')}<b>${t('not_found')}</b><br><a class="btn pr" href="#/search">${t('back_search')}</a></div></div>`;
  }
  G = { i: 0, o };
  const m = agentOf(o), ttl = otitle(o), p = ppm(o), ph = o.photos || [];
  setMeta(`${ttl} — ${priceTxt(o)} | Golden Home`, `${ttl}, ${oaddr(o)}. ${priceTxt(o)}. ${(o.descr || '').slice(0, 140)}`);
  // recent
  S.recent = [id, ...S.recent.filter((x) => x !== id)].slice(0, 12); LSset('gh_recent', S.recent);
  try { const vk = 'ghv' + id; if (API && !sessionStorage.getItem(vk)) { sessionStorage.setItem(vk, 1); fetch(API + '/view/' + id, { method: 'POST' }).catch(() => {}); } } catch (e) {}
  const yes = (v) => (v ? t('yes') : t('no_'));
  const rows = [
    ['c_city', cityName(o.city)], ['c_district', kzAddr(o.district)], ['c_complex', o.complex], ['c_address', kzAddr(o.address)],
    ['c_rooms', o.kind !== 'flat' && o.kind !== 'house' ? '' : o.rooms], ['c_material', o.material], ['c_year', o.year],
    ['c_floor', o.floor ? (o.floors ? o.floor + ' / ' + o.floors : o.floor) : (o.floors && o.kind === 'house' ? o.floors : '')],
    ['c_area', o.area ? num(o.area) + ' м²' + (o.area_live ? ', ' + t('c_live') + ' ' + num(o.area_live) : '') + (o.area_kitchen ? ', ' + t('c_kitchen') + ' ' + num(o.area_kitchen) : '') : ''],
    ['c_land', o.land ? t('sot', { n: num(o.land) }) : ''], ['c_condition', o.condition], ['c_bath', o.bathroom], ['c_balcony', o.balcony],
    ['c_ceiling', o.ceiling ? num(o.ceiling) + ' м' : ''], ['c_heating', o.heating], ['c_parking', o.parking], ['c_furn', o.furniture], ['c_purpose', o.purpose],
    ['c_mort', o.mortgage ? t('mort_yes') : ''], ['c_pledge', o.pledge ? t('yes') : ''], ['c_barg', o.bargain ? t('possible') : ''], ['c_exch', o.exchange ? t('possible') : ''],
  ].filter(([, v]) => v !== '' && v != null && v !== 0);
  const msg = t('wa_obj', { id: o.id, t: ttl, p: priceTxt(o), u: objURL(o) });
  const aPhone = m.phone || C().phone, aWa = m.wa || aPhone;
  const mPay = o.deal === 'sale' && o.price ? payOf(o.price) : 0;
  const sim = similar(o);
  const recent = S.recent.filter((x) => x !== id).map((x) => S.items.find((y) => y.id === x)).filter(Boolean).slice(0, 8);
  const descr = (o.descr || '').trim();
  return `<div class="wrap page-d">
  <div class="crumbs"><a href="#/">${t('home')}</a><i>/</i><a href="#/search${buildQ({ deal: o.deal, kind: o.kind })}">${esc(sTitle({ deal: o.deal, kind: o.kind }))}</a>${o.district ? `<i>/</i><a href="#/search${buildQ({ deal: o.deal, kind: o.kind, d: o.district })}">${esc(kzAddr(o.district))}</a>` : ''}</div>
  <div class="dh"><h1>${esc(ttl)}</h1><div class="sub"><span>${ic('pin')}${esc(oaddr(o))}</span><span>${t('no')} ${o.id}</span><span>${ic('clock')}${t('published')} ${rel(o.created)}</span>${o.views ? `<span>${ic('eye')}${nViews(o.views)}</span>` : ''}</div></div>
  <div class="dlay"><div>
    <div class="gal"><div class="gmain" id="gmain">${ph.length ? `<img id="gimg" src="${esc(photoURL(ph[0].b))}" alt="${esc(ttl)}">${ph.length > 1 ? `<button class="garr l" data-g="-1" aria-label="prev">${ic('l')}</button><button class="garr r" data-g="1" aria-label="next">${ic('r')}</button>` : ''}<span class="gcnt" id="gcnt">1 / ${ph.length}</span>` : `<div class="nophoto big bs${hashCode('n' + o.id) % 4}"><svg class="roof" viewBox="0 0 64 30" aria-hidden="true"><path d="M4 26 32 4l28 22" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg><b>${esc(o.kind === 'flat' && o.rooms ? (S.lang === 'kz' ? o.rooms + ' бөлмелі пәтер' : o.rooms + '-комнатная квартира') : otitle(o).split(' · ')[0])}</b><span>${o.area ? num(o.area) + ' м²' : ''}${o.floor ? ' · ' + (o.floors ? t('fl', { f: o.floor, t: o.floors }) : t('fl1', { f: o.floor })) : ''}</span>${o.video ? (isIG(o.video) ? `<button class="btn wh lg" id="vidB">${ic('play')}${t('watch_video')}</button>` : `<a class="btn wh lg" href="${esc(o.video)}" target="_blank" rel="noopener">${ic('play')}${t('watch_video')}</a>`) : `<small>${t('photos_soon')}</small>`}</div>`}</div>
      ${ph.length > 1 ? `<div class="gthumbs" id="gth">${ph.map((x, i) => `<button data-gi="${i}" class="${i ? '' : 'on'}"><img src="${esc(photoURL(x.t || x.b))}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}
    </div>
    ${o.ig ? `<a class="linkb" href="${esc(o.ig)}" target="_blank" rel="noopener">${ic('ig')}${t('ig_post')}</a>` : ''}
    ${o.video && ph.length ? `<a class="linkb" href="${esc(o.video)}" target="_blank" rel="noopener">${ic('play')}${t('watch_video')}</a>` : ''}${o.video && !ph.length && isIG(o.video) ? `<a class="linkb" href="${esc(o.video)}" target="_blank" rel="noopener">${ic('ig')}${t('vid_ig')}</a>` : ''}
    <div class="box"><h2>${t('chars')}</h2><dl class="chars">${rows.map(([k, v]) => `<div><dt>${t(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div>
    ${descr ? `<div class="box"><h2>${t('descr')}</h2><div class="descr ${descr.length > 600 ? 'clip' : ''}" id="dsc">${esc(descr)}</div>${descr.length > 600 ? `<button class="linkb" id="dscT">${t('show_all')}</button>` : ''}</div>` : ''}
    ${o.near ? `<div class="box"><h2>${t('near')}</h2><div class="descr">${esc(o.near)}</div></div>` : ''}
    ${(o.district || o.address || coords(o)) ? `<div class="box"><h2>${t('loc')}</h2>${coords(o) ? `<div class="dmap" id="dmap"></div>${coords(o).approx ? `<p class="note">${t('approx')}</p>` : ''}` : `<p class="note" style="margin-top:0">${esc(oaddr(o))}. ${t('approx')}</p>`}<a class="linkb" href="https://2gis.kz/${o.city === 'aksu' ? 'aksu' : 'pavlodar'}/search/${encodeURIComponent([o.district, o.address].filter(Boolean).join(' ').replace(/дом\s+/, ''))}" target="_blank" rel="noopener">${ic('map')}${t('route')}</a></div>` : ''}
    ${o.deal === 'sale' && o.price ? `<div class="box"><h2>${t('mort_calc')}</h2>${mortWidget(o.price)}</div>` : ''}
  </div>
  <aside class="dside">
    <div class="pbox">
      <div class="price">${priceTxt(o)}</div>
      ${isDown(o) ? `<div class="drop">${ic('down')}${t('price_dropped', { d: money(o.price_old - o.price) })} · <s style="color:var(--mut2);font-weight:500">${money(o.price_old)}</s></div>` : ''}
      ${p ? `<div class="ppm" style="margin-top:4px">${nf(p)} ${t('per_m2')}</div>` : ''}
      <div class="bdgs">${badges(o, 6)}${o.mortgage ? `<span class="bdg">${ic('check')}${t('b_mort')}</span>` : ''}${o.bargain ? `<span class="bdg">${t('b_barg')}</span>` : ''}</div>
      <div class="agent">${ava(m)}<div><b>${esc(m.name)}</b><span>${t('specialist')}</span></div></div>
      <div class="btns">
        <a class="btn pr lg blk" id="showPh" href="${telHref(aPhone)}" data-ph="${esc(aPhone)}">${ic('phone')}<span>${t('show_phone')}</span></a>
        <a class="btn wa lg blk" href="${waHref(aWa, msg)}" target="_blank" rel="noopener">${ic('wa')}${t('write_wa')}</a>
        <button class="btn ln blk" id="bookV">${ic('cal')}${t('book_view')}</button>
        ${o.deal === 'sale' && o.status !== 'sold' ? `<button class="btn gh blk" id="mortQ">${ic('pct')}${t('mort_q')}</button>` : ''}
      </div>
      ${mPay ? `<div class="mini-mort"><div>${t('mort_from')}<br><b>${nf(mPay)} ${t('per_mo')}</b><br><small style="color:var(--mut)">${t('mort_hint', { d: calc().d, y: yrs(calc().y), r: num(calc().r) })}</small></div><a href="#/ipoteka?p=${o.price}">${t('calc')} →</a></div>` : ''}
      <div style="display:flex;gap:8px;margin-top:12px">${o.status !== 'sold' ? `<button class="btn gh sm" data-fav2="${o.id}" style="flex:1">${ic('heart')}<span>${S.fav.has(o.id) ? '✓ ' : ''}${t('nav_fav')}</span></button>` : ''}<button class="btn gh sm" id="shareB" style="flex:1">${ic('share')}${t('share')}</button></div>
    </div>
    <div class="safe">${ic('shield')}<span>${t('safe')}</span></div>
  </aside></div>
  ${sim.length ? `<section class="sec" style="padding-bottom:10px"><div class="sec-h"><div><h2>${t('similar')}</h2></div></div><div class="grid">${sim.map(card).join('')}</div></section>` : ''}
  ${recent.length ? `<section class="sec"><div class="sec-h"><div><h2>${t('recent')}</h2></div></div><div class="hscroll">${recent.map(card).join('')}</div></section>` : ''}
  </div>
  <div class="dbar"><div class="p"><b>${priceTxt(o)}</b><span>${esc(m.name)}</span></div><a class="btn gh" href="${telHref(aPhone)}" aria-label="${t('call')}">${ic('phone')}</a><a class="btn wa" href="${waHref(aWa, msg)}" target="_blank" rel="noopener">${ic('wa')}WhatsApp</a></div>`;
}
function similar(o) {
  return S.items.filter((x) => x.id !== o.id && x.deal === o.deal && x.kind === o.kind)
    .map((x) => ({ x, s: (x.district === o.district ? 3 : 0) + (x.rooms === o.rooms ? 2 : Math.abs((x.rooms || 0) - (o.rooms || 0)) === 1 ? 1 : 0) + (o.price && x.price ? Math.max(0, 3 - Math.abs(x.price - o.price) / o.price * 10) : 0) }))
    .sort((a, b) => b.s - a.s).slice(0, 4).map((a) => a.x);
}
function gShow(i) {
  const ph = G.o.photos || []; if (!ph.length) return;
  G.i = (i + ph.length) % ph.length;
  const img = $('#gimg'); if (img) img.src = photoURL(ph[G.i].b);
  const c = $('#gcnt'); if (c) c.textContent = (G.i + 1) + ' / ' + ph.length;
  $$('#gth button').forEach((b, k) => b.classList.toggle('on', k === G.i));
  const th = $$('#gth button')[G.i]; if (th) th.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
}
function lightbox() {
  const ph = G.o.photos || []; if (!ph.length) return;
  const d = document.createElement('div'); d.className = 'lb';
  d.innerHTML = `<div class="lbt"><span id="lbc"></span><button id="lbx" aria-label="${t('close')}">${ic('x')}</button></div><div class="lbi"><img id="lbimg" alt="">${ph.length > 1 ? `<button class="garr l" data-l="-1">${ic('l')}</button><button class="garr r" data-l="1">${ic('r')}</button>` : ''}</div>`;
  document.body.appendChild(d); document.body.style.overflow = 'hidden';
  const show = () => { $('#lbimg', d).src = photoURL(ph[G.i].b); $('#lbc', d).textContent = (G.i + 1) + ' / ' + ph.length; };
  const go = (k) => { G.i = (G.i + k + ph.length) % ph.length; show(); gShow(G.i); };
  const close = () => { d.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', key); };
  const key = (e) => { if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
  document.addEventListener('keydown', key);
  d.addEventListener('click', (e) => { const b = e.target.closest('[data-l]'); if (b) go(+b.dataset.l); else if (e.target.closest('#lbx') || e.target === d.querySelector('.lbi')) close(); });
  swipe($('.lbi', d), go);
  show();
}
function swipe(el, fn) {
  let x0 = null, y0 = null;
  el.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  el.addEventListener('touchend', (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) { fn(dx < 0 ? 1 : -1); el.dataset.sw = '1'; setTimeout(() => (el.dataset.sw = ''), 350); } x0 = null; }, { passive: true });
}
async function drawDetailMap(o) {
  const el = $('#dmap'); const c = coords(o); if (!el || !c) return;
  const io = new IntersectionObserver(async (en) => {
    if (!en[0].isIntersecting) return; io.disconnect();
    const L = await loadLeaflet().catch(() => null); if (!L || !$('#dmap')) return;
    const m = mapInst = L.map(el, { scrollWheelZoom: false }).setView([c.lat, c.lng], c.approx ? 14 : 16);
    tiles(L, m);
    if (c.approx) L.circle([c.lat, c.lng], { radius: 450, color: '#E2306C', weight: 2, fillOpacity: 0.12 }).addTo(m);
    else L.marker([c.lat, c.lng], { icon: L.divIcon({ className: '', html: `<span class="pm on">${short(o.price)}</span>`, iconSize: [0, 0] }) }).addTo(m);
  }, { rootMargin: '200px' });
  io.observe(el);
}

/* ---------------- MORTGAGE ---------------- */
function annuity(L, years, rate) { const n = years * 12, r = rate / 1200; if (!L || !n) return 0; if (!r) return L / n; return (L * r) / (1 - Math.pow(1 + r, -n)); }
function mortWidget(price, full = false) {
  const p = price || 25000000;
  return `<div class="mort" data-mort>
  <div>
    <div class="mrow"><label>${t('m_price')}<b data-o="p"></b></label><input type="range" data-m="p" min="3000000" max="${Math.max(150000000, p)}" step="100000" value="${p}"></div>
    <div class="mrow"><label>${t('m_down')}<b data-o="d"></b></label><input type="range" data-m="d" min="0" max="90" step="1" value="${calc().d}"></div>
    <div class="mrow"><label>${t('m_term')}<b data-o="y"></b></label><input type="range" data-m="y" min="1" max="${Math.max(25, calc().y)}" step="1" value="${calc().y}"></div>
    <div class="mrow"><label>${t('m_rate')}<b data-o="r"></b></label><input type="range" data-m="r" min="2" max="${Math.max(25, calc().r)}" step="0.1" value="${calc().r}"></div>
    ${full ? `<div class="mrow"><label>${t('m_type')}</label><div class="seg"><button data-mt="a" class="on">${t('m_ann')}</button><button data-mt="d">${t('m_diff')}</button></div></div>` : ''}
  </div>
  <div class="mres"><small data-o="lbl">${t('m_pay')}</small><div class="big" data-o="pay"></div>
    <dl><dt>${t('m_loan')}</dt><dd data-o="loan"></dd><dt>${t('m_over')}</dt><dd data-o="over"></dd><dt>${t('m_total')}</dt><dd data-o="tot"></dd><dt>${t('m_income')}</dt><dd data-o="inc"></dd></dl>
    <a class="btn pr blk" data-o="wa" target="_blank" rel="noopener">${ic('wa')}${t('help_mort')}</a></div>
  </div><p class="note">${t('m_note')}</p>`;
}
function bindMort(root) {
  $$('[data-mort]', root).forEach((w) => {
    let type = 'a';
    const g = (k) => +$(`[data-m="${k}"]`, w).value;
    const o = (k) => $(`[data-o="${k}"]`, w);
    const upd = () => {
      const p = g('p'), dp = g('d'), y = g('y'), r = g('r');
      const down = p * dp / 100, L = p - down, n = y * 12;
      let pay, tot;
      if (type === 'a') { pay = annuity(L, y, r); tot = pay * n; }
      else { const base = L / n; pay = base + L * r / 1200; tot = 0; for (let i = 0; i < n; i++) tot += base + (L - base * i) * r / 1200; }
      o('p').textContent = money(p); o('d').textContent = dp + '% · ' + money(down); o('y').textContent = yrs(y); o('r').textContent = String(r).replace('.', ',') + '%';
      o('lbl').textContent = type === 'a' ? t('m_pay') : t('m_first');
      o('pay').textContent = money(pay); o('loan').textContent = money(L); o('over').textContent = money(Math.max(0, tot - L)); o('tot').textContent = money(tot); o('inc').textContent = money(pay * 2);
      o('wa').href = waHref(C().wa || C().phone, t('wa_mort', { p: money(p), d: money(down), y }));
    };
    w.addEventListener('input', upd);
    w.addEventListener('click', (e) => { const b = e.target.closest('[data-mt]'); if (!b) return; type = b.dataset.mt; $$('[data-mt]', w).forEach((x) => x.classList.toggle('on', x === b)); upd(); });
    upd();
  });
}
function vMort(q) {
  setMeta(t('mort_h') + ' в Павлодаре — Golden Home', t('mort_lead'));
  const p = +q.get('p') || 25000000;
  return `<div class="wrap pg"><div class="crumbs"><a href="#/">${t('home')}</a><i>/</i><span>${t('mort_h')}</span></div><h1>${t('mb_t')}</h1><p class="lead">${t('mort_lead')}</p>
  <div class="two mort-two"><div class="box" style="margin-top:0"><h2>${t('mort_calc')}</h2>${mortWidget(p, true)}</div>${apForm(+q.get('p') || 0)}</div>
  <div class="box"><h2>${S.lang === 'kz' ? 'Қалай жұмыс істейміз' : 'Как мы работаем'}</h2><ol class="msteps row4">${[1, 2, 3, 4].map((i) => `<li><b>${t('ms' + i)}</b><span>${t('ms' + i + 'p')}</span></li>`).join('')}</ol></div></div>
  ${faqBlock()}
  `;
}

/* ---------------- FAV ---------------- */
function vFav() {
  setMeta(t('fav_t') + ' — Golden Home');
  const list = [...S.fav].map((id) => S.items.find((o) => o.id === id)).filter(Boolean);
  const recent = S.recent.map((x) => S.items.find((y) => y.id === x)).filter(Boolean).slice(0, 8);
  return `<div class="wrap pg"><div class="crumbs"><a href="#/">${t('home')}</a><i>/</i><span>${t('fav_t')}</span></div>
  <div class="sec-h" style="margin-top:6px"><div><h1 style="margin:0">${t('fav_t')}</h1><p>${nObj(list.length)}</p></div>${list.length ? `<button class="btn gh sm" id="favClr">${t('clear')}</button>` : ''}</div>
  ${list.length ? `<div class="grid">${list.map(card).join('')}</div>` : `<div class="empty">${ic('heart')}<b>${t('fav_empty')}</b>${t('fav_empty_p')}<div style="margin-top:14px"><a class="btn pr" href="#/search">${t('all_listings')}</a></div></div>`}
  ${recent.length ? `<section class="sec"><div class="sec-h"><div><h2>${t('recent')}</h2></div></div><div class="hscroll">${recent.map(card).join('')}</div></section>` : ''}</div>`;
}

/* ---------------- SELL ---------------- */
function vSell() {
  setMeta(t('sell_h'), t('sell_lead'));
  const pl = /(^|&)pl=1/.test(route().q);
  return `<div class="wrap pg"><div class="crumbs"><a href="#/">${t('home')}</a><i>/</i><span>${t('nav_sell')}</span></div><h1>${t('sell_h')}</h1><p class="lead">${t('sell_lead')}</p>
  <div class="two"><form class="box form" id="sellF" style="margin-top:0" novalidate>
    <div class="r2"><div><label>${t('f_what')}</label><select class="inp" name="kind">${KINDS.slice(0, 4).map((k) => `<option value="${esc(tru('kp_' + k))}">${t('kp_' + k)}</option>`).join('')}</select></div><div><label>${t('f_rooms')}</label><select class="inp" name="rooms"><option value="">—</option>${[1, 2, 3, 4, 5].map((r) => `<option>${r === 5 ? '5+' : r}</option>`).join('')}</select></div></div>
    <div class="r2"><div><label>${t('city')}</label><select class="inp" name="city"><option value="Павлодар">${t('pavlodar')}</option><option value="Аксу">${t('aksu')}</option></select></div><div><label>${t('f_addr')}</label><input class="inp" name="addr" placeholder="${S.lang === 'kz' ? 'Мысалы, Естай, 89' : 'Например, Естая, 89'}"></div></div>
    <div class="r2"><div><label>${t('f_area')}</label><input class="inp" name="area" inputmode="decimal"></div><div><label>${t('f_floor')}</label><input class="inp" name="floor" placeholder="5/9"></div></div>
    <div><label>${t('f_price')}</label><input class="inp" name="price" inputmode="numeric" data-money></div>
    <label class="chk"><input type="checkbox" name="pl" ${pl ? 'checked' : ''}>${t('f_pledge')}</label>
    <div class="r2"><div><label>${t('f_name')}</label><input class="inp" name="name" autocomplete="name" required></div><div><label>${t('f_phone')}</label><input class="inp" name="phone" type="tel" inputmode="tel" placeholder="+7" autocomplete="tel" required></div></div>
    <div><label>${t('f_comment')}</label><textarea class="inp" name="comm" rows="3"></textarea></div>
    <input name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
    <button class="btn pr lg blk" type="submit">${t('send')}</button>
    <a class="btn wa blk" href="${waHref(C().wa2, t('wa_sell'))}" target="_blank" rel="noopener">${ic('wa')}${t('ap_or')}</a>
  </form>
  <div><div class="box" style="margin-top:0"><h2>${t('how_t')}</h2><div class="steps">${[1, 2, 3, 4].map((i) => `<div><span><b>${t('h' + i)}</b><span>${t('h' + i + 'p')}</span></span></div>`).join('')}</div></div>
  <div class="box"><div class="safe">${ic('shield')}<span>${t('safe')}</span></div></div></div></div></div>
  ${revBlock()}`;
}

/* ---------------- AGENCY / AGENT ---------------- */
function vAgency() {
  setMeta(t('agency_h') + ' — Golden Home', t('why_p'));
  return `<div class="wrap pg" style="padding-bottom:0"><div class="crumbs"><a href="#/">${t('home')}</a><i>/</i><span>${t('agency_h')}</span></div></div>${whyBlock()}<section class="sec"><div class="wrap">${sellBlock()}</div></section>${revBlock()}${faqBlock()}${contBlock()}`;
}
function vAgent(id) {
  const m = team().find((x) => x.id === id);
  if (!m) return vAgency();
  const list = sortL(S.items.filter((o) => o.agent === id), 'new');
  setMeta(m.name + ' — ' + t('specialist'), m.name + ', ' + t('specialist') + '. ' + nObj(list.length));
  return `<div class="wrap pg"><div class="crumbs"><a href="#/">${t('home')}</a><i>/</i><a href="#/agency">${t('agency_h')}</a><i>/</i><span>${esc(m.name)}</span></div>
  <div class="box" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin-top:6px">${ava(m, 'big')}<div style="flex:1;min-width:200px"><h1 style="margin:0;font-size:24px">${esc(m.name)}</h1><div style="color:var(--mut)">${esc(S.lang === 'kz' && m.role_kz ? m.role_kz : m.role || t('specialist'))} · Golden Home · ${nObj(list.length)}</div></div>
  <div style="display:flex;gap:8px"><a class="btn gh" href="${telHref(m.phone || C().phone)}">${ic('phone')}${esc(m.phone || C().phone)}</a><a class="btn wa" href="${waHref(m.wa || m.phone || C().phone, S.lang === 'kz' ? 'Сәлеметсіз бе!' : 'Здравствуйте!')}" target="_blank" rel="noopener">${ic('wa')}WhatsApp</a></div></div>
  <div class="sec-h" style="margin-top:22px"><div><h2>${t('agent_objs')}</h2></div></div>
  ${list.length ? `<div class="rlist">${list.map(rowCard).join('')}</div>` : `<div class="empty">${ic('house')}<b>${t('nothing')}</b></div>`}</div>`;
}

/* ---------------- sheets ---------------- */
function sheet(title, body) {
  const d = document.createElement('div'); d.className = 'ovl';
  d.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><div class="sh"><b>${title}</b><button class="x" aria-label="${t('close')}">${ic('x')}</button></div>${body}</div>`;
  document.body.appendChild(d); document.body.style.overflow = 'hidden';
  const close = () => { d.remove(); document.body.style.overflow = ''; };
  d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('.x')) close(); });
  return { el: d, close };
}
function settingsSheet() {
  const s = sheet(t('settings'), `
    <div class="setrow"><b>${t('lang')}</b><div class="seg"><button data-lang="ru" class="${S.lang === 'ru' ? 'on' : ''}">Русский</button><button data-lang="kz" class="${S.lang === 'kz' ? 'on' : ''}">Қазақша</button></div></div>
    <div class="setrow"><b>${t('theme')}</b><div class="seg"><button data-th="light" class="${S.theme !== 'dark' ? 'on' : ''}">${t('light')}</button><button data-th="dark" class="${S.theme === 'dark' ? 'on' : ''}">${t('dark')}</button></div></div>
    <a class="promo" href="${waHref(SM.wa, 'Здравствуйте! Хочу похожий сайт для бизнеса')}" target="_blank" rel="noopener"><b>${t('promo_t')}</b><span>${SM.phone}</span></a>`);
  s.el.addEventListener('click', (e) => {
    const l = e.target.closest('[data-lang]'), th = e.target.closest('[data-th]');
    if (l) { S.lang = l.dataset.lang; LSset('gh_lang', S.lang); s.close(); shell(); render(); }
    if (th) { S.theme = th.dataset.th; LSset('gh_theme', S.theme); document.documentElement.dataset.theme = S.theme; s.close(); render(); }
  });
}
function moreSheet() {
  const c = C();
  const s = sheet('Golden Home', `<div class="svc" style="grid-template-columns:1fr">
    <a href="#/sell"><i>${ic('tag')}</i><div><b>${t('nav_sell')}</b><span>${t('s_sell_p')}</span></div></a>
    <a href="#/stories"><i>${ic('key')}</i><div><b>${t('nav_st')}</b><span>${t('cs_t')}</span></div></a>
    <a href="#/agency"><i>${ic('users')}</i><div><b>${t('nav_agency')}</b><span>${t('revs_t')} · ${t('cont_t')}</span></div></a>
    <a href="#" data-pick><i>${ic('spark')}</i><div><b>${t('ask_pick')}</b></div></a>
    <a href="${telHref(c.phone)}"><i>${ic('phone')}</i><div><b>${esc(c.phone)}</b><span>${esc(S.lang === 'kz' && c.hours_kz ? c.hours_kz : c.hours)}</span></div></a>
    <a href="#" data-settings><i>${ic('gear')}</i><div><b>${t('settings')}</b><span>${t('lang')} · ${t('theme')}</span></div></a>
  </div>`);
  s.el.addEventListener('click', (e) => { const a2 = e.target.closest('a'); if (!a2) return; if (a2.matches('[data-settings]')) { e.preventDefault(); e.stopPropagation(); s.close(); settingsSheet(); } else if (a2.matches('[data-pick]')) { e.preventDefault(); e.stopPropagation(); s.close(); pickSheet(); } else s.close(); });
}
function bookSheet(o) {
  const m = agentOf(o);
  const s = sheet(t('book_view'), `<form class="form" id="bkF" novalidate><div class="notice">${esc(otitle(o))}<br>${priceTxt(o)}</div>
    <div class="r2"><div><label>${t('view_name')}</label><input class="inp" name="n" autocomplete="name" required></div><div><label>${t('f_phone')}</label><input class="inp" name="p" type="tel" inputmode="tel" placeholder="+7" autocomplete="tel" required></div></div>
    <div><label>${t('view_when')}</label><input class="inp" name="w" placeholder="${S.lang === 'kz' ? 'Мысалы, ертең 18:00' : 'Например, завтра после 18:00'}"></div>
    <button class="btn pr lg blk" type="submit">${t('send')}</button>
    <button class="btn wa blk" type="button" id="bkW">${ic('wa')}${t('send_wa')}</button></form>`);
  const F = $('#bkF', s.el);
  const txt = () => t('wa_view', { id: o.id, t: otitle(o), u: objURL(o) }) + '\n' + (S.lang === 'kz' ? 'Атым: ' : 'Меня зовут: ') + F.n.value + (F.w.value ? '\n' + (S.lang === 'kz' ? 'Уақыты: ' : 'Время: ') + F.w.value : '');
  $('#bkW', s.el).addEventListener('click', () => { if (F.n.value.trim() || telOk(F.p.value)) sendLead('view', F.n.value.trim(), F.p.value.trim(), { 'Объект': '№' + o.id + ' ' + otitle(o) + ', ' + priceTxt(o), 'Время': F.w.value, 'Канал': 'WhatsApp' }, o.id); window.open(waHref(m.wa || m.phone || C().wa || C().phone, txt()), '_blank'); s.close(); });
  F.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!F.n.value.trim()) { F.n.focus(); return; }
    if (!telOk(F.p.value)) { F.p.focus(); return toast(t('need_phone')); }
    const ok = await sendLead('view', F.n.value.trim(), F.p.value.trim(), { 'Объект': '№' + o.id + ' ' + otitle(o) + ', ' + priceTxt(o), 'Время': F.w.value }, o.id);
    if (ok) leadDone(F, t('lead_ok')); else { window.open(waHref(m.wa || m.phone || C().wa || C().phone, txt()), '_blank'); s.close(); }
  });
}
function pickSheet() {
  const s = sheet(t('pick_t'), `<p style="margin:0 0 12px;color:var(--mut)">${t('pick_p')}</p><form class="form" id="pkF" novalidate>
    <div class="r2"><div><label>${t('city')}</label><select class="inp" name="c"><option value="Павлодар">${t('pavlodar')}</option><option value="Аксу">${t('aksu')}</option></select></div><div><label>${t('rooms')}</label><input class="inp" name="rooms" placeholder="2–3"></div></div>
    <div class="r2"><div><label>${t('price_to')}</label><input class="inp" name="b" inputmode="numeric" data-money></div><div><label>${t('district')}</label><input class="inp" name="d"></div></div>
    <label class="chk"><input type="checkbox" name="mo">${S.lang === 'kz' ? 'Ипотекамен аламын' : 'Покупаю в ипотеку'}</label>
    <div class="r2"><div><label>${t('f_name')}</label><input class="inp" name="n" autocomplete="name" required></div><div><label>${t('f_phone')}</label><input class="inp" name="p" type="tel" inputmode="tel" placeholder="+7" autocomplete="tel" required></div></div>
    <button class="btn pr lg blk" type="submit">${t('send')}</button></form>`);
  const F = $('#pkF', s.el);
  bindAp(s.el);
  F.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!F.n.value.trim()) { F.n.focus(); return; }
    if (!telOk(F.p.value)) { F.p.focus(); return toast(t('need_phone')); }
    const data = { 'Город': F.c.value, 'Комнат': F.rooms.value, 'Бюджет до': F.b.value ? F.b.value + ' ₸' : '', 'Район': F.d.value, 'Ипотека': F.mo.checked ? 'да' : '' };
    const ok = await sendLead('pick', F.n.value.trim(), F.p.value.trim(), data);
    if (ok) leadDone(F, t('lead_ok'));
    else { const lines = [t('wa_pick'), ...Object.entries(data).filter(([, v]) => v).map(([k, v]) => k + ': ' + v), t('f_name') + ': ' + F.n.value]; window.open(waHref(C().wa2, lines.join('\n')), '_blank'); s.close(); }
  });
}

/* ---------------- after-render bindings ---------------- */
function bindPh(root) {
  $$('.ph[data-ph]', root).forEach((el) => {
    const o = S.items.find((x) => x.id === +el.dataset.ph) || S.sold.find((x) => x.id === +el.dataset.ph);
    if (!o || !o.photos || o.photos.length < 2) return;
    const img = $('img', el), dots = $$('.dots i', el);
    const set = (i) => { const p = o.photos[i]; if (!p) return; img.src = photoURL(p.t || p.b); dots.forEach((d, k) => d.classList.toggle('on', k === i)); img.dataset.i = i; };
    $$('.zones span', el).forEach((z) => z.addEventListener('mouseenter', () => set(+z.dataset.z)));
    el.addEventListener('mouseleave', () => set(0));
    swipe(el, (d) => { const n = Math.min(o.photos.length, 6); set(((+img.dataset.i || 0) + d + n) % n); });
  });
}
function after(p0, R) {
  const root = app();
  bindPh(root);
  bindMort(root);
  if (p0 === '' ) bindHome();
  if (p0 === 'search') { bindSearch(); sUpdate(false); }
  if (p0 === 'a' && G.o && $('#gmain')) {
    const o = G.o;
    $('#gmain').addEventListener('click', (e) => { const b = e.target.closest('[data-g]'); if (b) { e.stopPropagation(); gShow(G.i + +b.dataset.g); return; } if ($('#gmain').dataset.sw) return; if (e.target.closest('a,button,iframe') || !(o.photos && o.photos.length)) return; lightbox(); });
    swipe($('#gmain'), (d) => gShow(G.i + d));
    const th = $('#gth'); if (th) th.addEventListener('click', (e) => { const b = e.target.closest('[data-gi]'); if (b) gShow(+b.dataset.gi); });
    const sp = $('#showPh'); if (sp) sp.addEventListener('click', (e) => { if (!sp.dataset.shown) { e.preventDefault(); sp.dataset.shown = 1; $('span', sp).textContent = sp.dataset.ph; } });
    const dt = $('#dscT'); if (dt) dt.addEventListener('click', () => { const d = $('#dsc'); const c = d.classList.toggle('clip'); dt.textContent = c ? t('show_all') : t('hide'); });
    $('#bookV').addEventListener('click', () => bookSheet(o));
    const mq = $('#mortQ'); if (mq) mq.addEventListener('click', () => { const s = sheet(t('ap_t'), apForm(o.price, o.id)); bindAp(s.el); });
    const vb = $('#vidB'); if (vb) vb.addEventListener('click', (e) => { e.stopPropagation(); const g = $('#gmain'); g.classList.add('vid'); g.innerHTML = `<iframe src="${esc(igEmbed(o.video))}" title="video" allow="autoplay; encrypted-media; fullscreen" allowfullscreen loading="lazy" scrolling="no"></iframe>`; });
    $('#shareB').addEventListener('click', async () => { const u = objURL(o); try { if (navigator.share) await navigator.share({ title: otitle(o), text: priceTxt(o), url: u }); else { await navigator.clipboard.writeText(u); toast(t('copied')); } } catch (e) {} });
    drawDetailMap(o);
  }
  if (p0 === 'fav') { const b = $('#favClr'); if (b) b.addEventListener('click', () => { S.fav.clear(); LSset('gh_fav', []); render(); }); }
  if (p0 === 'sell') {
    const F = $('#sellF');
    bindAp(root);
    F.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (F.website.value) return;
      if (!F.name.value.trim()) { F.name.focus(); return; }
      if (!telOk(F.phone.value)) { F.phone.focus(); return toast(t('need_phone')); }
      const data = { 'Что продаёт': F.kind.value + (F.rooms.value ? ', ' + F.rooms.value + ' комн.' : ''), 'Город': F.city.value, 'Адрес': F.addr.value, 'Площадь': F.area.value, 'Этаж': F.floor.value, 'Цена': F.price.value ? F.price.value + ' ₸' : '', 'В ипотеке / залоге': F.pl.checked ? 'да' : '', 'Комментарий': F.comm.value };
      const b2 = $('button[type=submit]', F); b2.disabled = true;
      const ok = await sendLead('sell', F.name.value.trim(), F.phone.value.trim(), data);
      if (ok) leadDone(F, t('lead_ok'));
      else { b2.disabled = false; const L = [t('wa_sell'), ...Object.entries(data).filter(([, v]) => v).map(([k, v]) => k + ': ' + v), t('f_name') + ': ' + F.name.value, t('f_phone') + ': ' + F.phone.value]; window.open(waHref(C().wa2, L.join('\n')), '_blank'); }
    });
  }
  if (p0 === '' || p0 === 'ipoteka') bindAp(root);
  if (p0 === '' || p0 === 'agency') bindOffices(root);
}
function bindHome() {
  const upd = () => { const hc = homeCount(); const g = $('#hGo'); g.href = '#/search' + buildQ(hc.f); $('span', g).textContent = t('show_n', { n: nObj(hc.n) }); };
  const hk = $('#hKind'); if (hk) hk.addEventListener('change', (e) => { HS.kind = e.target.value; const r = $('.sf.rooms'); r.hidden = !(HS.kind === 'flat' || HS.kind === 'house'); if (r.hidden) { HS.rooms = []; $$('[data-hr]').forEach((x) => x.classList.remove('on')); } upd(); });
  const hcSel = $('#hC'); if (hcSel) hcSel.addEventListener('change', (e) => { HS.city = e.target.value; HS.d = ''; render(); });
  $$('[data-hr]').forEach((b) => b.addEventListener('click', () => { const v = b.dataset.hr; const i = HS.rooms.indexOf(v); if (i >= 0) HS.rooms.splice(i, 1); else HS.rooms.push(v); b.classList.toggle('on'); upd(); }));
  $('#hP').addEventListener('input', (e) => { const d = digits(e.target.value); HS.pmax = d; e.target.value = d ? nf(+d) : ''; upd(); });
  bindPay();
}

/* ---------------- global clicks ---------------- */
document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="https://wa.me/"],a[href^="tel:"]'); if (a && !a.href.includes(SM.wa)) { const o = route().parts[0] === 'a' && S.items.find((x) => x.id === +route().parts[1]); hit(a.href.startsWith('tel:') ? 'call' : 'wa', o ? o.agent : ''); } }, true);
document.addEventListener('click', (e) => {
  const f = e.target.closest('[data-fav],[data-fav2]');
  if (f) {
    e.preventDefault(); e.stopPropagation();
    const id = +(f.dataset.fav || f.dataset.fav2);
    if (S.fav.has(id)) S.fav.delete(id); else S.fav.add(id);
    LSset('gh_fav', [...S.fav]);
    $$(`[data-fav="${id}"]`).forEach((x) => x.classList.toggle('on', S.fav.has(id)));
    if (f.dataset.fav2) { const sp = $('span', f); if (sp) sp.textContent = (S.fav.has(id) ? '✓ ' : '') + t('nav_fav'); }
    hdrState(route().parts[0] || '');
    if (route().parts[0] === 'fav') render();
    return;
  }
  const ak = e.target.closest('[data-ask]'); if (ak) { askSheet(+ak.dataset.ask); return; }
  const lg = e.target.closest('[data-hl]'); if (lg) { S.lang = S.lang === 'kz' ? 'ru' : 'kz'; LSset('gh_lang', S.lang); shell(); render(); return; }
  if (e.target.closest('[data-settings]')) { e.preventDefault(); settingsSheet(); return; }
  if (e.target.closest('[data-more]')) { e.preventDefault(); moreSheet(); return; }
  if (e.target.closest('[data-pick]')) { e.preventDefault(); pickSheet(); return; }
});

/* ---------------- shell (header/footer/tabbar) ---------------- */
function shell() {
  const c = C();
  const brand = `<a class="logo" href="#/" aria-label="Golden Home"><span class="lg">${LOGO}</span><span><b>Golden Home</b><small>${t('agency')}</small></span></a>`;
  $('#hdr').innerHTML = `<div class="wrap">
    ${brand}
    <span class="city">${ic('pin')}${t('cities')}</span>
    <nav class="nav"><a href="#/search" data-nav="buy">${t('nav_buy')}</a><a href="#/ipoteka" data-nav="mort">${t('nav_mort')}</a><a href="#/sell" data-nav="sell">${t('nav_sell')}</a><a href="#/stories" data-nav="stories">${t('nav_st')}</a><a href="#/agency" data-nav="agency">${t('nav_agency')}</a></nav>
    <div class="hdr-r">
      <a class="hphone" href="${telHref(c.phone)}">${esc(c.phone)}<small>${esc(S.lang === 'kz' && c.hours_kz ? c.hours_kz : c.hours)}</small></a>
      <a class="ib" href="#/fav" data-nav="fav" aria-label="${t('nav_fav')}">${ic('heart')}<span class="cnt favcnt" hidden></span></a>
      <button class="hl" data-hl lang="${S.lang === 'kz' ? 'ru' : 'kk'}">${S.lang === 'kz' ? 'Рус' : 'Қаз'}</button>
      <button class="ib" data-settings aria-label="${t('settings')}">${ic('gear')}</button>
      <a class="btn pr" href="#/ipoteka">${t('cta_mort')}</a>
    </div></div>`;
  $('#tabbar').innerHTML = `<a href="#/" data-nav="home">${ic('home')}${t('tab_home')}</a><a href="#/search" data-nav="search">${ic('search')}${t('tab_search')}</a><a href="#/ipoteka" data-nav="mort">${ic('pct')}${t('tab_mort')}</a><a href="#/fav" data-nav="fav">${ic('heart')}<span class="cnt favcnt" hidden></span>${t('tab_fav')}</a><a href="#" data-more>${ic('more')}${t('tab_more')}</a>`;
  $('#ftr').innerHTML = `<div class="wrap"><div class="fgrid">
    <div>${brand}<p>${t('f_about')}</p></div>
    <div><h4>${t('f_cat')}</h4><ul><li><a href="#/search?kind=flat&rooms=1">${t('t_r1')}</a></li><li><a href="#/search?kind=flat&rooms=2">${t('t_r2')}</a></li><li><a href="#/search?kind=flat&rooms=3">${t('t_r3')}</a></li><li><a href="#/search?kind=flat&rooms=4">${t('t_r4')}</a></li></ul></div>
    <div><h4>${t('f_srv')}</h4><ul><li><a href="#/ipoteka">${t('s_mort')}</a></li><li><a href="#/sell">${t('s_sell')}</a></li><li><a href="#/stories">${t('nav_st')}</a></li><li><a href="#/agency">${t('nav_agency')}</a></li></ul></div>
    <div><h4>${t('f_cont')}</h4><ul><li><a href="${telHref(c.phone)}">${esc(c.phone)}</a> · ${t('nav_mort').toLowerCase()}</li><li><a href="${telHref(c.phone2)}">${esc(c.phone2)}</a> · ${t('ph_est2')}</li><li><a href="https://instagram.com/${esc(c.insta)}" target="_blank" rel="noopener">@${esc(c.insta)}</a></li>${offices().map((f) => `<li>${esc(S.lang === 'kz' && f.city_kz ? f.city_kz : f.city)}: ${esc(S.lang === 'kz' && f.address_kz ? f.address_kz : f.address)}</li>`).join('')}</ul></div>
  </div><div class="fbot"><span>© ${new Date().getFullYear()} Golden Home · ${t('agency')}</span><span><button data-settings style="color:var(--pr-t);font-weight:600">${t('settings')}</button> · <a href="${waHref(SM.wa, 'Здравствуйте! Хочу похожий сайт для бизнеса')}" target="_blank" rel="noopener">${t('promo_t')} ${SM.phone}</a> · <a href="admin.html">${t('staff')}</a> · ${t('made_by')} <a href="https://sitemakerkz.com/" target="_blank" rel="noopener">SiteMaker</a></span></div></div>`;
  hdrState(route().parts[0] || '');
}

/* ---------------- start ---------------- */
document.documentElement.dataset.theme = S.theme;
try { if (!sessionStorage.getItem('gh_v')) { sessionStorage.setItem('gh_v', 1); hit('visit'); } } catch (e) {}
shell();
render();
load().then(() => shell());
})();
