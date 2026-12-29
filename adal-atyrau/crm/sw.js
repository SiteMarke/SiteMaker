// CRM «Адал»: уведомления о новых заявках. Страницы не храним, CRM всегда открывается свежей.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data.json(); } catch (x) { /* пустое уведомление */ }
  e.waitUntil(Promise.all([self.registration.showNotification(d.t || 'Адал CRM', { body: d.b || '', tag: d.g || 'adal', renotify: true, icon: '../icon-192.png', badge: '../badge.png', vibrate: [140, 70, 140], data: { u: d.u || '#/today' } }), self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((L) => L.forEach((c) => c.postMessage('pull')))]));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close(); const u = new URL(e.notification.data.u, self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((L) => { const w = L.find((c) => c.url.startsWith(self.registration.scope)); return w ? w.focus().then((c) => (c && c.navigate ? c.navigate(u) : null)).catch(() => self.clients.openWindow(u)) : self.clients.openWindow(u); }));
});
