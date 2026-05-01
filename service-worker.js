// service-worker.js

const ORIGIN = self.location.origin;
const DEFAULT_ICON  = '/assets/img/avatars/icon-192x192.png';
const DEFAULT_BADGE = '/assets/img/avatars/icon-72x72.png';

// --- Helpers ---
function safeJson(data) {
  try { return data ? data.json() : {}; } catch { return {}; }
}

function normalizePayload(j) {
  const n = j.notification || {};
  const d = j.data || j; // si no hay 'data', tratamos todo como data

  const url = d.url || d.click_action || n.click_action || ORIGIN;

  return {
    title: n.title || d.title || 'Notificación',
    body:  n.body  || d.body  || '',
    icon:  n.icon  || d.icon  || DEFAULT_ICON,
    badge: n.badge || d.badge || DEFAULT_BADGE,
    image: n.image || d.image,
    tag:   d.tag   || n.tag,
    renotify: d.renotify === true || d.renotify === 'true' || false,
    requireInteraction: d.requireInteraction === true || d.requireInteraction === 'true' || false,
    data: { url, ...d }, // guardamos también el resto del payload
    actions: Array.isArray(n.actions) ? n.actions : []
  };
}

async function openOrFocus(url) {
  const all = await clients.matchAll({ type: 'window', includeUncontrolled: true });

  // 1) Si hay pestaña del mismo ORIGIN, fócus y que la SPA navegue por postMessage
  for (const c of all) {
    try {
      if (c.url.startsWith(ORIGIN)) {
        await c.focus();
        c.postMessage({ type: 'OPEN_URL', url });
        return true;
      }
    } catch {}
  }

  // 2) Si no hay pestañas, abre ventana (sirve también para URL externas)
  if (clients.openWindow) {
    await clients.openWindow(url);
    return true;
  }
  return false;
}

// --- Mostrar SIEMPRE la notificación desde el SW ---
self.addEventListener('push', (event) => {
  const j = safeJson(event.data);
  const p = normalizePayload(j);

  const show = self.registration.showNotification(p.title, {
    body: p.body,
    icon: p.icon,
    badge: p.badge,
    image: p.image,
    tag: p.tag,
    renotify: p.renotify,
    requireInteraction: p.requireInteraction,
    data: p.data,            // <- aquí viaja la URL
    actions: p.actions       // [{action:'open', title:'Abrir'}] si las usas
  });

  event.waitUntil(show);
});

// --- Click en la notificación ---
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const action = event.action; // si usas botones
  const url = (event.notification && event.notification.data && event.notification.data.url) || ORIGIN;

  event.waitUntil((async () => {
    // Si defines acciones, podrías rutear distinto por 'action'
    await openOrFocus(url);
  })());
});

// (opcional) telemetría al cerrar
self.addEventListener('notificationclose', () => {});

// Lifecycle: actualizar rápido y tomar control
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
