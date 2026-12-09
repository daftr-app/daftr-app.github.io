const CACHE = 'farmerid-v70';
const SHELL = ['./', './index.html', './app.html', './legacy.html', './legacy30.js', './os/app.js?v=18.0.11', './os/app.css?v=18.0.11', './dash.js', './tehsilos.js', './register14.js', './s19.js', './p19.js', './x19.js', './c25.js', './m28.js', './ui26.js', './fix30.js', './logo.svg', './manifest.json', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './fonts/inter-400.woff2', './fonts/inter-500.woff2', './fonts/inter-600.woff2', './fonts/inter-700.woff2', './fonts/geist-400.woff2', './fonts/geist-500.woff2', './fonts/geist-600.woff2', './fonts/geist-mono-500.woff2', './fonts/nunito-400.woff2', './fonts/nunito-700.woff2', './fonts/nunito-800.woff2', './fonts/nunito-900.woff2', './fonts/ah-400.woff2', './fonts/ah-700.woff2', './fonts/ah-800.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // pages and the app's own scripts: the newest from the network when there is signal (so an update shows at once),
  // the phone's copy if the network is slow (over 3 s) or absent
  const page = e.request.mode === 'navigate' || /\/$|\.html$|(dash|tehsilos|legacy30)\.js$|\/os\/app\.(js|css)$/.test(u.pathname);
  if (page) {
    const key = u.pathname.endsWith('/') ? u.pathname + 'index.html' : u.pathname;
    e.respondWith(caches.open(CACHE).then(async c => {
      const hit = await c.match(key);
      const net = fetch(new Request(u.pathname + u.search, { cache: 'no-store', credentials: 'same-origin' })).then(async r => { if (r.ok) await c.put(key, r.clone()); return r; });
      if (!hit) return net.catch(() => c.match(/app\.html$/.test(key) ? './app.html' : './index.html'));
      const slow = new Promise(res => setTimeout(() => res(null), 3000));
      const r = await Promise.race([net.catch(() => null), slow]);
      if (r && r.ok) return r;
      e.waitUntil(net.catch(() => {}));
      return hit;
    }));
    return;
  }
  // Libraries in /lib/ and icons: from the phone's cache once fetched, so Excel and PDF work offline too.
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => {
    if (res.ok && u.pathname.indexOf('/lib/') >= 0) { const c = res.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); }
    return res;
  })));
});
