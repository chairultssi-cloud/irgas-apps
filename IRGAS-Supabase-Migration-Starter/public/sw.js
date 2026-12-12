// Service Worker for IRGAS FC PWA
const CACHE_NAME = 'irgas-fc-v22';
const PRECACHE_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/irgas-icon-192.png',
  '/irgas-icon-512.png',
  '/irgas-maskable-192.png',
  '/irgas-maskable-512.png',
  '/logo.png',
  '/favicon.ico',
  '/favicon-32x32.png',
  '/favicon-16x16.png'
];

const MANIFEST_PAYLOAD = {
  id: '/?pwa=irgas_v2',
  name: 'IRGAS FC Dadap Gg Assoy',
  short_name: 'IRGAS FC',
  description: 'Aplikasi Resmi IRGAS FC Dadap Gg Assoy 2011 untuk Manajemen, Pemain, dan Member',
  start_url: '/?pwa=irgas_v2',
  scope: '/',
  display: 'standalone',
  orientation: 'portrait',
  background_color: '#071330',
  theme_color: '#071330',
  prefer_related_applications: false,
  categories: ['sports', 'social'],
  icons: [
    { src: '/irgas-icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: '/irgas-icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: '/irgas-maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
    { src: '/irgas-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
  ]
};

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      // Pre-seed manifest into cache to guarantee valid JSON even if proxy redirects
      cache.put(
        '/manifest.json',
        new Response(JSON.stringify(MANIFEST_PAYLOAD), {
          headers: {
            'Content-Type': 'application/manifest+json; charset=utf-8',
            'Access-Control-Allow-Origin': '*'
          }
        })
      );
      return cache.addAll(PRECACHE_ASSETS).catch((err) => {
        console.warn('[SW] Non-critical precache notice:', err);
      });
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    Promise.all([
      self.clients.claim(),
      caches.keys().then((keys) => {
        return Promise.all(
          keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
        );
      })
    ])
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  if (!event.request.url.startsWith('http')) return;

  const url = new URL(event.request.url);

  // CRITICAL: Never intercept or cache Vite dev server modules or queries
  if (
    url.pathname.includes('/node_modules/') ||
    url.pathname.includes('/@vite/') ||
    url.pathname.includes('/@fs/') ||
    url.pathname.includes('/@id/') ||
    url.pathname.includes('/src/') ||
    url.search.includes('v=') ||
    url.search.includes('t=')
  ) {
    return;
  }

  // For manifest.json: Cache-First to guarantee valid JSON under any proxy
  if (url.pathname === '/manifest.json') {
    event.respondWith(
      caches.match('/manifest.json').then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
          }
          return res;
        });
      })
    );
    return;
  }

  // If opening main document, try network first, then cache fallback
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => caches.match('/index.html').then((res) => res || caches.match('/')))
    );
    return;
  }

  // For static icons, images: Cache First, fallback to Network
  if (
    url.pathname.endsWith('.png') ||
    url.pathname.endsWith('.ico') ||
    url.pathname.endsWith('.svg') ||
    url.pathname.endsWith('.webp') ||
    url.pathname.endsWith('.jpg') ||
    url.pathname.endsWith('.jpeg')
  ) {
    event.respondWith(
      caches.match(event.request, { ignoreSearch: true }).then((cached) => {
        if (cached) {
          fetch(event.request)
            .then((res) => {
              if (res && res.status === 200) {
                const copy = res.clone();
                caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
              }
            })
            .catch(() => {});
          return cached;
        }

        return fetch(event.request).then((networkRes) => {
          if (networkRes && networkRes.status === 200) {
            const copy = networkRes.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return networkRes;
        });
      })
    );
    return;
  }

  // Production hashed bundles in /assets/
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((networkRes) => {
          if (networkRes && networkRes.status === 200) {
            const copy = networkRes.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return networkRes;
        });
      })
    );
    return;
  }

  // Default network pass-through
  event.respondWith(fetch(event.request));
});

// WhatsApp-style system notification click handler
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || '/';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url && client.url.includes(self.location.origin) && 'focus' in client) {
          if ('navigate' in client && targetUrl !== '/') {
            client.navigate(targetUrl);
          }
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});

// Push notification event for background notifications
self.addEventListener('push', (event) => {
  let data = { title: 'IRGAS FC', body: 'Ada pesan atau info terbaru masuk', url: '/' };
  try {
    if (event.data) {
      data = event.data.json();
    }
  } catch {
    if (event.data) {
      data = event.data.text();
    }
  }

  const options = {
    body: data.body,
    icon: '/irgas-icon-192.png',
    badge: '/favicon-32x32.png',
    vibrate: [200, 100, 200, 100, 200],
    data: { url: data.url || '/' },
    tag: data.tag || 'irgas-live-notification',
    renotify: true
  };

  event.waitUntil(self.registration.showNotification(data.title, options));
});
