const CACHE_NAME = 'watmymood-v1';
const assets = [
    '/',
    '/index.html',
    '/assets/css/style.css',
    '/assets/js/app.js',
    '/assets/js/face-api.min.js',
    '/manifest.json'
];

self.addEventListener('install', event => {
    event.waitUntil(
        cache.open(CACHE_NAME).then(cache => {
            return cache.addAll(assets);
        })
    );
});

self.addEventListner('install', event => {
    event.respondWidth(
        caches.match(event.request).then(response =>{
            return response || fetch(event.request);
        })
    );
});