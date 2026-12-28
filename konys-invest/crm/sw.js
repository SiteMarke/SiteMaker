/* Konys Invest CRM — уведомления о новых заявках. Страницы не кэшируем: CRM всегда открывается свежей. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data.json(); } catch (x) {}
  e.waitUntil(Promise.all([self.registration.showNotification(d.t || 'Konys Invest CRM', { body: d.b || '', tag: d.g || 'konys', renotify: true, icon: '../icon-192.png', badge: '../icon-192.png', vibrate: [140, 70, 140], data: { u: d.u || '#/leads' } }), self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((a) => a.forEach((c) => c.postMessage('lead')))]));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close(); const u = new URL(e.notification.data.u, self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((a) => { const w = a.find((c) => c.url.startsWith(self.registration.scope)); return w ? w.focus().then((c) => (c && c.navigate ? c.navigate(u) : null)).catch(() => self.clients.openWindow(u)) : self.clients.openWindow(u); }));
});
