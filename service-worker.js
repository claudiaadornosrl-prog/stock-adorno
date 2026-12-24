// Service Worker — Stock Adorno
const CACHE_VERSION = 'stock-adorno-v121-buscador-locales';
const CACHE_ASSETS = ['./', './index.html',
  './manual.js', './inventario.js', './permisos.js', './adorno-tablas.js', './precios.js', './hoja.js', './hoja_contar.js', './reponer.js', './rfid_comun.js', './manifest.webmanifest', './favicon.svg'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_VERSION).then(c => c.addAll(CACHE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      // (25-nov, Infra) solo borra las cachés de Stock: todos los módulos comparten el dominio (y las cachés)
      Promise.all(keys.filter(k => k.startsWith('stock-adorno-') && k !== CACHE_VERSION).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // Network-first: si falla la red, fallback a cache
  e.respondWith(
    fetch(req).then(r => {
      if (r && r.ok && new URL(req.url).origin === location.origin) {
        const clone = r.clone();
        caches.open(CACHE_VERSION).then(c => c.put(req, clone));
      }
      return r;
    }).catch(() => caches.match(req))
  );
});

// ── Web Push (notificaciones de traslados y pedidos de foto) ──
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { title: 'Stock', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Stock · Claudia Adorno', {
    body: d.body || '',
    icon: d.icon || './favicon.svg',
    badge: './favicon.svg',
    tag: d.tag || 'stock-default',
    renotify: true,
    data: { url: d.url || './' },
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) {
      if (c.url.includes('stock-adorno') && 'focus' in c) { c.navigate(url); return c.focus(); }
    }
    return clients.openWindow(url);
  }));
});
