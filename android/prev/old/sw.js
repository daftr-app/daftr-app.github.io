/* Daftr app 26.0.2: the JanSugam helper.
 * JanSugam answers a page request that carries "X-Requested-With: <an app's name>" with only a "get our app" picture, and
 * Android's WebView adds that header to every page it opens. The Daftr app serves this small service worker as if from
 * JanSugam (https://jansugam.jk.gov.in/daftr-sw.js) and registers it there only. It sends each JanSugam request (pages,
 * styles, scripts, pictures) again with the value a browser's own page scripts send, so JanSugam answers as it does in
 * Chrome. A form's security token is also put where JanSugam looks for it on such requests. It reads and keeps nothing.
 * The Daftr site can replace this file at any time; a copy that only removes itself is the way to switch it off. */
'use strict';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

var TOKEN = 'OWASP_CSRFTOKEN';
function tokenOf(url, type, text) {
  try { var q = new URL(url).searchParams.get(TOKEN); if (q) return q; } catch (e) {}
  if (!text) return '';
  if (/application\/x-www-form-urlencoded/i.test(type)) { try { return new URLSearchParams(text).get(TOKEN) || ''; } catch (e) { return ''; } }
  var m = /name="OWASP_CSRFTOKEN"\r?\n\r?\n([^\r\n]*)/.exec(text);
  return m ? m[1] : '';
}

self.addEventListener('fetch', function (e) {
  var r = e.request;
  try { if (new URL(r.url).origin !== self.location.origin) return; } catch (x) { return; }
  if (r.headers.has('X-Requested-With')) return;   // the page's own scripts set it already: leave as it is
  var nav = r.mode === 'navigate';
  e.respondWith((async function () {
    try {
      var h = new Headers(r.headers), init = { method: r.method, headers: h, credentials: 'include', redirect: nav ? 'manual' : 'follow', referrer: r.referrer || 'about:client' };
      h.set('X-Requested-With', 'XMLHttpRequest');
      var tok = '';
      if (r.method !== 'GET' && r.method !== 'HEAD') {
        var body = await r.clone().arrayBuffer(), type = r.headers.get('Content-Type') || '';
        init.body = body;
        if (body.byteLength < 4000000) tok = tokenOf(r.url, type, new TextDecoder('utf-8').decode(body));
      } else if (nav) tok = tokenOf(r.url, '', '');
      if (tok && !h.has(TOKEN)) h.set(TOKEN, tok);
      return await fetch(r.url, init);
    } catch (x) {
      return fetch(r);
    }
  })());
});
