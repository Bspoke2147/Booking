/* 비스포크 예약판 PWA - 앱 껍데기만 캐시하고 데이터는 항상 시트에서 새로 받아옵니다. */
const CACHE = "bespoke-admin-v5";
const SHELL = [
  "./admin.html",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  // 구글 시트 API와 다른 도메인 요청은 서비스워커를 거치지 않습니다.
  if (url.origin !== self.location.origin) return;
  if (event.request.method !== "GET") return;

  // 문서는 네트워크 우선(항상 최신), 실패하면 캐시.
  event.respondWith(
    fetch(event.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(cache => cache.put(event.request, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
