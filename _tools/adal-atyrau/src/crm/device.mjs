// CRM: уведомления и установка на экран телефона.
import { A, LS, api, ic, sheet, toast, act, DEMO, hooks } from './core.mjs';
import { ACT } from './parts.mjs';

export const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true || !!LS.get('inst', 0);
let prompt = null; addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); prompt = e; }); addEventListener('appinstalled', () => { LS.set('inst', 1); prompt = null; hooks.paint(); });
export const canInstall = () => !!prompt;
ACT.install = async () => {
  if (prompt) { prompt.prompt(); const r = await prompt.userChoice; if (r.outcome === 'accepted') { LS.set('inst', 1); prompt = null; hooks.paint(); } return; }
  sheet('CRM на экран телефона', IOS ? `<ol class="hw"><li>Откройте эту страницу в Safari.</li><li>Нажмите «Поделиться» ${ic('share')} внизу экрана.</li><li>Выберите «На экран Домой» и «Добавить».</li><li>Дальше открывайте CRM значком «Адал» с экрана.</li></ol><p class="hn">На iPhone уведомления работают только у CRM, поставленной на экран.</p>` : `<ol class="hw"><li>Откройте меню браузера: три точки справа вверху.</li><li>Нажмите «Добавить на главный экран» или «Установить приложение».</li><li>Подтвердите. Значок «Адал CRM» появится рядом с другими приложениями.</li></ol>`);
};

const unb = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (x) => x.charCodeAt(0)), b64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const pushCan = () => !DEMO && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
export const pushOn = () => pushCan() && Notification.permission === 'granted' && !!LS.get('push', 0);
const reg = async () => { await navigator.serviceWorker.register('sw.js'); return navigator.serviceWorker.ready; };
export async function pushStart() {
  if (!pushCan()) throw new Error(IOS ? 'Сначала поставьте CRM на экран телефона: на iPhone уведомления работают только так' : 'Этот браузер не умеет показывать уведомления. Откройте CRM в Chrome');
  const p = await Notification.requestPermission(); if (p !== 'granted') throw new Error('Телефон не разрешил уведомления. Включите их в настройках браузера для sitemakerkz.com');
  const r = await reg(), { key } = await api('/crm/push'), k = unb(key); let s = await r.pushManager.getSubscription(); if (s && s.options.applicationServerKey && b64(s.options.applicationServerKey) !== key) { await s.unsubscribe(); s = null; }
  s = s || (await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: k })); await api('/crm/push', { json: { ep: s.endpoint, p: b64(s.getKey('p256dh')), a: b64(s.getKey('auth')) } }); LS.set('push', 1);
}
export async function pushStop() { const r = await navigator.serviceWorker.getRegistration(), s = r && (await r.pushManager.getSubscription()); if (s) { await api('/crm/push?ep=' + encodeURIComponent(s.endpoint), { method: 'DELETE' }).catch(() => {}); await s.unsubscribe(); } LS.del('push'); }
// при каждом открытии проверяем, что подписка жива, и отдаём её серверу: телефон иногда меняет адрес
export async function pushKeep() { if (!pushOn()) return; try { const r = await reg(), s = await r.pushManager.getSubscription(); if (s) await api('/crm/push', { json: { ep: s.endpoint, p: b64(s.getKey('p256dh')), a: b64(s.getKey('auth')) } }); else LS.del('push'); } catch (e) { /* попробуем в следующий раз */ } }
ACT.pushon = (b) => { b.disabled = true; act(pushStart, 'Уведомления включены').finally(() => { b.disabled = false; }); };
ACT.pushoff = () => act(pushStop, 'Уведомления выключены');
ACT.pushtest = () => act(async () => { const r = await api('/crm/push', { json: { test: 1 } }); toast(r.n ? 'Отправили. Уведомление придёт через пару секунд' : 'Телефон не принял уведомление. Выключите и включите ещё раз', !r.n); });

export function push() {
  const on = pushOn(), ios = IOS && !installed();
  return { t: 'Уведомления', back: '#/more', h: `<div class="nar"><p class="big">${on ? 'На этом телефоне уведомления включены' : 'Новая заявка придёт прямо на телефон'}</p><p class="tx">Даже если CRM закрыта: кто написал, номер и что хочет. За час до показа придёт напоминание, а утром план на день.</p>${DEMO ? '<p class="note">В примере уведомления не работают. В рабочей CRM здесь стоит кнопка «Включить уведомления».</p>' : ios ? '<p class="note">На iPhone уведомления работают только у CRM, поставленной на экран.</p><p class="bts"><button class="bt" type="button" data-a="install">Как поставить на экран</button></p>' : on ? '<p class="bts"><button class="bt" type="button" data-a="pushtest">Прислать пробное</button><button class="bt li" type="button" data-a="pushoff">Выключить</button></p>' : `<p class="bts"><button class="bt" type="button" data-a="pushon">${ic('bell')}Включить уведомления</button></p>`}${on && !IOS ? '<p class="hn">Если уведомления приходят с опозданием, разрешите браузеру работать в фоне: настройки телефона, «Батарея», ваш браузер, «Без ограничений».</p>' : ''}</div>` };
}
