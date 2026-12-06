// 홈 화면 앱용 서비스 워커
// - 앱 화면(index.html·아이콘)은 "네트워크 먼저": 새 버전을 올리면 다음 실행 때 바로 반영, 인터넷이 끊기면 저장본으로 열림
// - 거래소 시세·ntfy 같은 바깥 주소는 건드리지 않음 (항상 실시간)
const CACHE = 'rsi-chart-v3';   // 새 버전을 올릴 때 숫자만 올리면 예전 저장본이 지워짐
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if(req.method !== 'GET' || url.origin !== self.location.origin) return;   // 시세 API 등은 그대로 통과
  e.respondWith(
    fetch(req).then(res => {
      if(res.ok){ const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, {ignoreSearch:true}).then(r => r || caches.match('./index.html')))
  );
});
