const CACHE_NAME = 'waec-prep-v1.0.4';
const DATA_CACHE = 'waec-data-v1.0.4';

const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/config.js',
  '/css/style.css',
  '/js/app.js',
  '/js/quiz.js',
  '/js/storage.js',
  '/js/ui.js',
  '/manifest.json',
  '/public/icon-192.png',
  '/public/icon-512.png'
];

const DATA_FILES = [
  '/data/subjects.json',
  '/data/questions/mathematics.json',
  '/data/questions/english.json',
  '/data/questions/biology.json',
  '/data/questions/chemistry.json',
  '/data/questions/physics.json',
  '/data/questions/economics.json',
  '/data/questions/geography.json',
  '/data/questions/literature.json',
  '/data/questions/agricultural_science.json',
  '/data/questions/commerce.json',
  '/data/questions/crk.json',
  '/data/questions/financial_accounting.json',
  '/data/questions/further_mathematics.json',
  '/data/questions/technical_drawing.json',
  '/data/questions/visual_arts.json',
  '/data/questions/yoruba.json'
];

// Install: cache all static assets
self.addEventListener('install', event => {
  event.waitUntil(
    Promise.all([
      caches.open(CACHE_NAME).then(cache => cache.addAll(STATIC_ASSETS)),
      caches.open(DATA_CACHE).then(cache => cache.addAll(DATA_FILES))
    ]).then(() => self.skipWaiting())
  );
});

// Activate: clean old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME && key !== DATA_CACHE)
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// Fetch strategy:
// - Data files → Network first, fallback to cache
// - Everything else → Cache first, fallback to network
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  if (url.pathname.startsWith('/data/')) {
    // Network first for data
    event.respondWith(
      fetch(event.request)
        .then(response => {
          const clone = response.clone();
          caches.open(DATA_CACHE).then(cache => cache.put(event.request, clone));
          return response;
        })
        .catch(() => caches.match(event.request))
    );
  } else {
    // Cache first for static assets
    event.respondWith(
      caches.match(event.request)
        .then(cached => cached || fetch(event.request)
          .then(response => {
            const clone = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
            return response;
          })
        )
    );
  }
});

// Listen for refresh message from app
self.addEventListener('message', event => {
  if (event.data === 'REFRESH_DATA') {
    caches.delete(DATA_CACHE).then(() => {
      caches.open(DATA_CACHE).then(cache => cache.addAll(DATA_FILES));
    });
  }
});
