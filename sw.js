// 離線快取。版本與檔案清單由 tools/release.py 自動更新，請勿手動修改下面兩行。
const VERSION = 'c50b74dbf9';
const FILES = ['./', './css/app.css', './fonts/head.woff2', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/story-192.png', './icons/story-512.png', './js/core/audio.js', './js/core/hall.js', './js/core/kit.js', './js/core/people.js', './js/core/speech.js', './js/core/stage.js', './js/main.js', './js/units/assembly.js', './js/units/audio.js', './js/units/boot.js', './js/units/camprint.js', './js/units/case.js', './js/units/cooler.js', './js/units/cpu.js', './js/units/gpu.js', './js/units/hdd.js', './js/units/index.js', './js/units/journey.js', './js/units/keyboard.js', './js/units/monitor.js', './js/units/motherboard.js', './js/units/mouse.js', './js/units/network.js', './js/units/overview.js', './js/units/ports.js', './js/units/psu.js', './js/units/ram.js', './js/units/ssd.js', './vendor/gsap.min.js', './vendor/rapier.mjs', './vendor/three/BufferGeometryUtils.js', './vendor/three/OrbitControls.js', './vendor/three/RoomEnvironment.js', './vendor/three/RoundedBoxGeometry.js', './vendor/three/three.core.min.js', './vendor/three/three.module.min.js', './vendor/three-story.js', './vendor/tone.js', './index.html', './story.html', './manifest.webmanifest'];
const PREFIX = 'how-computer-works', CACHE = `${PREFIX}-${VERSION}`;
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
// 只清除本網站的舊快取；同一個 github.io 網域可能還有其他專案
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith(PREFIX) && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET' || new URL(q.url).origin !== location.origin) return;
  const hit = () => caches.open(CACHE).then(c => c.match(q, { ignoreSearch: true }));
  if (q.mode === 'navigate') return e.respondWith(fetch(q).catch(async () => await hit() || (await caches.open(CACHE)).match('./index.html')));
  e.respondWith(hit().then(r => r || fetch(q)));
});
