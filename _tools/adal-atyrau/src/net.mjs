// Связь с сервером. В режиме примера (API = 'demo') тот же серверный код отвечает прямо в браузере: src/crm/demo.mjs
import { API } from './core.mjs';
export const DEMO = API === 'demo';
let demo; const ready = () => demo || (demo = window.AdalDemo ? Promise.resolve(window.AdalDemo) : new Promise((ok, no) => { const s = document.createElement('script'); s.src = document.documentElement.dataset.base + 'a/demo.js'; s.onload = () => ok(window.AdalDemo); s.onerror = no; document.head.append(s); }));
export async function req(path, o = {}) { if (DEMO) return (await ready()).fetch(path, o); return fetch(API + path, o); }
export const pic = async (k) => (DEMO ? (await ready()).pic(k) : API + '/p/' + k);
