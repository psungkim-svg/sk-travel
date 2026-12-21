/* SK 여행 현장 가이드 — v1.9.3
   - 업데이트 뒤 처음 열 때 완료 메시지를 표시하고, 설정에 적용 시각을 계속 표시합니다(필라델피아 기준).
   - v1.9.1 체크리스트 삼각형 크기와 글자 위아래 간격을 줄였습니다.
   - v1.9.0 체크리스트: 톡=체크, 꾹=메뉴(이름 수정·크기 전환·이동·삭제).
   - 이전 캐시는 새 버전 설치 후 자동으로 정리됩니다. */
const CACHE = 'sk-guide-1.9.3';
const ASSETS = [
  './',
  './index.html',
  './app.js',
  './packing.html',
  './schedule-seed.html',
  './schedule-day-source.json',
  './spain-trip-data.json',
  './manifest.json',
  './version.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-192.png',
  './icons/icon-maskable-512.png',
  './icons/favicon-32.png',
  './icons/apple-touch-icon.png'
];

/* 새 버전 알림 배너에서 "새로고침"을 누르면 대기 중인 SW를 바로 활성화합니다. */
self.addEventListener('message', e => {
  if (e.data?.type === 'SKIP_WAITING') self.skipWaiting()
});

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE)
    .then(c => Promise.all(ASSETS.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => null))))
    .then(() => self.skipWaiting())
));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('sk-guide-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  // 버전 확인용 쿼리스트링 요청은 네트워크만 사용(캐시가 무한히 쌓이는 문제 방지)
  if (url.pathname.endsWith('/version.json')) return;
  e.respondWith(
    fetch(req).then(r => {
      if (r && r.ok) {
        const copy = r.clone();
        e.waitUntil(caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {}));
      }
      return r
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || caches.match('./index.html')))
  );
});
