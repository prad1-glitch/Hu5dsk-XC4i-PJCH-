/*
 * sw.js — Service Worker: เก็บไฟล์ทั้งหมดของแอปไว้ในเครื่อง เพื่อให้ใช้งานออฟไลน์ได้ 100%
 * เปิดแอปครั้งแรก (ตอนมีเน็ต) ไฟล์จะถูกบันทึกลงเครื่อง ครั้งต่อไปโหลดจากเครื่องเสมอ
 *
 * ถ้าแก้ไขไฟล์ใด ๆ แล้วอัปโหลดใหม่ ให้เปลี่ยนเลขเวอร์ชันด้านล่าง (เช่น v1 -> v2)
 * เพื่อให้เครื่องที่ติดตั้งไว้แล้วโหลดไฟล์ชุดใหม่
 */
const CACHE = 'basecalc-p3202663e24';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// ใช้ไฟล์ในเครื่องก่อนเสมอ (cache first) -> ไม่ต้องพึ่งเน็ต
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      return fetch(req)
        .then((res) => {
          if (res.ok && new URL(req.url).origin === self.location.origin) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()));
    })
  );
});
