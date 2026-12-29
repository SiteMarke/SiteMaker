// Связь с сервером. В режиме примера (API = 'demo') тот же серверный код отвечает прямо в браузере: src/crm/demo.mjs
import { API } from './core.mjs';
export const DEMO = API === 'demo', WA = API === 'wa'; // wa: сервера ещё нет, заявки уходят готовым текстом в WhatsApp
let demo; const ready = () => demo || (demo = window.UyutDemo ? Promise.resolve(window.UyutDemo) : new Promise((ok, no) => { const s = document.createElement('script'); s.src = document.documentElement.dataset.base + 'a/demo.js'; s.onload = () => ok(window.UyutDemo); s.onerror = no; document.head.append(s); }));
export async function req(path, o = {}) { if (WA) throw new Error('wa'); if (DEMO) return (await ready()).fetch(path, o); return fetch(API + path, o); }
export const pic = async (k) => (DEMO ? (await ready()).pic(k) : API + '/p/' + k);
