/* Service worker halaman depan aplikasi.duadimensi.my.id
   - Halaman (index.html) SELALU diambil dari internet, jadi perubahan di GitHub langsung terlihat.
     Kalau tidak ada internet, tampil layar "Tidak ada internet" (aplikasinya memang butuh internet).
   - Ikon disimpan supaya cepat.
   - Aplikasi Google (script.google.com), font, dan situs lain TIDAK disentuh.
   Kalau mengubah daftar ikon, naikkan angka VERSI. */
var VERSI = 'dd-v1';
var IKON = ['icons/logo.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSI).then(function (c) { return c.addAll(IKON); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== VERSI; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

var OFFLINE = '<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
  '<title>Tidak ada internet – Dua Dimensi</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:system-ui,sans-serif;' +
  'background:#0e58a6;color:#fff;text-align:center;padding:24px}img{width:88px;height:88px;background:#fff;border-radius:50%;padding:8px}' +
  'button{margin-top:18px;height:46px;padding:0 22px;border:0;border-radius:12px;background:#fff;color:#0e58a6;font:inherit;font-weight:700}</style>' +
  '<div><img src="icons/logo.svg" alt=""><h2>Tidak ada internet</h2><p>Periksa koneksi HP / laptop, lalu coba lagi.</p>' +
  '<button onclick="location.reload()">Coba lagi</button></div></html>';

self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;   // biarkan Google, font, CBT apa adanya
  if (req.mode === 'navigate') {                                            // halaman: selalu dari internet
    e.respondWith(fetch(req).catch(function () {
      return new Response(OFFLINE, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    }));
    return;
  }
  if (url.pathname.indexOf('/icons/') >= 0) {                               // ikon: simpanan dulu
    e.respondWith(caches.match(req).then(function (r) { return r || fetch(req); }));
  }
});
