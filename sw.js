/* Daftr service worker (18.0.14).
 * Opens at once from the phone's copy and refreshes it quietly; the version check in the app applies updates
 * (it reloads with ?u=, which always goes to the network). Files that carry ?v= are kept per version.
 * Never touches the server's data: only this site's own pages, scripts, styles, fonts and pictures. */
const V = '29.14.1';
const CACHE = 'daftr-' + V, FILES = 'daftr-files', OCR = 'daftr-ocr-1';   // the reader for photos (7 MB) is kept across versions
const SHELL = ['./app.html', './index.html', './legacy.html?v=' + V, './os/app.js?v=' + V, './os/app.css?v=' + V, './z.html', './os/z.js?v=' + V, './os/z.css?v=' + V, './fonts/figtree.woff2',
  ...['dash', 'tehsilos', 'register14', 's19', 'p19', 'x19', 'ui26', 'fix30', 'legacy30'].map(n => './' + n + '.js?v=' + V),
  './lib/jspdf.umd.min.js', './lib/jspdf.plugin.autotable.min.js', './lib/jszip.min.js', './lib/pdf.min.js', './lib/pdf.worker.min.js',   // 19.3.0: certificate papers are made without signal; 20.2.0: and shown
  './manifest.json', './img/daftr-180.png', './img/daftr-192.png', './img/daftr.svg',
  './fonts/inter-400.woff2', './fonts/inter-500.woff2', './fonts/inter-600.woff2', './fonts/inter-700.woff2', './fonts/serif-600.woff2', './fonts/serif-700.woff2',
  './fonts/d3-serif.woff2', './fonts/d3-sans.woff2', './fonts/d3-mono-400.woff2', './fonts/d3-mono-700.woff2'];   // 29.0 Daftr 3
// one key per page and version: app.html?u=123 and app.html are the same page; legacy.html?embed=1&v=X is kept per X
const keyOf = u => { u = new URL(u, location.href); const v = u.searchParams.get('v'); let p = u.pathname; if (p.endsWith('/')) p += 'index.html'; return p + (v ? '?v=' + v : ''); };
const isPage = (req, u) => req.mode === 'navigate' || /\.html$/.test(u.pathname) || u.pathname.endsWith('/');
const isAsset = u => /\.(js|css|woff2|png|svg|jpg|jpeg|webp|ico)$/.test(u.pathname) || u.pathname.endsWith('manifest.json');
const fresh = (u, ms) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); return fetch(new Request(u, { cache: 'no-store', credentials: 'same-origin', signal: c.signal })).finally(() => clearTimeout(t)); };

self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(s =>
  fetch(new Request(s, { cache: 'reload' })).then(r => r.ok ? c.put(keyOf(s), r) : null).catch(() => null)))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== OCR).map(k => caches.delete(k)))).then(() => self.clients.claim())); });

self.addEventListener('fetch', e => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('version.json')) return;
  // 20.2.0 a file made in Daftr, saved by an ordinary link: answered from this phone only, as a download
  if (u.origin === location.origin && u.href.indexOf(new URL('./file/', self.registration.scope).href) === 0) { e.respondWith(caches.open(FILES).then(c => c.match(u.href)).then(r => r || new Response('This file is closed. Open it again in Daftr.', { status: 404, headers: { 'Content-Type': 'text/plain' } }))); return; }
  if (u.pathname.indexOf('/ocr/') >= 0) { e.respondWith(caches.open(OCR).then(async c => { const hit = await c.match(u.pathname); if (hit) return hit; const r = await fetch(req); if (r.ok) c.put(u.pathname, r.clone()); return r; })); return; }
  if (isPage(req, u)) {
    const key = keyOf(u.href), update = u.searchParams.has('u');
    e.respondWith(caches.open(CACHE).then(async c => {
      const hit = await c.match(key);
      const net = () => fresh(u.pathname + u.search, update ? 10000 : 15000).then(r => { if (r.ok) c.put(key, r.clone()); return r; });
      if (hit && !update) { e.waitUntil(net().catch(() => {})); return hit; }   // open at once; the newer copy is for next time
      try { const r = await net(); if (r.ok || !hit) return r; } catch (x) {}
      return hit || (await c.match(keyOf('./index.html'))) || (await c.match(keyOf('./app.html'))) || Response.error();
    }));
    return;
  }
  if (isAsset(u)) {
    const key = keyOf(u.href);
    e.respondWith(caches.open(CACHE).then(async c => {
      const hit = await c.match(key); if (hit) return hit;
      const r = await fetch(req); if (r.ok && r.type === 'basic') c.put(key, r.clone()); return r;
    }));
  }
});

/* 18.1.3 phone notifications: a count only ("2 new jobs"); a tap opens Daftr at My work */
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) {}
  const n = Number(d.count) || 0, chk = /^Live check/.test(d.body || '');   // 18.2.1: a live check opens the check, and leaves the badge alone
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.title || 'Daftr', { body: d.body || 'New work in Daftr.', icon: './img/daftr-192.png', badge: './img/daftr-192.png', tag: chk ? 'daftr-check' : 'daftr-work', renotify: true, requireInteraction: chk, data: { go: chk ? 'os-live' : 'os-work' } }),
    (async () => { if (chk) return; try { if (self.navigator && 'setAppBadge' in self.navigator) n > 0 ? await self.navigator.setAppBadge(n) : await self.navigator.clearAppBadge(); } catch (x) {} })()
  ]));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => {
    const w = L.find(c => /app\.html|\/$/.test(new URL(c.url).pathname + '') || c.url.indexOf(self.registration.scope) === 0);
    const to = (e.notification.data && e.notification.data.go) || 'os-work';
    if (w) { w.postMessage({ daftr: 'go', to }); return w.focus(); }
    return self.clients.openWindow('./app.html#' + (to === 'os-live' ? 'check' : 'work'));
  }));
});
