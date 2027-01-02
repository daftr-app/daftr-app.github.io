/* Daftr app (Android), 26.0.0: Daftr's part inside the office portals (JanSugam, Revenue Plus, Auto Appeals, RCCMS).
 * The Daftr app puts this script into every page of those four portals, and only there. It:
 *  1. passes the Daftr reader's calls to the app (as the Chrome reader's bridge does),
 *  2. fills a login kept on this phone (never the captcha), and offers to keep a login the person types,
 *  3. puts the OTP from the SMS in, when the person allows it on the phone's own screen,
 *  4. Fill from Daftr: the Daftr remark and the Daftr PDF on a JanSugam action form; the khewat, khata and khasra numbers
 *     on a Revenue Plus Fard form. It ticks only an Action or an official that is the only one on the form,
 *  5. in the Tehsildar's app only, answers the portal's DSC signer calls (127.0.0.1:8020) through HypSign inside Daftr.
 * It never presses Submit, Forward or Issue: the person does. */
(function () {
  'use strict';
  if (window.__daftrPortal) return; window.__daftrPortal = 1;
  var N = window.DaftrPortal; if (!N || !N.postMessage) return;
  var TOP = window === window.top, seq = 0, wait = {};
  var GREEN = '#15803D', AMBER = '#B45309', SAFF = '#E9B872';
  function call(c, a) { return new Promise(function (res) { var i = 'q' + Date.now().toString(36) + (++seq); wait[i] = res; try { N.postMessage(JSON.stringify({ i: i, c: c, a: a || {} })); } catch (e) { delete wait[i]; res({}); } }); }
  N.onmessage = function (e) { var m; try { m = JSON.parse(e.data); } catch (x) { return; } if (m.i) { var f = wait[m.i]; delete wait[m.i]; if (f) f(m.r || {}); return; } if (m.ev && TOP) onEvent(m.ev, m.d || {}); };
  window.__daftrCall = call;

  /* ---------- 0. 26.0.4: boxes JanSugam writes into a blank frame ----------
   * JanSugam builds some boxes (the application history, the papers to sign) by writing a page into a blank frame. The
   * JanSugam helper does not serve such a frame, so Android names the app on the frame's calls and JanSugam answers them
   * with its "get our app" picture ("HTML reply from the server"). The app fetches the frame's plain files itself
   * (1.0.3); here the frame's calls (DWR, jQuery, fetch) say XMLHttpRequest, as a browser's do. A synchronous call says it
   * too, wherever it is made. A frame the helper serves is left alone. */
  var HOST = location.hostname;
  /* 27.1.10 RCCMS refuses its old login address when opened straight (his photo 20 Dec: "Requested page is not accessible"
   * at /FileNotFound1.htm). 27.1.12: go straight to the Dept. login page https://rccms.jk.gov.in/login.aspx, once in 20 seconds (no loop). */
  if (TOP && HOST === 'rccms.jk.gov.in' && /^\/FileNotFound1?\.htm/i.test(location.pathname)) {
    var rk = 'daftrRcHome', rt = 0; try { rt = Number(sessionStorage.getItem(rk)) || 0; } catch (e) {}
    if (Date.now() - rt > 20000) { try { sessionStorage.setItem(rk, String(Date.now())); } catch (e) {} location.replace('https://rccms.jk.gov.in/login.aspx'); return; }
  }
  /* 27.1.11 a readable captcha (his photos 20 Dec, RCCMS login): in Computer view the picture is tiny and the portal's
   * refresh icon sits over it. Daftr shows a big copy of the SAME picture (drawn from the image already on the page, never
   * fetched again, so the captcha does not change) in a box at the top of the screen. Tap the copy = the captcha box gets
   * the cursor; "New captcha" presses the portal's own refresh. The person still types it. */
  if (TOP) (function () {
    var VV = window.visualViewport, host = null, R = null, cv = null, cur = null, refr = null, shut = '', src = '';
    var capIn = function () { return [].filter.call(document.querySelectorAll('input'), function (el) {
      if (/^(hidden|password|submit|button|image|checkbox|radio)$/i.test(el.type || '')) return false;
      var k = [el.name, el.id, el.placeholder, el.getAttribute('aria-label'), el.className].join(' ');
      return /captcha|capcha|verification\s*code|security\s*code/i.test(k) && el.offsetWidth > 0 && el.offsetHeight > 0; })[0]; };
    var mid = function (r) { return [(r.left + r.right) / 2, (r.top + r.bottom) / 2]; };
    var capImg = function (inp) {
      var ir = inp.getBoundingClientRect(), m = mid(ir), best = null, bd = 1e9;
      [].forEach.call(document.querySelectorAll('img'), function (im) {
        var r = im.getBoundingClientRect(); if (r.width < 40 || r.height < 14 || r.width > 520 || r.height > 180 || !im.complete || !im.naturalWidth) return;
        var key = ((im.id || '') + ' ' + (im.getAttribute('name') || '') + ' ' + (im.getAttribute('src') || '') + ' ' + (im.alt || '') + ' ' + (im.className || '')).toLowerCase();
        var named = /captcha|capcha|imagehandler|capimg|randomimage|verif/.test(key), q = mid(r), d = Math.hypot(q[0] - m[0], q[1] - m[1]);
        if (!named && d > 420) return; if (named) d -= 1000; if (d < bd) { bd = d; best = im; } });
      return best; };
    var capRef = function (im) {   // the portal's own refresh: a small clickable thing on or right next to the picture
      var r = im.getBoundingClientRect(), best = null, bd = 1e9;
      [].forEach.call(document.querySelectorAll('input[type=image],input[type=button],button,a,i,span,img,svg'), function (el) {
        if (el === im || el.contains(im)) return; var q = el.getBoundingClientRect(); if (!q.width || q.width > 70 || q.height > 70) return;
        var k = ((el.id || '') + ' ' + (el.getAttribute('name') || '') + ' ' + (el.getAttribute('title') || '') + ' ' + (el.className && el.className.baseVal != null ? el.className.baseVal : el.className || '') + ' ' + (el.getAttribute('src') || '') + ' ' + (el.getAttribute('onclick') || '') + ' ' + (el.getAttribute('href') || '')).toLowerCase();
        var clickable = /^(INPUT|BUTTON|A)$/.test(el.tagName) || el.getAttribute('onclick') || /refresh|reload|redo|sync|imagebutton/.test(k); if (!clickable) return;
        var dx = Math.max(r.left - q.right, q.left - r.right, 0), dy = Math.max(r.top - q.bottom, q.top - r.bottom, 0), d = dx + dy; if (d > 60) return;
        if (/refresh|reload|redo|sync|imagebutton|captcha/.test(k)) d -= 100; if (d < bd) { bd = d; best = el; } });
      while (best && !/^(INPUT|BUTTON|A)$/.test(best.tagName) && !best.getAttribute('onclick') && best.parentElement && best.parentElement.tagName !== 'BODY' && /^(I|SPAN|SVG|IMG|path)$/i.test(best.tagName)) {
        var pa = best.parentElement; if (/^(A|BUTTON)$/.test(pa.tagName) || pa.getAttribute('onclick')) { best = pa; break; } else break; }
      return best; };
    var make = function () {
      host = document.createElement('div'); host.id = 'daftr-cap';
      host.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483646;transform-origin:0 0;';
      R = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
      R.innerHTML = '<style>.b{box-sizing:border-box;background:#14213d;color:#fff;font:15px/1.3 Roboto,Arial,sans-serif;padding:8px 10px 10px;border-radius:0 0 12px 12px;box-shadow:0 4px 14px rgba(0,0,0,.35)}'
        + '.t{display:flex;align-items:center;gap:8px;margin-bottom:6px}.t span{flex:1}.x{background:none;border:0;color:#fff;font-size:22px;padding:0 6px}'
        + 'canvas{display:block;background:#fff;border-radius:6px;max-width:100%;image-rendering:auto}'
        + '.p{display:flex;align-items:center;gap:10px}.n{flex:0 0 auto;max-width:78px;background:#e9c46a;color:#14213d;border:0;border-radius:8px;font:600 15px Roboto,Arial,sans-serif;padding:9px 10px}.d{display:flex;gap:4px;margin-top:8px}.d button{flex:1;min-width:0;height:44px;padding:0;border:0;border-radius:6px;background:#2b3a5e;color:#fff;font:600 19px Roboto,Arial,sans-serif}.d button:active{background:#e9c46a;color:#14213d}</style>'
        + '<div class="b"><div class="t"><span id="s"></span><button class="x" id="x" aria-label="Close">×</button></div>'
        + '<div class="p"><canvas id="c"></canvas><button class="n" id="n">New captcha</button></div><div class="d" id="d">' + '1234567890'.split('').map(function (x) { return '<button type="button" data-n="' + x + '">' + x + '</button>'; }).join('') + '</div></div>';
      cv = R.getElementById('c');
      R.getElementById('x').addEventListener('click', function () { shut = location.href; host.style.display = 'none'; });
      R.getElementById('n').addEventListener('click', function () { if (refr && document.contains(refr)) refr.click(); });
      /* a digit of Daftr's own row goes in at the cursor; the phone's keyboard stays open for the letters */
      var dr = R.getElementById('d'); ['pointerdown', 'mousedown'].forEach(function (k) { dr.addEventListener(k, function (e) { e.preventDefault(); }); });
      dr.addEventListener('click', function (e) { var b = e.target.closest('[data-n]'), i = capIn(); if (!b || !i) return; var v = i.value, a = v.length, z = a; try { if (i.selectionStart != null && document.activeElement === i) { a = i.selectionStart; z = i.selectionEnd; } } catch (x) {}
        var w = v.slice(0, a) + b.dataset.n + v.slice(z); if (i.maxLength > 0 && w.length > i.maxLength) return; if (document.activeElement !== i) try { i.focus({ preventScroll: true }); } catch (x) {}
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, w); try { i.setSelectionRange(a + 1, a + 1); } catch (x) {} i.dispatchEvent(new Event('input', { bubbles: true })); });
      cv.addEventListener('click', function () { var i = capIn(); if (i) { try { i.focus(); } catch (e) {} } });
      (document.body || document.documentElement).appendChild(host); };
    var place = function () { if (!host || host.style.display === 'none') return;
      var sc = VV ? VV.scale || 1 : 1, w = VV ? VV.width * sc : window.innerWidth;
      host.style.width = Math.round(Math.min(w, 520)) + 'px'; host.style.transform = sc !== 1 ? 'scale(' + (1 / sc) + ')' : '';
      host.style.left = Math.round((VV ? VV.offsetLeft : 0) + (VV ? (VV.width - Math.min(w, 520) / sc) / 2 : 0)) + 'px';
      host.style.top = Math.round(VV ? VV.offsetTop : 0) + 'px'; };
    var draw = function () {
      try { var c = cv.getContext('2d'); cv.width = cur.naturalWidth; cv.height = cur.naturalHeight; c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height); c.drawImage(cur, 0, 0); } catch (e) {}
      var sc = VV ? VV.scale || 1 : 1, w = Math.min((VV ? VV.width * sc : window.innerWidth), 520) - 20;
      cv.style.width = Math.round(Math.min(w - 88, cur.naturalWidth * 4, 90 * cur.naturalWidth / Math.max(1, cur.naturalHeight))) + 'px'; cv.style.height = 'auto'; };
    /* Pushpak, 2 Jan 2027: first "it shows just alphabets and no numbers" (8:53 AM), then "where there are mixed captcha, you are displaying only number" (11:13 AM: a captcha of Auto
     * Appeals, 2U26c0). Daftr never guesses what a captcha holds: the phone's full keyboard always, and a row of 0 to 9 in Daftr's own box. The box also says what is typed: the portal's own can be very narrow. */
    var said = function (i) { if (R) R.getElementById('s').textContent = i && i.value ? 'You typed: ' + i.value : 'Captcha, big. Type it here.'; };
    var keys = function (i) { if (i.getAttribute('inputmode') !== 'text') i.setAttribute('inputmode', 'text'); said(i); if (i.__daftrK) return; i.__daftrK = 1; [['autocapitalize', 'none'], ['autocorrect', 'off'], ['autocomplete', 'off'], ['spellcheck', 'false']].forEach(function (x) { i.setAttribute(x[0], x[1]); }); i.addEventListener('input', function () { said(i); }); };
    var tick = function () {
      var inp = capIn(), im = inp && capImg(inp); if (inp) keys(inp);
      if (!im || shut === location.href) { if (host) host.style.display = 'none'; return; }
      if (!host) { make(); keys(inp); } host.style.display = 'block';
      var s = im.currentSrc || im.src;
      if (im !== cur || s !== src) { cur = im; src = s; refr = capRef(im); if (!im.__daftrCapL) { im.__daftrCapL = 1; im.addEventListener('load', function () { if (cur === im) draw(); }); } draw(); }
      R.getElementById('n').style.display = refr ? '' : 'none'; place(); };
    window.__daftrCapTick = tick;
    var go = function () { tick(); setTimeout(tick, 800); setTimeout(tick, 2500); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
    window.addEventListener('load', go); setInterval(tick, 1500);
    document.addEventListener('click', function () { setTimeout(tick, 900); }, true);
    if (VV) { VV.addEventListener('resize', function () { requestAnimationFrame(place); }); VV.addEventListener('scroll', function () { requestAnimationFrame(place); }); }
  })();
  function arm(W) { xrw(W); dsc(W); }
  function xrw(W) {
    try {
      if (!W || W.__daftrXrw || HOST !== 'jansugam.jk.gov.in') return; W.__daftrXrw = 1;
      var helped = function () { try { return !!(W.navigator.serviceWorker && W.navigator.serviceWorker.controller); } catch (e) { return false; } };
      var mine = function (u) { try { return new URL(String(u), W.location.href).hostname === HOST; } catch (e) { return false; } };
      var P = W.XMLHttpRequest.prototype, O = P.open, S = P.send, H = P.setRequestHeader;
      P.open = function (m, u, a) { this.__dx = mine(u) && (a === false || !helped()) ? 1 : 0; return O.apply(this, arguments); };
      P.setRequestHeader = function (k) { if (/^x-requested-with$/i.test(String(k))) this.__dx = 0; return H.apply(this, arguments); };
      P.send = function () { if (this.__dx) { this.__dx = 0; try { H.call(this, 'X-Requested-With', 'XMLHttpRequest'); } catch (e) {} } return S.apply(this, arguments); };
      var F = W.fetch;
      if (F) W.fetch = function (input, init) {
        try { var u = typeof input === 'string' || input instanceof W.URL ? String(input) : input && input.url;
          if (!helped() && mine(u)) { var h = new W.Headers((init && init.headers) || (input && typeof input === 'object' && input.headers) || {});
            if (!h.has('X-Requested-With')) { h.set('X-Requested-With', 'XMLHttpRequest'); init = Object.assign({}, init || {}, { headers: h }); } } } catch (e) {}
        return F.call(this, input, init); };
    } catch (e) {}
  }
  /* the page's own frames (and theirs), as JanSugam adds and fills them */
  function frames(D, depth) {
    if (!D || depth > 3) return; var L; try { L = D.getElementsByTagName('iframe'); } catch (e) { return; }
    for (var i = 0; i < L.length; i++) { var f = L[i], W = null;
      try { W = f.contentWindow; if (!W || !W.document) continue; } catch (e) { continue; }   // another site's frame
      arm(W);
      if (!f.__daftrL) { f.__daftrL = 1; f.addEventListener('load', function (e) { try { arm(e.target.contentWindow); frames(e.target.contentDocument, 1); } catch (x) {} }); }
      try { frames(W.document, depth + 1); } catch (e) {}
    }
  }

  /* 26.0.2: JanSugam answers an app with only a "get our app" picture, because Android names the app on every page.
   * The app serves a small helper (daftr-sw.js, from android/inject/sw.js) that sends JanSugam's pages the way a browser
   * does. Register it here, and if this page is that picture, open it once more through the helper. */
  if (TOP && window.__daftrSw && location.hostname === 'jansugam.jk.gov.in' && navigator.serviceWorker) (function () {
    var k = 'daftrSwAgain', had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('/daftr-sw.js', { scope: '/' }).then(function () { return navigator.serviceWorker.ready; }).then(function () {
      console.info('Daftr JanSugam helper ready; this page ' + (had ? 'came through it' : 'came before it'));
      try {
        if (had) { sessionStorage.removeItem(k); return; }
        var last = +sessionStorage.getItem(k) || 0;
        if (Date.now() - last > 60000) { sessionStorage.setItem(k, String(Date.now())); location.reload(); }
      } catch (e) {}
    }).catch(function (e) { console.warn('Daftr JanSugam helper failed: ' + (e && e.message)); });
  })();

  /* 26.0.1: Computer view lays the page out as on a computer (as Chrome's "Desktop site" does), not only the name.
   * JanSugam hides LOGIN in its menu on a phone-width page. */
  if (TOP && /Windows NT/.test(navigator.userAgent)) (function () {
    var wide = function () { if (!document.head) return; var m = document.querySelector('meta[name=viewport]'); if (!m) { m = document.createElement('meta'); m.name = 'viewport'; document.head.appendChild(m); } if (m.content !== 'width=1280') m.content = 'width=1280'; };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wide); else wide();
  })();

  /* ---------- 1. the reader's bridge ---------- */
  window.addEventListener('message', function (e) {
    if (e.source !== window || !e.data) return; var d = e.data;
    if (d.t === 'daftr-run' && TOP) { call('run', { kind: d.kind === 'old' ? 'old' : 'daily' }); return; }
    if (d.t !== 'pend20x') return;
    call('send', { body: d.body }).then(function (r) { window.postMessage(Object.assign({ t: 'pend20x-r', id: d.id }, r && (r.r || r.err) ? r : { err: 'The Daftr app did not answer.' }), location.origin); });
  });

  /* ---------- small helpers ---------- */
  var txt = function (n) { return n ? String(n.textContent || '').replace(/\s+/g, ' ').trim() : ''; };
  var vis = function (el) { if (!el || el.disabled || el.type === 'hidden') return false; var r = el.getClientRects(); if (!r.length) return false; var s = getComputedStyle(el); return s.visibility !== 'hidden' && s.display !== 'none'; };
  function setVal(el, v) { var p = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype, d = Object.getOwnPropertyDescriptor(p, 'value'); if (d && d.set) d.set.call(el, v); else el.value = v; ['input', 'change', 'keyup', 'blur'].forEach(function (t) { el.dispatchEvent(new Event(t, { bubbles: true })); }); }
  function mark(el, c) { if (!el) return; el.style.outline = '3px solid ' + c; el.style.outlineOffset = '2px'; }
  var norm = function (s) { return String(s || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase(); };
  var digits = function (s) { var x = String(s == null ? '' : s).replace(/[^0-9.]/g, ''); return x ? Math.round(Number(x)) : null; };
  var inr = function (n) { return 'Rs ' + Number(n).toLocaleString('en-IN'); };
  var lab = function (el) { var l = el.id && document.querySelector('label[for="' + el.id + '"]'); return txt(l || el.closest('label') || el.parentNode).replace(/\*/g, '').trim(); };
  var attrs = function (el) { return [el.name, el.id, el.placeholder, el.getAttribute('aria-label'), lab(el)].join(' '); };
  var isCap = function (el) { return /captcha|capcha|security\s*code|verification\s*code|enter (the )?(text|code)/i.test(attrs(el)); };
  var isOtp = function (el) { return /\botp\b|one.?time|^otp|otp$/i.test(attrs(el)) || /otp/i.test(el.name || '') || /otp/i.test(el.id || ''); };

  /* ---------- 2. logins kept on this phone ---------- */
  var RAW = new WeakMap(), filled = false;
  document.addEventListener('input', function (e) { var t = e.target; if (e.isTrusted && t && t.type === 'password') RAW.set(t, t.value); }, true);
  function loginForm() {
    var pw = [].slice.call(document.querySelectorAll('input[type=password]')).filter(vis)[0]; if (!pw) return null;
    var scope = pw.form || document, ins = [].slice.call(scope.querySelectorAll('input')).filter(vis), i = ins.indexOf(pw), user = null;
    for (var j = i - 1; j >= 0; j--) { var t = (ins[j].type || 'text').toLowerCase(); if (/^(text|email|tel|number)$/.test(t) && !isCap(ins[j]) && !isOtp(ins[j])) { user = ins[j]; break; } }
    return { pw: pw, user: user, cap: ins.filter(isCap)[0] || null };
  }
  function autofill() {
    if (filled) return; var f = loginForm(); if (!f || !f.user) return; filled = true;
    call('login-get').then(function (L) { if (!L || !L.u || !L.p) return; var g = loginForm(); if (!g || !g.user || g.user.value || g.pw.value) return;
      setVal(g.user, L.u); setVal(g.pw, L.p); RAW.set(g.pw, L.p); mark(g.user, GREEN); mark(g.pw, GREEN);
      if (g.cap) { mark(g.cap, SAFF); if (window.__daftrCapTick) window.__daftrCapTick(); try { g.cap.scrollIntoView({ block: 'center' }); g.cap.focus(); } catch (e) {} } });
  }
  function grab() { var f = loginForm(); if (!f || !f.user) return; var u = String(f.user.value || '').trim(), p = RAW.get(f.pw) || f.pw.value; if (u && p) call('login-seen', { u: u, p: p }); }
  document.addEventListener('click', function (e) { var t = e.target && e.target.closest && e.target.closest('button,input[type=submit],input[type=button],input[type=image],a'); if (!t || !loginForm()) return;
    var s = String(t.value || txt(t) || t.id || t.name || '').toLowerCase(); if (t.type === 'submit' || /log\s*in|sign\s*in|login|submit|proceed/.test(s)) grab(); }, true);
  document.addEventListener('submit', function () { if (loginForm()) grab(); }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && loginForm()) grab(); }, true);

  /* ---------- 3. the OTP ---------- */
  var otpAsked = null;
  var findOtp = function () { return [].slice.call(document.querySelectorAll('input')).filter(function (x) { return vis(x) && !x.value && !isCap(x) && isOtp(x); })[0] || null; };

  /* ---------- 4. Fill from Daftr ---------- */
  function labels() { var M = []; [].slice.call(document.querySelectorAll('label[for]')).forEach(function (l) { var el = document.getElementById(l.getAttribute('for')); if (!el || el === l || el.tagName === 'LABEL') return; var t = txt(l).replace(/\*/g, '').trim(); if (t) M.push({ t: t, el: el }); }); return M; }
  function byLabel(M, re, kind) { for (var i = 0; i < M.length; i++) { var e = M[i].el; if (!re.test(M[i].t)) continue; if (kind === 'area' && e.tagName !== 'TEXTAREA') continue; if (kind === 'file' && e.type !== 'file') continue; if (kind === 'input' && (e.tagName !== 'INPUT' || e.type === 'file' || e.type === 'radio' || e.type === 'checkbox')) continue; return M[i]; } return null; }
  function blob64(b64, type) { var bin = atob(b64), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Blob([u], { type: type || 'application/pdf' }); }
  function attach(input, name, b64, type) { try { var dt = new DataTransfer(); dt.items.add(new File([blob64(b64, type)], name, { type: type || 'application/pdf' })); input.files = dt.files; input.dispatchEvent(new Event('change', { bubbles: true })); return !!(input.files && input.files.length === 1 && input.files[0].name === name); } catch (e) { return false; } }
  function fit(t) { t = String(t || '').trim(); if (t.length + t.split('\n').length < 1600) return [t, false]; var u = t.replace(/\s*\n+\s*/g, ' '); if (u.length < 1599) return [u, false]; var c = u.slice(0, 1590), k = c.lastIndexOf('. '); return [k > 800 ? c.slice(0, k + 1) : c, true]; }
  var PARTS = { ph: [/^Patwari Report$/i, /Patwari.*Report/i], gq: [/Girdawar.*Report/i, /^Remarks?$/i], nt: [/Naib Tehsildar Report/i, /^Remarks?$/i], da: [/^Remarks?$/i], teh: [/^Remarks?$/i] };
  var WHAT = { ph: 'Patwari report', gq: 'Girdawar report', nt: 'Naib Tehsildar report', da: 'BCG note', teh: 'Remark' };
  function radioName(r) { return lab(r) || r.value; }
  function fillJS(P) {
    var did = [], checks = [], you = [], app = (document.querySelector('[name=applRefNo]') || {}).value || '';
    var A = norm(app), B = norm(P.app_no);
    if (B && A && A !== B && !(A.length > 5 && B.length > 5 && (A.slice(-B.length) === B || B.slice(-A.length) === A))) return { ok: false, why: 'This form is for ' + app + '. Daftr\'s paper is for ' + P.app_no + '. Open the right application.' };
    var M = labels(), T = [];
    (PARTS[P.part] || PARTS.da).forEach(function (re) { var m = byLabel(M, re, 'area'); if (m && T.indexOf(m) < 0) T.push(m); });
    if (!T.length) { var ta = document.querySelector('textarea[data-type=remarks]') || [].slice.call(document.querySelectorAll('textarea')).filter(vis)[0]; if (ta) T.push({ t: 'Remarks', el: ta }); }
    var f = fit(P.remark), first = null;
    if (!P.remark) checks.push('Daftr has no remark for this paper yet.');
    else T.forEach(function (m) { var had = String(m.el.value || '').trim(); setVal(m.el, f[0]); mark(m.el, GREEN); first = first || m.el; did.push(m.t + ': the Daftr remark put in' + (f[1] ? ' (shortened to fit JanSugam; the full text is in the PDF)' : '') + (had && had !== f[0] ? '. What was typed there before was replaced' : '')); });
    if (P.remark && !T.length) checks.push('No remark box found on this form. Copy the remark from Daftr.');
    if (P.pdf && P.pdf.b64) {
      var fm = byLabel(M, /Upload Report \(PDF/i, 'file') || byLabel(M, /Report.*PDF|PDF.*Report/i, 'file') || byLabel(M, /PDF/i, 'file');
      if (!fm) checks.push('No place for a PDF on this form. Attach it from Download/Daftr if it is needed.');
      else { var kb = Math.round(P.pdf.b64.length * 3 / 4 / 1024), mx = parseFloat(((fm.el.parentNode && fm.el.parentNode.querySelector('[name=doc_maxImageSize]')) || {}).value || '0');
        if (mx && kb > mx) checks.push('The Daftr PDF is ' + kb + ' KB; JanSugam takes up to ' + mx + ' KB. Not attached.');
        else if (attach(fm.el, P.pdf.name, P.pdf.b64)) { mark(fm.el, GREEN); did.push(fm.t + ': ' + P.pdf.name + ' attached (' + kb + ' KB)'); var nm = document.getElementById(fm.el.id + '_additionalDoc'); if (nm && vis(nm) && !nm.value) setVal(nm, WHAT[P.part] || 'Report'); }
        else checks.push('The PDF could not be attached. Attach it yourself from Download/Daftr.'); } }
    /* 27.0.0 (board 17) the other boxes of the Patwari's form: Additional Details, the spot photo, the documents as one PDF */
    if (P.details) { var dm = byLabel(M, /Additional Details/i, 'area'); if (dm) { if (!String(dm.el.value || '').trim()) { setVal(dm.el, String(P.details).replace(/[^\x20-\x7E\n]/g, ' ').slice(0, 1990)); mark(dm.el, GREEN); did.push(dm.t + ': put in'); } else checks.push(dm.t + ': already written, left as it is.'); } }
    [[P.photo, /Additional Document \(Image/i, 'image/jpeg', 'Spot photo'], [P.docs, /Additional Document \(PDF/i, 'application/pdf', 'Documents']].forEach(function (x) { var f2 = x[0]; if (!f2 || !f2.b64) return; var fm2 = byLabel(M, x[1], 'file'); if (!fm2) { checks.push('No place for the ' + x[3].toLowerCase() + ' on this form.'); return; }
      var kb2 = Math.round(f2.b64.length * 3 / 4 / 1024), mx2 = parseFloat(((fm2.el.parentNode && fm2.el.parentNode.querySelector('[name=doc_maxImageSize],[name=maxImageSize]')) || {}).value || '0');
      if (mx2 && kb2 > mx2) { checks.push(x[3] + ' is ' + kb2 + ' KB; JanSugam takes up to ' + mx2 + ' KB. Not attached.'); return; }
      if (attach(fm2.el, f2.name, f2.b64, x[2])) { mark(fm2.el, GREEN); did.push(fm2.t + ': ' + f2.name + ' attached (' + kb2 + ' KB)'); var nm2 = document.getElementById(fm2.el.id + '_additionalDoc'); if (nm2 && vis(nm2) && !nm2.value) setVal(nm2, x[3]); }
      else checks.push(x[3] + ': could not be attached. Attach it yourself from Download/Daftr.'); });
    var acts = [].slice.call(document.querySelectorAll('input[type=radio][data-type=action]')).filter(vis);
    if (acts.length === 1) { if (!acts[0].checked) acts[0].click(); did.push('Action: ' + radioName(acts[0]) + ' (the only one on this form)'); }
    else if (acts.length > 1 && !acts.some(function (a) { return a.checked; })) { you.push('Action: ' + acts.map(radioName).join(' or ')); acts.forEach(function (a) { mark(a.closest('label') || a, AMBER); }); }
    var users = {}; [].slice.call(document.querySelectorAll('input[data-type=user]')).filter(vis).forEach(function (u) { (users[u.name] = users[u.name] || []).push(u); });
    Object.keys(users).forEach(function (k) { var L = users[k]; if (L.some(function (u) { return u.checked; })) return; if (L.length === 1) { L[0].click(); did.push('Sent to: ' + radioName(L[0]) + ' (the only one)'); } else you.push('Who gets it: ' + L.map(radioName).join(' or ')); });
    var tasks = [].slice.call(document.querySelectorAll('input[data-type=task]')).filter(vis); if (tasks.length > 1 && !tasks.some(function (a) { return a.checked; })) you.push('Task: ' + tasks.map(radioName).join(' or '));
    if (P.income != null) { var im = byLabel(M, /Annual Income/i, 'input'); if (im) { var v = digits(im.el.value); if (v != null && v !== Number(P.income)) { mark(im.el, AMBER); checks.push('Annual income here is ' + inr(v) + '; the Patwari\'s report in Daftr says ' + inr(P.income) + '.'); } } }
    if (P.name) { var na = byLabel(M, /Name of (the )?Applicant|^Applicant('s)? Name|^Name$/i, 'input'); if (na && na.el.value && norm(na.el.value) !== norm(P.name)) { mark(na.el, AMBER); checks.push('Name here is "' + na.el.value.trim() + '"; in Daftr "' + P.name + '".'); } }
    var sb = document.getElementById('SubmitButton'); mark(sb, SAFF);
    try { (first || sb || document.body).scrollIntoView({ block: 'center' }); } catch (e) {}
    return { ok: did.length > 0, did: did, checks: checks, you: you, why: did.length ? '' : 'Nothing on this form matched. Fill it by hand.' };
  }
  function fillRP() {
    var g = function (id) { return document.getElementById('ContentPlaceHolder1_' + id); }, did = [], checks = [], you = [];
    [['txtKhewat', 'txtKhewatNoPt', 'Khewat'], ['txtKhata', 'txtKhataNoPt', 'Khata'], ['txtKhasra', 'txtkhasraByPatwari', 'Khasra']].forEach(function (p) { var a = g(p[0]), b = g(p[1]); if (!a || !b) return; var av = String(a.value || '').trim(), bv = String(b.value || '').trim();
      if (bv) { if (av && norm(bv) !== norm(av)) { mark(b, AMBER); checks.push(p[2] + ': you wrote ' + bv + '; the application says ' + av + '.'); } return; }
      if (av) { setVal(b, av); mark(b, GREEN); did.push(p[2] + ' No. ' + av + ' copied from the application'); } });
    [['rblJamabandiData', 'Jamabandi data'], ['ddlInpossession', 'In possession'], ['ddlencroached', 'Encroached'], ['ddlAnyDisputeOnLand', 'Any dispute on the land'], ['ddlcosharerConsent', 'Co-sharer consent'], ['rblActionType', 'Process or Reject']].forEach(function (x) { var e = g(x[0]); if (e && (vis(e) || e.querySelector('input'))) { mark(e, AMBER); you.push(x[1]); } });
    var sb = g('btnProcessApplication'); mark(sb, SAFF); var f1 = g('txtKhewatNoPt'); try { if (f1) f1.scrollIntoView({ block: 'center' }); } catch (e) {}
    return { ok: did.length > 0, did: did, checks: checks, you: you, why: did.length ? '' : (g('txtKhewatNoPt') ? 'The numbers are already in. Nothing else is filled: the land facts are yours to choose.' : 'This is not the Fard form.') };
  }
  window.__daftrFillJS = fillJS; window.__daftrFillRP = fillRP;

  /* 30.1.1 (Pushpak, 2 Jan 2027: "We have to tap 2 pages before we can login"; mapped 21 Dec and 1 Jan): before its login page Revenue Plus has default.html ("Click here to
   * login") and Default.aspx ("Admin Login"); its ErrorPage is for one who is logged out. None of them is a login: the app is told "login", so no reading starts there, and
   * Daftr goes past them by the portal's own link and button. If the login still holds, straight to the dashboard. At most 4 steps in 2 minutes, and never after Back. */
  function rpOut() {
    if (!TOP || location.hostname !== 'revenue.jk.gov.in' || !/^\/revenueplus(\/|$)/i.test(location.pathname) || /\/pages\//i.test(location.pathname)) return null;
    var b = [].filter.call(document.querySelectorAll('#btnAdmin,input[type=submit],button'), function (e) { return (e.id === 'btnAdmin' || e.name === 'btnAdmin' || /^\s*admin login\s*$/i.test(e.value || txt(e))) && vis(e); })[0];
    return b || [].filter.call(document.querySelectorAll('a[href]'), function (a) { return /click here to login/i.test(txt(a)); })[0] || null;
  }
  function rpLead() {
    var b = rpOut(), K = 'daftrRpLead', m = null; if (!b) return; var nv = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {}; if (nv.type === 'back_forward') return;
    try { m = JSON.parse(sessionStorage.getItem(K) || 'null'); } catch (e) {} if (!m || Date.now() - m.t > 120000) m = { t: Date.now(), n: 0 }; if (m.n >= 4) return; m.n++; try { sessionStorage.setItem(K, JSON.stringify(m)); } catch (e) { return; }
    var go = function () { if (document.contains(b)) b.click(); }; if (b.tagName !== 'A') return go();
    var D = location.pathname.match(/^\/revenueplus/i)[0] + '/pages/App/Default.aspx', C = new AbortController(), t = setTimeout(function () { C.abort(); }, 8000);
    fetch(D, { credentials: 'include', signal: C.signal }).then(function (r) { return r.text().then(function (x) { clearTimeout(t); if (r.ok && !/errorpage|login\.aspx/i.test(r.url) && /Logout\.aspx/i.test(x)) location.href = D; else go(); }); }).catch(go);
  }

  /* Pushpak, 2 Jan 2027, 10:58 AM: after the captcha Revenue Plus stands on Update Profile, and its Dashboard opens under the table "Applications Count".
   * Right after a login, once, Daftr presses the portal's own Dashboard and the cross of that table. Update Profile opened on purpose stays, and so does the
   * table when it is opened from Reports. While the page is being left the app is told "login", so no reading starts on it. */
  var rpOn = function (re) { return TOP && location.hostname === 'revenue.jk.gov.in' && re.test(location.pathname); };
  function rpHome() {
    var K = 'daftrRpIn', t = 0; try { if (rpOn(/\/pages\/login\.aspx$/i)) { sessionStorage.setItem(K, String(Date.now())); return; } if (!rpOn(/\/pages\/app\//i)) return; t = Number(sessionStorage.getItem(K)) || 0; sessionStorage.removeItem(K); if (sessionStorage.getItem('daftrNext')) return; } catch (e) { return; }
    if (!rpOn(/\/updateprofileuser\.aspx$/i) || !(Date.now() - t < 15 * 60000)) return;
    var a = [].filter.call(document.querySelectorAll('a[href*="__doPostBack"]'), function (x) { return /^\s*dashboard\s*$/i.test(x.textContent || ''); })[0]; if (!a) return;
    window.__daftrRpGo = 1; setTimeout(function () { window.__daftrRpGo = 0; scan(); }, 15000); setTimeout(function () { a.click(); }, 0);
  }
  function rpCount() {
    if (!rpOn(/\/pages\/app\/default\.aspx$/i)) return; var K = 'daftrRpCnt', t = 0, n = 0, box = function () { var g = document.querySelector('[id$="_GridCountsAll"]'), m = g && g.closest('.modal,[role=dialog],.modal-dialog'); return m && vis(m) && /applications count/i.test(txt(m).slice(0, 200)) ? m : null; };
    document.addEventListener('click', function (e) { var x = e.target && e.target.closest && e.target.closest('a,input,button,select'); if (!x || !e.isTrusted) return; var m = box(); if (/^\s*applications count\s*$/i.test(x.textContent || '') || (m && m.contains(x) && !x.matches('.close,[data-dismiss],[data-bs-dismiss]'))) try { sessionStorage.setItem(K, String(Date.now())); } catch (er) {} }, true);
    try { t = Number(sessionStorage.getItem(K)) || 0; sessionStorage.removeItem(K); } catch (e) {} if (Date.now() - t < 120000) return;
    try { t = Number(sessionStorage.getItem('daftrRpX')) || 0; } catch (e) {} if (Date.now() - t < 5000) return;   // should the cross itself load the page again: not a second time
    var iv = setInterval(function () { var m = box(), b = m && (m.querySelector('.close,[data-dismiss="modal"],[data-bs-dismiss="modal"]') || [].filter.call(m.querySelectorAll('button,a,input'), function (x) { return /^\s*(\u00d7|close)\s*$/i.test(x.value || x.textContent || ''); })[0]);
      if (b) { try { sessionStorage.setItem('daftrRpX', String(Date.now())); } catch (e) {} b.click(); } if (++n > 24) clearInterval(iv); }, 250);
  }

  /* ---------- the page, told to the app ---------- */
  function pageInfo() {
    var h = location.hostname, k = 'other', app = '';
    var pw = [].slice.call(document.querySelectorAll('input[type=password]')).filter(vis);
    if (h === 'jansugam.jk.gov.in' && document.querySelector('[name=applRefNo]') && (document.getElementById('OfficialForm') || document.querySelector('textarea[data-type=remarks]'))) { k = 'js-form'; app = (document.querySelector('[name=applRefNo]') || {}).value || ''; }
    else if (h === 'revenue.jk.gov.in' && document.getElementById('ContentPlaceHolder1_txtKhewatNoPt')) { k = 'rp-fard'; app = (document.getElementById('ContentPlaceHolder1_txtApplicationNo') || {}).value || ''; }
    else if (pw.length || rpOut() || window.__daftrRpGo) k = 'login';
    /* 30.0.0 what the app's one Daftr button and its DSC line need: a page that asks for the signature; may this person map, is it on */
    var mq = null; try { mq = JSON.parse(localStorage.getItem('daftrMapQ') || 'null'); } catch (e) {}
    var ms = typeof window.__daftrMapState === 'function' ? window.__daftrMapState() : null;
    return { kind: k, app: String(app).trim(), sg: k !== 'login' && signPage(h), mp: !!(mq && mq.mgr), mo: !!(ms && ms.on) };
  }
  function signPage(h) {
    if (h !== 'jansugam.jk.gov.in') return false; if (/dsclist|esign|signdoc|digitalsign/i.test(location.pathname)) return true;
    if (document.querySelector('[name=clientrequestURL],form[name=signDocFormId],form#signDocFormId,form[name=certificateForm],form#certificateForm,[onclick*="signer" i],[onclick*="eSign"],[onclick*="dsc" i]')) return true;
    return [].some.call(document.querySelectorAll('h1,h2,h3,h4,.shaded_div,legend'), function (e) { return vis(e) && /document generation|digital(ly)? sign|sign with dsc|bulk sign/i.test(txt(e)); });
  }
  var lastPage = '', lastProg = '', progAt = 0;
  function scan() {
    if (!document.body) return;
    if (TOP) { var p = pageInfo(), key = [p.kind, p.app, p.sg, p.mp, p.mo].join('|'); if (key !== lastPage) { lastPage = key; call('page', p); } if (p.kind === 'login') autofill(); }
    var o = findOtp(); if (o && otpAsked !== o) { otpAsked = o; call('otp-wait'); }
    if (TOP) progress();
  }
  function progress() {
    if (window.__daftrRdDirect && !document.getElementById('daftr-fwd')) return;   // 26.0.5: the reader tells the app itself
    var b = document.getElementById('daftr-rd') || document.getElementById('daftr-fwd'); if (!b) return;
    var kids = [].slice.call(b.children), t = kids[1] ? txt(kids[1]) : '', ls = [].slice.call(b.querySelectorAll('div')).filter(function (d) { return /pre-line/.test(d.getAttribute('style') || ''); }), l = ls.length ? txt(ls[ls.length - 1]) : '';
    var col = kids[1] ? String(kids[1].getAttribute('style') || '') : '', end = /#15803D|#B45309|#B91C1C|rgb\(21, 128, 61\)|rgb\(180, 83, 9\)|rgb\(185, 28, 28\)/i.test(col) ? 'end' : '';
    var key = t + '|' + l + '|' + end; if (key === lastProg || (!end && Date.now() - progAt < 1500)) return; lastProg = key; progAt = Date.now();
    call('progress', { t: t, l: l.slice(0, 300), end: end });
  }
  var tmr = 0; function soon() { if (tmr) return; tmr = setTimeout(function () { tmr = 0; scan(); }, 600); }
  /* 29.10.1 (his words 22 Dec 2026, 12:19 AM: "There is a session timing of 30 minutes on jansugam. It automatically logs out
   * after that"): a reading lives in its page. A new page of this tab that finds the reader's mark (rd25bm.js) means the
   * reading ended without saying so, mostly the portal's logout: the app is told, so it stops "reading" and the portal opens
   * afresh. The mark is the reader's own; nothing of the portal is read or changed. */
  function rdGone() {
    if (!TOP) return; var m = null; try { m = JSON.parse(sessionStorage.getItem('daftrRdOn') || 'null'); sessionStorage.removeItem('daftrRdOn'); } catch (e) { return; }
    if (!m || !(Date.now() - (Number(m.t) || 0) < 12 * 36e5)) return;
    var t = (document.title + ' ' + (document.body ? txt(document.body).slice(0, 600) : '')).toLowerCase(), out = /login\.do|tab_?error|error\.do/i.test(location.pathname) || location.pathname === '/' || /session\s+(?:has\s+)?(?:expired|invalidated)|already\s+open\s+in\s+one\s+tab|log ?in|sign in/.test(t), P = m.p || 'The portal';
    if (m.k === 'old' && m.p === 'JanSugam' && out) try { localStorage.setItem('daftrY', JSON.stringify({ t: Date.now() })); } catch (e) {}   // 30.0.2 goOn() below
    call('progress', { t: out ? 'Reading stopped: ' + P + ' logged you out' : 'The reading stopped: another page was opened',
      l: 'What was read is kept. ' + (out ? 'Log in, and Daftr goes on by itself.' : 'Tap Go on.'), end: 'end', res: out ? 'OUT' : 'STOP', k: m.k === 'daily' ? 'daily' : 'old' }).then(function (r) { if (!(r && r.ok) && out && m.k === 'daily' && m.p === 'JanSugam') try { localStorage.setItem('daftrD', JSON.stringify({ t: Date.now() })); } catch (e) {} });
  }
  /* 30.0.2 a year that a logout cut short: after the next login (within the hour) Daftr opens Sent Applications by the portal's own menu and
   * the reading goes on from the same part. Not when a file is being opened: that comes first. */
  function goOn() {
    if (!TOP || location.hostname !== 'jansugam.jk.gov.in') return; var m = null; try { m = JSON.parse(localStorage.getItem('daftrY') || 'null'); } catch (e) {} if (!m) return;
    if (!(Date.now() - (Number(m.t) || 0) < 60 * 60000)) { localStorage.removeItem('daftrY'); return; }
    try { if (sessionStorage.getItem('daftrNext') || sessionStorage.getItem('daftrOld') || document.getElementById('daftr-rd')) return; } catch (e) { return; }
    if (pageInfo().kind !== 'other' || /login\.do|tab_?error|error\.do/i.test(location.pathname)) return;
    var a = [].filter.call(document.querySelectorAll('a'), function (x) { return /^\s*sent applications?\s*$/i.test(x.textContent || ''); })[0]; if (!a) return;
    localStorage.removeItem('daftrY'); sessionStorage.setItem('daftrOld', JSON.stringify({ t: Date.now() })); a.click();
  }
  function boot() { rdGone(); rpHome(); scan(); rpLead(); rpCount(); setTimeout(goOn, 1200); try { new MutationObserver(soon).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class'] }); } catch (e) {} setTimeout(scan, 1500); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  /* ---------- files the portal makes on the page (blob links) go to Download/Daftr ---------- */
  function b64of(blob) { return new Promise(function (res) { var r = new FileReader(); r.onload = function () { res(String(r.result).replace(/^data:[^,]*,/, '')); }; r.onerror = function () { res(''); }; r.readAsDataURL(blob); }); }
  function grabLink(a) { fetch(a.href).then(function (r) { return r.blob(); }).then(function (b) { return b64of(b).then(function (x) { if (x) call('save', { name: a.download || 'portal-file', type: b.type, b64: x }); }); }).catch(function () {}); }
  document.addEventListener('click', function (e) { var a = e.target && e.target.closest && e.target.closest('a[href^="blob:"],a[href^="data:"]'); if (!a) return; e.preventDefault(); e.stopPropagation(); grabLink(a); }, true);
  var AC = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (/^(blob|data):/.test(this.href || '') && !this.isConnected) return grabLink(this); return AC.apply(this, arguments); };

  /* ---------- keep the reader's timers going while Daftr is hidden (the app ticks them) ---------- */
  var Q = [], RST = window.setTimeout, RCT = window.clearTimeout, qid = 1e9;
  window.__daftrTick = function () { if (!Q.length) return; var now = Date.now(), due = []; Q = Q.filter(function (q) { if (q.at <= now) { due.push(q); return false; } return true; });
    due.forEach(function (q) { try { if (typeof q.fn === 'function') q.fn.apply(window, q.a); else (0, eval)(String(q.fn)); } catch (e) { RST.call(window, function () { throw e; }, 0); } }); };
  function bg(on) {
    if (on) { window.setTimeout = function (fn, ms) { var id = ++qid; Q.push({ id: id, at: Date.now() + (Number(ms) || 0), fn: fn, a: [].slice.call(arguments, 2) }); RST.call(window, window.__daftrTick, Number(ms) || 0); return id; };
      window.clearTimeout = function (id) { if (id > 1e9) { Q = Q.filter(function (q) { return q.id !== id; }); return; } return RCT.call(window, id); }; }
    else { window.setTimeout = RST; window.clearTimeout = function (id) { if (id > 1e9) { Q = Q.filter(function (q) { return q.id !== id; }); return; } return RCT.call(window, id); }; }
  }

  /* ---------- events from the app ---------- */
  function onEvent(ev, d) {
    if (ev === 'fill') { var r; try { r = d.rp ? fillRP() : fillJS(d); } catch (e) { r = { ok: false, why: 'Daftr could not fill this form: ' + (e && e.message || e) }; } call('fill-done', r); return; }
    if (ev === 'otp') { var el = otpAsked && document.contains(otpAsked) ? otpAsked : findOtp(); if (el && d.code) { setVal(el, String(d.code)); mark(el, GREEN); } return; }
    if (ev === 'bg') { bg(!!d.on); if (!d.on && typeof window.__daftrPanelWake === 'function') { try { window.__daftrPanelWake(); } catch (e) {} } return; }   // 29.12.0 shown again: the panel asks Daftr which appeal to open
    if (ev === 'pnl') { if (typeof window.__daftrPanelToggle === 'function') window.__daftrPanelToggle(); else call('fill-done', { ok: false, why: 'The Daftr panel did not start on this page. Reload it.' }); return; }
  }

  /* ---------- 5. the DSC signer (the Tehsildar's app only) ----------
   * 26.0.4: also in a blank frame JanSugam writes a box into (see 0), where this script may not run by itself. */
  var SIG = /^https?:\/\/(127\.0\.0\.1|localhost|\[::1\]):8020(\/signer\/[^?#]*)/i;
  function dsc(W) {
    if (!window.__daftrSign || !W || W.__daftrDsc) return; W.__daftrDsc = 1;
    var XP = W.XMLHttpRequest.prototype, XO = XP.open, XS = XP.send;
    var done = function (x, out) { var path = x.__dsc.path, P = function (k, v) { try { Object.defineProperty(x, k, { configurable: true, get: function () { return v; } }); } catch (e) {} };
      P('readyState', 4); P('status', 200); P('statusText', 'OK'); P('responseText', out); P('responseURL', 'https://127.0.0.1:8020' + path);
      var resp = out; if (x.responseType === 'json') { try { resp = JSON.parse(out); } catch (e) { resp = null; } } P('response', resp);
      x.getResponseHeader = function (h) { return /content-type/i.test(h) ? 'application/json; charset=UTF-8' : null; };
      x.getAllResponseHeaders = function () { return 'content-type: application/json; charset=UTF-8\r\n'; };
      ['readystatechange', 'load', 'loadend'].forEach(function (t) { try { x.dispatchEvent(t === 'readystatechange' ? new Event(t) : new ProgressEvent(t, { lengthComputable: true, loaded: out.length, total: out.length })); } catch (e) {} }); };
    XP.open = function (m, u, async) { var r = SIG.exec(String(u)); this.__dsc = r ? { path: r[2], sync: async === false } : null; return XO.apply(this, arguments); };
    XP.send = function (body) { var x = this, s = x.__dsc; if (!s) return XS.apply(this, arguments);
      var b = body == null ? '' : typeof body === 'string' ? body : String(body);
      if (s.sync) { var out = window.DaftrSignSync ? String(window.DaftrSignSync.route(s.path, b)) : '{"status":"error","errorMessage":"The DSC signer is not in this app."}'; done(x, out); return; }
      call('sign', { path: s.path, body: b }).then(function (r) { done(x, JSON.stringify(r || {})); }); };
    var F = W.fetch;
    if (F) W.fetch = function (input, init) { var u = typeof input === 'string' ? input : input && input.url, r = SIG.exec(String(u || '')); if (!r) return F.apply(this, arguments);
      var b = init && init.body != null ? String(init.body) : '';
      return call('sign', { path: r[2], body: b }).then(function (o) { return new Response(JSON.stringify(o || {}), { status: 200, headers: { 'Content-Type': 'application/json' } }); }); };
  }
  arm(window);

  /* 29.9.2 what sections 6 and 7 share: a note on the page, a file's kind by its first bytes, its name, the hand-over to Daftr */
  var PV = (function () {
    var note = function (t, keep) {
      var D = document, n = D.getElementById('daftr-pv');
      if (!t) { if (n) n.remove(); return; }
      if (!n) { n = D.createElement('div'); n.id = 'daftr-pv'; n.setAttribute('role', 'status'); n.style.cssText = 'position:fixed;left:12px;right:12px;bottom:18px;z-index:2147483646;background:#14213d;color:#fff;font:15px/1.4 Roboto,Arial,sans-serif;padding:12px 14px;border-radius:12px;box-shadow:0 4px 16px rgba(0,0,0,.35)'; (D.body || D.documentElement).appendChild(n); }
      n.textContent = t; clearTimeout(n.__t); n.__t = setTimeout(function () { n.remove(); }, keep ? 9000 : 4000); };
    var magic = function (u8) { var h = function (a) { return a.every(function (v, i) { return u8[i] === v; }); };
      return h([0x25, 0x50, 0x44, 0x46]) ? 'application/pdf' : h([0xFF, 0xD8, 0xFF]) ? 'image/jpeg' : h([0x89, 0x50, 0x4E, 0x47]) ? 'image/png' : h([0x47, 0x49, 0x46]) ? 'image/gif' : ''; };
    var b64 = function (u8) { var s = '', C = 0x8000; for (var i = 0; i < u8.length; i += C) s += String.fromCharCode.apply(null, u8.subarray(i, i + C)); return btoa(s); };
    var hand = function (u8, type, name, from) {
      if (u8.length > 15000000) { note('This paper is too big to show in Daftr. Open it on the computer.', 1); return Promise.resolve(false); }
      return call('todaftr', { go: 'paper29', args: { b64: b64(u8), type: type, name: name, from: from } }).then(function () { note(''); return true; }); };
    var nameOf = function (cd, type, fallback) {   // the portal's own file name, with the extension its bytes say (RCCMS sent ".txt")
      var f = /filename\*?=(?:UTF-8'')?["']?([^"';]+)/i.exec(cd || ''), n = ''; try { n = f ? decodeURIComponent(f[1]).trim() : ''; } catch (e) { n = f ? f[1].trim() : ''; }
      if (!n) n = fallback || 'Paper';
      var ext = type === 'application/pdf' ? '.pdf' : type === 'image/png' ? '.png' : type === 'image/gif' ? '.gif' : '.jpg';
      return n.replace(/\.(pdf|png|jpe?g|gif|txt|html?|bin|aspx)$/i, '') + ext; };
    var tell = function (pre, u, x, what) {   // what the portal answered, for Daftr's failures list: path, status, type, name's extension, size, first bytes
      try { var p = new URL(u, location.href).pathname, h = x && x.b ? Array.prototype.slice.call(x.b.subarray(0, 8)).map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join('') : '';
        var s = ''; if (x && x.b && /html|text/.test(x.ct)) { try { s = new TextDecoder('utf-8').decode(x.b.slice(0, 200000)); } catch (e) {} }
        var hint = s ? ['embed', 'iframe', 'object', 'data:application', 'location', 'window.open', 'login', 'session'].filter(function (k) { return s.toLowerCase().indexOf(k) >= 0; }).join('+') : '';
        var fx = x && x.cd ? (/filename[^;]*?\.([a-z0-9]{2,5})["']?\s*(;|$)/i.exec(x.cd) || [0, 'none'])[1] : '-';
        call('pnl', { body: { op: 'pv', why: pre + what + ' ' + p + ' st=' + (x ? x.st : '-') + ' ct=' + (x ? x.ct.slice(0, 40) : '-') + ' fx=' + fx + ' n=' + (x && x.b ? x.b.length : 0) + ' b=' + h + (hint ? ' has=' + hint : '') + ' app=' + (window.__daftrAppVer || '') } }); } catch (e) {} };
    var get = function (m, u, body, hd) {   // the same request the page would make, with the page's login
      var h = Object.assign({}, hd || {}); if (typeof body === 'string') h['Content-Type'] = 'application/x-www-form-urlencoded';
      return fetch(u, { method: m, body: body == null ? undefined : body, headers: h, credentials: 'include', redirect: 'follow' }).then(function (r) {
        return r.arrayBuffer().then(function (b) { return { ok: r.ok, st: r.status, ct: (r.headers.get('content-type') || '').toLowerCase(), cd: r.headers.get('content-disposition') || '', b: new Uint8Array(b), url: r.url || u }; }); }); };
    return { note: note, magic: magic, b64: b64, hand: hand, nameOf: nameOf, tell: tell, get: get };
  })();

  /* ---------- 6. 29.9.1 a paper JanSugam shows in a window of its own (his photos 21 Dec 2026, 4:03 PM) ----------
   * "view" beside a paper (the Patwari's report PDF, a document, a certificate) makes JanSugam open a blank second window
   * and post a form into it (formPostCommon "P~Document"), or open the paper's address in one. In the app that window
   * stayed blank: a window opened from a window closes the first (the application page), and a phone's web view cannot
   * show a PDF. So Daftr asks JanSugam for the same paper itself (the same form, the same login) and shows it in Daftr,
   * with "Back to JanSugam" to this same page. Anything that is not a paper (a page) opens as before. No copy is kept. */
  if (HOST === 'jansugam.jk.gov.in') (function () {
    var PAPER = /\/((view|show|download)[a-z]*(doc|document|image|enclosure|certificate|cert|file|pdf|attachment|annexure|report)[a-z]*|viewToBeRejected)\.do$/i;
    var PAGE = /\/(viewCitizenApplication|officialFieldView|renderOfficialForm|viewApplication)[a-z]*\.do$/i;
    var WO = window.open, FS = HTMLFormElement.prototype.submit, CAP = null, last = null, busyAt = 0;
    var isPaper = function (u) { try { var x = new URL(String(u), location.href); return x.hostname === HOST && PAPER.test(x.pathname) && !PAGE.test(x.pathname); } catch (e) { return false; } };
    var stub = function () { return { closed: false, close: function () { this.closed = true; }, focus: function () {}, blur: function () {}, postMessage: function () {}, location: { href: 'about:blank' }, document: document.implementation.createHTMLDocument('') }; };
    var note = PV.note, magic = PV.magic, b64 = PV.b64;
    var tokOf = function (u, body) { try { var q = new URL(u, location.href).searchParams.get('OWASP_CSRFTOKEN'); if (q) return q; } catch (e) {} try { return body ? new URLSearchParams(body).get('OWASP_CSRFTOKEN') || '' : ''; } catch (e) { return ''; } };
    var ask = function (m, u, body) {   // the same request a browser's window would make, with the page's login
      var h = { 'X-Requested-With': 'XMLHttpRequest' }, t = tokOf(u, body); if (t) h.OWASP_CSRFTOKEN = t; return PV.get(m, u, body, h); };
    var inner = function (x) {   // a page that only holds the paper: its frame, embed, object, picture or data address
      var s = ''; try { s = new TextDecoder('utf-8').decode(x.b.slice(0, 3000000)); } catch (e) { return null; }
      var d = /data:(application\/pdf|image\/(?:png|jpe?g|gif));base64,([A-Za-z0-9+\/=\s]{200,})/i.exec(s);
      if (d) return { data: d[2].replace(/\s+/g, ''), type: d[1].toLowerCase() };
      var re = /<(iframe|embed|object|img|a)\b[^>]*?\b(src|data|href)\s*=\s*["']([^"']+)["']/gi, m;
      while ((m = re.exec(s))) { var v = m[3].replace(/&amp;/g, '&'); if (/^(javascript|#|data:)/i.test(v) || /\.(css|js|ico)(\?|$)/i.test(v)) continue;
        try { var a = new URL(v, x.url); if (a.hostname !== HOST) continue; if (m[1].toLowerCase() === 'img' && !/\.(png|jpe?g|gif)(\?|$)|view|download|show|image/i.test(a.pathname + a.search)) continue;
          if (/^(iframe|embed|object|img)$/i.test(m[1]) || /\.pdf(\?|$)|download|viewUploaded|viewDocument/i.test(a.pathname + a.search)) return { url: a.href }; } catch (e) {} }
      return null; };
    var nameOf = function (x, type, fallback) { return PV.nameOf(x.cd, type, fallback || 'JanSugam paper'); };
    var label = function () {   // which paper: the application number and the box's own words, e.g. "Upload Report (PDF Format)"
      var app = ''; try { app = ((document.body && document.body.innerText) || '').match(/JK-[A-Z]{2,5}-[A-Z]{2,5}\/\d{4}\/\d{3,9}/); app = app ? app[0].replace(/\//g, '-') : ''; } catch (e) {}
      var el = last && document.contains(last) ? last : null, t = '';
      for (var k = 0; el && k < 6 && !t; k++, el = el.parentElement) { var L = el.querySelector && el.querySelector('label.lbl, label, th, td.lbl'); if (L && !L.contains(last)) t = (L.textContent || '').replace(/\s+/g, ' ').replace(/[*:]+/g, '').trim(); }
      return [app, t.slice(0, 60)].filter(Boolean).join(' '); };
    var hand = function (u8, type, name) { return PV.hand(u8, type, name, 'js'); };
    var tell = function (u, x, what) { PV.tell('', u, x, what); };
    var show = function (m, u, body, again) {   // true: shown in Daftr; false: not a paper, so it opens as before
      if (Date.now() - busyAt < 1500) return Promise.resolve(true); busyAt = Date.now();
      var fb = label(); note('Opening the paper in Daftr…');
      return ask(m, u, body).then(function (x) {
        var t = magic(x.b);
        if (t) return hand(x.b, t, nameOf(x, t, fb));
        if (!x.ok) { tell(u, x, 'error'); note('JanSugam did not give the paper (error ' + x.st + '). Try again, or open it on the computer.', 1); return true; }
        var i = /html|text/.test(x.ct) ? inner(x) : null;
        if (i && i.data) { var bin = atob(i.data), u8 = new Uint8Array(bin.length); for (var k = 0; k < bin.length; k++) u8[k] = bin.charCodeAt(k); return hand(u8, i.type === 'image/jpg' ? 'image/jpeg' : i.type, nameOf(x, i.type, fb)); }
        if (i && i.url && !again) { busyAt = 0; return show('GET', i.url, null, 1); }
        tell(u, x, 'notpaper'); note(''); return false;
      }).catch(function (e) { tell(u, null, 'net ' + String(e && e.message || e).slice(0, 60)); note('Daftr could not reach JanSugam for the paper. Check the internet, then tap view again.', 1); return true; }); };
    document.addEventListener('click', function (e) { last = e.target; wrap(); }, true);
    document.addEventListener('touchstart', function (e) { last = e.target; wrap(); }, { capture: true, passive: true });
    /* JanSugam's own call: a blank window by name, then a form posted into it. During that call only, the window waits
     * and the form's own fields go to JanSugam from here instead. */
    function wrap() {
      var f = window.formPostCommon; if (typeof f !== 'function' || f.__daftrPv) return;
      var w = function (type, wh, trgt, url) {
        if (!/^\s*p/i.test(String(type || '')) || !isPaper(String(url || '').split('?')[0])) return f.apply(this, arguments);
        CAP = { name: '' }; try { return f.apply(this, arguments); } finally { CAP = null; } };
      w.__daftrPv = 1; try { window.formPostCommon = w; } catch (e) {} }
    window.open = function (u, n, feat) {
      var url = u == null ? '' : String(u);
      if (CAP && !url && n) { CAP.name = String(n); CAP.feat = feat; return stub(); }
      if (url && isPaper(url)) {
        var args = arguments;
        show('GET', new URL(url, location.href).href, null).then(function (ok) { if (!ok) { try { WO.apply(window, args); } catch (e) {} } });
        return stub(); }
      return WO.apply(window, arguments); };
    HTMLFormElement.prototype.submit = function () {
      var c = CAP;
      if (c && c.name && this.target === c.name && isPaper(this.action)) {
        var form = this, body = '', feat = c.feat, nm = c.name; try { body = new URLSearchParams(new FormData(form)).toString(); } catch (e) {}
        var act = form.action, keep = form.cloneNode(true);
        show('POST', act, body).then(function (ok) { if (ok) return; try { WO.call(window, '', nm, feat); (document.body || document.documentElement).appendChild(keep); FS.call(keep); setTimeout(function () { keep.remove(); }, 2000); } catch (e) {} });
        return; }
      return FS.apply(this, arguments); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wrap); else wrap();
    window.addEventListener('load', wrap);
  })();
  /* ---------- 7. 29.9.2 a file RCCMS gives (his photos 21 Dec 2026, 5:04 and 5:07 PM: "Notices received are downloaded as .txt",
   * "Any pdf is getting downloaded as txt": SNotice_RD....txt from Received Notices, 1_RD....txt from a case's Download) ----------
   * Revenue Plus, Auto Appeals and RCCMS (ASP.NET) give a file as the answer to the page's own form or to a link, and RCCMS
   * names it without its type, so the app saved it as text, asking again without the page's form. A tap on a file (a PDF
   * icon, or "Download"/"View" under a File, Download, Notice or Document column) now makes Daftr ask the portal itself,
   * with the same form or link and the same login, and show the file in Daftr (Save, Share, Print, Back to the portal).
   * A tap that is not a file, or anything that would change the case (delete, upload, save, send ...), goes on as before. */
  var PVK = { 'rccms.jk.gov.in': 'rc', 'revenue.jk.gov.in': 'rp', 'aas.jk.gov.in': 'aas' }[HOST];
  if (PVK) (function () {
    var NAME = { rc: 'RCCMS', rp: 'Revenue Plus', aas: 'Auto Appeals' }[PVK], busyAt = 0, pass = null;
    var BAD = /delet(?!ed)|\bdel\b|remov(?!ed)|trash|upload(?!ed)|save|submit(?!ted)|updat(?!ed)|edit|cancel(?!l?ed)|send|forward(?!ed)|close(?!d)|approv(?!ed)|reject(?!ed)|dispose(?!d)|sign(?!ed|at)|logout|add\b|new\b/i,
      ICON = /pdf|acrobat|download|\bfile|\bdoc|view|attach|paper|clip/i, NOTICON = /del|trash|cross|remov|cancel|close|edit|pencil|\badd|plus|upload|save|send|tick|sign(?!ed)/i;
    /* Pushpak, 31 Dec 2026, 1:23 PM: no document of the applicant or the field staff opened on Revenue Plus. Its links stand outside a table
     * and say "View Uploaded Document", "Download Uploaded Documents", "Preview Fard Document", "Preview Already Uploaded Certificate"; the
     * portal answers with its own page holding the PDF in a box (FileCS.ashx), which a phone's web view leaves empty. */
    var RPDOC = /^(view|preview|download)\b[a-z ]{0,30}\b(documents?|certificate|fard|report|sketch)$/i;
    var said = function (el) { var img = el.tagName === 'INPUT' || el.tagName === 'IMG' ? el : el.querySelector && el.querySelector('img');
      return { img: img, words: [el.textContent, el.title, el.getAttribute('aria-label'), el.value, el.id, el.name, el.getAttribute('href'), el.getAttribute('onclick'), img && img.alt, img && img.title, img && img.getAttribute('src')].filter(Boolean).join(' ') }; };
    var colOf = function (el) {   // the words at the head of the column the tap is in
      var td = el.closest('td,th'), tr = td && td.parentElement, tb = tr && tr.closest('table'); if (!tb || !tb.rows.length) return '';
      var hr = tb.tHead && tb.tHead.rows[0] || tb.rows[0]; if (hr === tr) return ''; var c = hr.cells[td.cellIndex]; return c ? (c.textContent || '').replace(/\s+/g, ' ').trim() : ''; };
    var fileEl = function (t) {
      var el = t && t.closest && t.closest('a,input[type=image],input[type=submit],input[type=button],button,img[onclick]'); if (!el || el.closest('[id^="daftr-"],[data-daftr]')) return null;   // Daftr's own panel, mapper, notes
      var S = said(el), w = S.words.replace(/new\s+WebForm_PostBackOptions|__doPostBack|WebForm_DoPostBackWithOptions|WebForm_PostBackOptions|javascript|ContentPlaceHolder\d*|ctl\d+/gi, ' ');
      if (BAD.test(w) || /confirm\s*\(/i.test(el.getAttribute('onclick') || '')) return null;   // a change, or a tap the page asks "are you sure" about, is never a file
      var txt = (el.textContent || el.value || '').replace(/\s+/g, ' ').trim(), col = colOf(el), iw = S.img ? [S.img.getAttribute('src'), S.img.alt, S.img.title].join(' ') : '';
      var icon = !!S.img && ICON.test(iw) && !NOTICON.test(iw), plain = !!S.img && !NOTICON.test(iw);
      var fileCol = /file|download|document|notice|order|paper|attachment|pdf|annexure/i.test(col);
      if (icon || (fileCol && (txt ? /^(download|view|view file|download file|open|view pdf|pdf|view document|view notice|view order)$/i.test(txt) : plain))) return el;
      if (PVK === 'rp' && !/previously/i.test(txt) && (RPDOC.test(txt) || (/^download$/i.test(txt) && /view/i.test(col)) || /\/FileCS\.ashx/i.test(el.getAttribute('href') || ''))) return el;
      var h = el.getAttribute('href') || ''; return /\.pdf(\?|#|$)/i.test(h) ? el : null; };
    var bodyOf = function (form, extra) {   // the page's own form, as the tap would send it
      var fd = new FormData(form); Object.keys(extra).forEach(function (k) { fd.set(k, extra[k]); });
      if (/multipart/i.test(form.enctype || '')) return fd;
      var p = new URLSearchParams(); fd.forEach(function (v, k) { if (typeof v === 'string') p.append(k, v); }); return p.toString(); };
    var askOf = function (el) {
      var h = el.getAttribute('href') || '', oc = el.getAttribute('onclick') || '', s = (h + ' ' + oc).replace(/&quot;/g, '"');
      var form = el.form || el.closest('form') || document.forms[0], act = form ? (form.action || location.href) : location.href;
      var pb = /__doPostBack\(\s*['"]([^'"]*)['"]\s*,\s*['"]([^'"]*)['"]/.exec(s) || /WebForm_PostBackOptions\(\s*["']([^"']+)["']\s*,\s*["']([^"']*)["']/.exec(s);
      if (pb && form) return { m: 'POST', u: act, body: bodyOf(form, { __EVENTTARGET: pb[1], __EVENTARGUMENT: pb[2] }) };
      if (el.tagName === 'INPUT' && el.name && form) { var o = {}; if (el.type === 'image') { o[el.name + '.x'] = '9'; o[el.name + '.y'] = '9'; } else o[el.name] = el.value || ''; o.__EVENTTARGET = ''; o.__EVENTARGUMENT = ''; return { m: 'POST', u: act, body: bodyOf(form, o) }; }
      var wo = /window\.open\(\s*['"]([^'"]+)['"]/.exec(s); if (wo) return { m: 'GET', u: new URL(wo[1], location.href).href };
      if (h && !/^(javascript:|#)/i.test(h)) return { m: 'GET', u: new URL(h, location.href).href };
      return null; };
    var inner = function (x) {   // an answer that is a page: the file it holds (a frame, an embed, a data address) or opens (a script)
      var s = '', cur = ''; try { s = new TextDecoder('utf-8').decode(x.b.slice(0, 3000000)); cur = document.documentElement.innerHTML; } catch (e) { return null; }
      var d = /data:(application\/pdf|image\/(?:png|jpe?g|gif));base64,([A-Za-z0-9+\/=\s]{200,})/i.exec(s); if (d && cur.indexOf(d[2].slice(0, 200)) < 0) return { data: d[2].replace(/\s+/g, ''), type: d[1].toLowerCase() };
      var p6 = /["'](JVBERi0[A-Za-z0-9+\/=]{200,})["']/.exec(s); if (p6 && cur.indexOf(p6[1].slice(0, 200)) < 0) return { data: p6[1], type: 'application/pdf' };   // a PDF the page draws by script
      // only what the tap brought: a frame or script already on this page belongs to another row (never show the wrong paper)
      var re = /<(iframe|embed|object)\b[^>]*?\b(src|data)\s*=\s*["']([^"']+)["']|window\.open\(\s*['"]([^'"]+)['"]|location(?:\.href)?\s*=\s*['"]([^'"]+)['"]/gi, m;
      while ((m = re.exec(s))) { var raw = m[3] || m[4] || m[5] || '', v = raw.replace(/&amp;/g, '&'); if (!v || /^(javascript|#|data:|about:)/i.test(v) || /\.(css|js|ico|png|gif|jpe?g)(\?|$)/i.test(v) || /login|default\.aspx|logout/i.test(v)) continue;
        if (cur.indexOf(raw) >= 0 || cur.indexOf(v) >= 0 || cur.indexOf(v.replace(/&/g, '&amp;')) >= 0) continue;
        try { var a = new URL(v, x.url); if (a.hostname === HOST) return { url: a.href }; } catch (e) {} }
      return null; };
    var nameFb = function (el) {   // the row's own words when the portal gives no name: e.g. "Memo of Petition / Appeal / Application"
      var tr = el.closest('tr'), L = tr ? [].map.call(tr.cells, function (c) { return c.contains(el) ? '' : (c.textContent || '').replace(/\s+/g, ' ').trim(); }).filter(function (t) { return t && t.length > 2 && !/^\d+\.?$/.test(t); }) : [];
      return (NAME + ' ' + (L[0] || 'paper')).replace(/[\\\/:*?"<>|]+/g, '-').slice(0, 80); };
    var show = function (el, q, again) {
      var fb = nameFb(el), base = ''; try { base = q.m === 'GET' ? decodeURIComponent(new URL(q.u).pathname.split('/').pop() || '') : ''; } catch (e) {}
      if (/\.[a-z0-9]{2,4}$/i.test(base) && !/\.(aspx?|ashx|php|jsp|do)$/i.test(base)) fb = base.slice(0, 100); PV.note('Opening the file in Daftr…');
      return PV.get(q.m, q.u, q.body).then(function (x) {
        var t = PV.magic(x.b);
        if (t) return PV.hand(x.b, t, PV.nameOf(x.cd, t, fb), PVK);
        if (!x.ok) { PV.tell(PVK + ' ', q.u, x, 'error'); PV.note(NAME + ' did not give the file (error ' + x.st + '). Try again, or open it on the computer.', 1); return true; }
        var i = inner(x);
        if (i && i.data) { var bin = atob(i.data), u8 = new Uint8Array(bin.length); for (var k = 0; k < bin.length; k++) u8[k] = bin.charCodeAt(k); return PV.hand(u8, i.type === 'image/jpg' ? 'image/jpeg' : i.type, PV.nameOf(x.cd, i.type, fb), PVK); }
        if (i && i.url && !again) return show(el, { m: 'GET', u: i.url }, 1);
        PV.tell(PVK + ' ', q.u, x, 'notfile');
        if (q.m === 'POST' && /attachment/i.test(x.cd)) { PV.note('This file is not a PDF or a photo, so Daftr cannot show it. Open it on the computer.', 1); return true; }   // asked again by the app, without the form, it would save a web page under the file's name
        PV.note(''); return false;
      }).catch(function (e) { PV.tell(PVK + ' ', q.u, null, 'net ' + String(e && e.message || e).slice(0, 60)); PV.note('Daftr could not reach ' + NAME + ' for the file. Check the internet, then tap it again.', 1); return true; }); };
    document.addEventListener('click', function (e) {
      var el = fileEl(e.target); if (!el) return; if (pass === el) { pass = null; return; }
      var q = askOf(el); if (!q) return;
      e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      if (Date.now() - busyAt < 1500) return; busyAt = Date.now();
      show(el, q).then(function (ok) { if (ok) return; pass = el; try { el.click(); } catch (x) {} setTimeout(function () { if (pass === el) pass = null; }, 1500); }); }, true);
  })();

  if (HOST === 'jansugam.jk.gov.in') {
    var look = 0, scan0 = function () { look = 0; frames(document, 0); };
    try { new MutationObserver(function () { if (!look) look = setTimeout(scan0, 0); }).observe(document, { childList: true, subtree: true }); } catch (e) {}
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan0); else scan0();
  }
})();

/* 29.13.0 Remarks and reports: the short report sheet of each post, one set of questions per certificate (from its own act and
 * rules, as the certificate module's proformas P1 to P11 test them), and the remark Daftr writes from the answers. The same
 * file runs in the Daftr panel on JanSugam (app and extension) and in the app's field sheet, so both write the same words.
 * Blanks Daftr cannot fill stay as [blanks]: Sign and fill opens only when none is left. Never sent to any AI. */
(function (G) { 'use strict'; if (G.RR29Q) return;
  var YN = [['Y', 'Yes'], ['N', 'No']];
  /* a question: k, label, type, more: { o: options, h: Hinglish help, bad: the answer that needs a reason, why: its label, opt: may stay empty, show: fn(D) } */
  var q = function (k, l, t, m) { var o = { k: k, l: l, t: t }; m = m || {}; for (var x in m) o[x] = m[x]; return o; };
  var WHOM = ['Nambardar', 'Chowkidar', 'Neighbours', 'Elders', 'Applicant', 'Sarpanch'];
  var RECS = { P6: ['Jamabandi', 'Girdawari', 'Electoral roll', 'Ration card', 'School record'], P5: ['Ration card', 'Jamabandi', 'Girdawari', 'Salary slip', 'Pension PPO'], P4: ['Earlier certificate', 'Jamabandi', 'School record', 'Electoral roll', 'Ration card'],
    P8: ['Earlier certificate', 'Jamabandi', 'School record', 'Ration card', 'Salary slip'], P2: ['Jamabandi', 'Girdawari', 'Mutation register', 'Aks Shajra', 'Bank statement'], P3: ['Death certificate', 'Ration card', 'Jamabandi', 'Mutation register', 'Electoral roll'],
    P7: ['Ration card', 'Salary slip', 'Pension PPO', 'Jamabandi', 'Girdawari'], P10: ['Jamabandi', 'Girdawari', 'Mutation register', 'Khasra Girdawari'], P11: ['Electoral roll', 'Ration card', 'Electricity bills', 'School record'],
    X: ['Electoral roll', 'Ration card', 'Jamabandi', 'School record', 'Police verification'] };
  var PF = { RBA: 'P6', IB: 'P6', EWS: 'P5', SC: 'P4', ST: 'P4', PEP: 'P4', SEB: 'P8', OBCC: 'P8', PRP: 'P2', PRP2: 'P2', LHC: 'P3', IDC: 'P7', DEP: 'P7', INC: 'P7', RAS: 'P7', AGR: 'P10', DOM: 'P11' };
  var NAME = { RBA: 'RBA', IB: 'IB', EWS: 'EWS', SC: 'SC', ST: 'ST', PEP: 'Pahari', SEB: 'OBC (J&K)', OBCC: 'OBC (GoI)', PRP: 'Property', PRP2: 'Property above Rs 20 lakh', LHC: 'Legal Heir', IDC: 'Income Dependency', DEP: 'Dependent', INC: 'Income', RAS: 'Rehabilitation Assistance', AGR: 'Agriculture', DOM: 'Domicile', CHR: 'Character', UNE: 'Unemployment', SNC: 'Senior Citizen', GEN: 'General Caste', REL: 'Religion', NRM: 'Non-remarriage', UWD: 'Unmarried / Widow / Divorce', DOG: 'Dogra' };
  /* the Patwari's own facts, per certificate */
  var PH = {
    P6: function (s) { var ib = s === 'IB'; return [q('not', ib ? 'Village notified as adjoining the IB or LoC?' : 'Village notified as a backward area?', 'yn', { bad: 'N', why: 'Then it is Not Recommended. Write what the notification shows.', good: 'Notification and entry No.', h: 'Notification mein gaon ka naam aur entry number.' }),
      q('since', 'Living in the village since which year?', 'yr', { h: 'Kis saal se gaon mein rehte hain.' }), q('roll', 'Electoral roll seen: which years?', 'txt', { ph: 'e.g. 2005 and 2024', h: 'Voter list ke saal.' }),
      q('brk', 'Any break of more than 6 months?', 'yn', { bad: 'Y', why: 'When, and why?', h: 'Chhe mahine se zyada bahar rahe?' }), q('hout', 'Any house outside the area?', 'yn', { bad: 'Y', why: 'Why: job, business, security? It is not a bar by itself.' }),
      q('inc', 'Average family income of the last 3 years (Rs), with its source', 'rs', { src: 1, h: 'Har kamaane wale ki aamdani, kahan se.' })]; },
    P5: function () { return [q('cat', 'Any category certificate in the family (RBA included)?', 'yn', { bad: 'Y', why: 'Which, number and whose? UT EWS cannot be recommended then.' }),
      q('inc', 'Family income of the last financial year (Rs), each earner with source', 'rs', { src: 1, h: 'Pichhle saal ki kul aamdani, har kamaane wale ke saath.' }), q('land', 'Land of the family (kanal), and from which Jamabandi', 'num', { src: 1, ph: 'kanal' }),
      q('house', 'House: built-up area (sq ft)', 'num', { ph: 'sq ft', h: 'Naap kar likhein.' }), q('plot', 'House plot (sq yd)', 'num', { ph: 'sq yd' })]; },
    P4: function (s) { return [q('com', s === 'SC' ? 'Caste, and its entry No. in the SC Order' : 'Community, and its entry No. in the ST Order', 'txt'), q('line', 'Father\'s line: which paper, its No. and date', 'txt', { ph: 'earlier certificate, revenue entry or school record' }),
      q('acc', 'Accepted locally as a member of the community?', 'yn', { bad: 'N', why: 'Who says not, and why?' })].concat(s === 'SC' ? [q('relg', 'Religion professed', 'sel', { o: ['Hindu', 'Sikh', 'Buddhist', 'Other'], h: 'SC ke liye Hindu, Sikh ya Buddhist.' })] : []).concat([q('since', 'Living in the village since which year?', 'yr')]); },
    P8: function () { return [q('com', 'Caste, and its entry No. in the list', 'txt'), q('line', 'Father\'s line: which paper, its No. and date', 'txt'), q('inc', 'Family income of the last 3 years (Rs), with its source', 'rs', { src: 1, h: 'Teen saal ki aamdani, kahan se.' })]; },
    P2: function () { return [q('land', 'Land: kanal, Khasra and the Jamabandi year', 'txt', { ph: 'e.g. 4 kanal, Khasra 512, Jamabandi 2022-23' }), q('val', 'Total value (Rs), and the rate used', 'rs', { src: 1, srcl: 'Rate used' }),
      q('mort', 'Any mortgage or loan charge?', 'yn', { bad: 'Y', why: 'What, and with whom?' }), q('att', 'Any attachment, stay or case on title?', 'yn', { bad: 'Y', why: 'What, court and case No.?' }), q('decl', 'Applicant\'s self-declaration signed?', 'yn', { bad: 'N', why: 'Then it is Not Recommended.' })]; },
    P3: function () { return [q('dn', 'Deceased: name, date of death, death certificate No.', 'txt'), q('hr', 'All heirs: names and relations', 'area', { h: 'Sab waaris, shaadi-shuda betiyan bhi.' }),
      q('dau', 'Married daughters all included?', 'yn', { bad: 'N', why: 'Every daughter must be listed. Why not?' }), q('omit', 'Any heir left out?', 'yn', { bad: 'Y', why: 'Who, and why?' }), q('dis', 'Any dispute, will or court case?', 'yn', { bad: 'Y', why: 'What, between whom, court and case No.?' })]; },
    P7: function (s) { var dep = s === 'IDC' || s === 'DEP'; return [q('inc', 'Annual income (Rs): each earner, source and working', 'rs', { src: 1, srcl: 'Each earner, source and working (per month x 12)', h: 'Har kamaane wala, kahan se, mahina x 12.' })]
      .concat(dep ? [q('hh', 'Living in the same household?', 'yn', { bad: 'N', why: 'Where does the applicant live?' }), q('dep', 'Dependents: who, and the proof seen', 'txt')] : []); },
    P10: function () { return [q('land', 'Land owned or cultivated: kanal and Khasra', 'txt'), q('gd', 'Girdawari of Kharif 2021: cultivator, crop (Rabi 2021-22 in support)', 'txt', { h: 'Kharif 2021 ki girdawari mein kashtkar kaun hai. Rabi 2021-22 ho to saath likhein.' }),
      q('per', 'Cultivated personally on 01.11.2021?', 'yn', { bad: 'N', why: 'Who cultivates it?' }), q('heir', 'Land in the father\'s name (heirship)?', 'yn', { bad: 'Y', why: 'Whose name, and the applicant\'s share', opt: 1 })]; },
    P11: function () { return [q('cls', 'Clause claimed (as in the application)', 'txt', { pre: 'cl' }), q('y1', 'Living in J&K since which year?', 'yr'), q('prf', 'Proof of the whole period seen', 'txt', { ph: 'electoral rolls, ration card, bills' })]; },
    CHR: function () { return [q('since', 'Known locally; living here since which year?', 'yr'), q('fir', 'Any FIR, case or dispute known locally?', 'yn', { bad: 'Y', why: 'What, and when?' }), q('cond', 'Conduct, as the people asked say', 'sel', { o: ['Good', 'Not good'], bad: 'Not good', why: 'What do they say?' })]; },
    UNE: function () { return [q('job', 'Any job, government or private?', 'yn', { bad: 'Y', why: 'Where, and since when?' }), q('biz', 'Any business, shop or vehicle?', 'yn', { bad: 'Y', why: 'What, and where?' }), q('ql', 'Qualification', 'txt', { opt: 1 })]; },
    SNC: function () { return [q('age', 'Age (years)', 'num'), q('dob', 'Date of birth: which paper shows it?', 'txt')]; },
    GEN: function () { return [q('com', 'Caste', 'txt'), q('inl', 'In any reserved list (SC, ST, OBC, RBA)?', 'yn', { bad: 'Y', why: 'Which, and whose certificate?' })]; },
    REL: function () { return [q('relg', 'Religion professed', 'txt'), q('conv', 'Any conversion?', 'yn', { bad: 'Y', why: 'When? The NT enquires in person first.' })]; },
    P9: function (s) { return [q('stt', 'Status', 'sel', { o: s === 'NRM' ? ['Widow', 'Widower'] : ['Unmarried', 'Widow', 'Divorced'] }), q('mar', s === 'NRM' ? 'Any remarriage known?' : 'Any marriage known after that status?', 'yn', { bad: 'Y', why: 'With whom, and when?' }),
      q('coh', 'Living with another person as a couple?', 'yn', { bad: 'Y', why: 'Who says so?' })]; },
    DOG: function () { return [q('d2', 'Dogra by the father\'s line?', 'yn', { bad: 'N', why: 'What do the record and the elders show?' }), q('d3', 'Dogri spoken at home?', 'yn', { bad: 'N', why: 'Which language?' }), q('d4', 'Family came from the Dogra belt?', 'yn', { bad: 'N', why: 'From where?' })]; }
  };
  var pfOf = function (s) { return PF[s] || ({ CHR: 'CHR', UNE: 'UNE', SNC: 'SNC', GEN: 'GEN', REL: 'REL', NRM: 'P9', UWD: 'P9', DOG: 'DOG' })[s] || ''; };
  var tail = function (s, X) { var rec = pfOf(s); return [q('vis', 'Spot visit or enquiry: date', 'date', { h: 'Mauke par kab gaye.' }), q('whom', 'Whom you asked', 'who', { o: WHOM, h: 'Kis kis se poocha. Naam likhein.' }),
    q('recs', 'Records you saw', 'chips', { o: RECS[rec] || RECS.X, opt: 1, h: 'Kaunse record dekhe.' }), q('rec', 'Recommended?', 'rec', { h: 'Haan, ya Nahin aur kyun.' })].concat(X && X.late ? [q('late', 'Reason for the delay, with dates', 'txt', { h: 'Der ki wajah, tareekh ke saath.' })] : []); };
  /* the NT tests the Patwari's report (the office order: how he tested it, whether he agrees, and why) */
  var NT = function (s, X) { return [q('how', 'How did you test the Patwari\'s report?', 'chips', { o: ['Spot visit', 'Record', 'Statement'], h: 'Kaise jaancha: mauka, record, bayan.' }),
    q('hwho', 'Statement of whom, or which record', 'txt', { opt: 1 }), q('tdt', 'On which date?', 'date'), q('fnd', 'What you found', 'area', { h: 'Aapne khud kya paaya.' }),
    q('agr', 'Do you agree with the Patwari?', 'yn', { bad: 'N', why: 'Because...', both: 1, h: 'Sehmat hain? Kyun.' }), q('rec', 'Recommended?', 'rec')].concat(X && X.late ? [q('late', 'Reason for the delay, with dates', 'txt')] : []); };
  /* the BCG's own remark on every file (papers checked, category or clause, the reports against the papers, a clear recommendation) */
  var DA = function (s, X) { X = X || {}; return [q('pap', 'Papers checked', 'area', { pre: 'pap', h: 'Kaunse kaagaz dekhe.' }), q('bas', 'Category or clause, and on what basis', 'txt', { pre: 'bas' })]
    .concat(X.ph ? [q('phf', 'Patwari\'s finding', 'txt', { pre: 'phf' })] : []).concat(X.nt ? [q('ntf', 'NT\'s finding', 'txt', { pre: 'ntf' })] : [])
    .concat([q('agr', X.ph || X.nt ? 'Do the reports agree with the papers?' : 'Do the papers support the claim?', 'yn', { bad: 'N', why: 'What differs?' }), q('rec', 'Recommended for issue?', 'rec')]).concat(X.late ? [q('late', 'Reason for the delay, with dates', 'txt')] : []); };
  function qs(svc, part, X) { X = X || {}; if (part === 'nt') return NT(svc, X); if (part === 'da') return DA(svc, X); var f = PH[pfOf(svc)]; return (f ? f(svc) : [q('fnd', 'What you found', 'area')]).concat(tail(svc, X)); }

  /* ---------- the remark ---------- */
  var has = function (v) { return v != null && String(v).replace(/\s+/g, '').length > 0; };
  var B = function (v, b) { return has(v) ? String(v).trim() : '[' + b + ']'; };
  var dmy = function (d) { var m = String(d || '').match(/^(\d{4})-(\d\d)-(\d\d)/); return m ? m[3] + '-' + m[2] + '-' + m[1] : String(d || ''); };
  var inr = function (n) { var x = Number(String(n).replace(/[^0-9.]/g, '')); return x ? 'Rs ' + x.toLocaleString('en-IN') : String(n); };
  var list = function (L) { L = (L || []).filter(Boolean); return L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1]; };
  var lc = function (s) { return String(s || '').charAt(0).toLowerCase() + String(s || '').slice(1); };
  var dot = function (s) { s = String(s || '').trim(); s = s.charAt(0).toUpperCase() + s.slice(1); return !s ? '' : /[.!?\]]$/.test(s) ? s : s + '.'; };
  var yn = function (D, k, yes, no) { return D[k] === 'Y' ? yes : D[k] === 'N' ? no : '[' + lc(no) + ' / ' + lc(yes) + ']'; };
  var why = function (D, k) { return has(D[k + '_w']) ? ' (' + String(D[k + '_w']).trim().replace(/[.]+$/, '') + ')' : ''; };
  var whom = function (D) { var L = (D.whom || []).slice(), o = String(D.whom_o || '').trim(); if (o) L.push(o); return L.length ? 'statements of ' + list(L.map(function (w) { return /^(nambardar|chowkidar|sarpanch)$/i.test(w) ? 'the ' + w : /^(neighbours|elders|applicant|sarpanch|relatives)$/i.test(w) ? lc(w) : w; })) : '[statements of whom]'; };
  var recOf = function (D, issue) { return D.rec === 'R' ? 'Recommended' + (issue ? ' for issue' : '') + '.' : D.rec === 'N' ? 'Not recommended' + (has(D.rec_w) ? ', because ' + lc(String(D.rec_w).trim().replace(/[.]+$/, '')) : ', because [reason]') + '.' : '[Recommended / Not recommended].'; };
  var incT = function (D) { return has(D.inc) ? inr(D.inc) + (has(D.inc_s) ? ' (' + String(D.inc_s).trim().replace(/[.]+$/, '') + ')' : ' ([source and working])') : '[income]'; };
  function phFacts(svc, D, X) { var pf = pfOf(svc), v = X.village || '[village]', o = [];
    if (pf === 'P6') { o.push('Village ' + v + yn(D, 'not', ' is notified as ' + (svc === 'IB' ? 'adjoining the IB/LoC' : 'a backward area') + (has(D.not_g) ? ' (' + String(D.not_g).trim() + ')' : ''), ' is not notified' + why(D, 'not')) + '.');
      o.push('Living in ' + v + ' since ' + B(D.since, 'year') + '; electoral roll ' + B(D.roll, 'years') + '; ' + yn(D, 'brk', 'a break of more than 6 months' + why(D, 'brk'), 'no break of more than 6 months') + '; ' + yn(D, 'hout', 'house outside the area' + why(D, 'hout'), 'no house outside the area') + '.');
      o.push('Average family income of the last 3 years ' + incT(D) + '.'); }
    else if (pf === 'P5') o.push(yn(D, 'cat', 'A category certificate is held in the family' + why(D, 'cat'), 'No category certificate in the family') + '. Family income ' + (X.fy ? 'for ' + X.fy + ' ' : '') + incT(D) + '; land ' + B(D.land, 'kanal') + ' kanal' + (has(D.land_s) ? ' (' + D.land_s + ')' : '') + '; house ' + B(D.house, 'sq ft') + ' sq ft built up; plot ' + B(D.plot, 'sq yd') + ' sq yd.');
    else if (pf === 'P4') o.push(B(D.com, 'caste or community, entry No.') + '. Father\'s line: ' + B(D.line, 'paper, No. and date') + '. ' + yn(D, 'acc', 'Accepted locally as a member of the community', 'Not accepted locally as a member of the community' + why(D, 'acc')) + '.' + (svc === 'SC' ? ' Religion: ' + B(D.relg, 'religion') + '.' : '') + ' Living in ' + v + ' since ' + B(D.since, 'year') + '.');
    else if (pf === 'P8') o.push(B(D.com, 'caste, entry No.') + '. Father\'s line: ' + B(D.line, 'paper, No. and date') + '. Family income of the last 3 years ' + incT(D) + '.');
    else if (pf === 'P2') o.push('Land: ' + B(D.land, 'kanal, Khasra, Jamabandi year') + '. Total value ' + (has(D.val) ? inr(D.val) : '[value]') + (has(D.val_s) ? ' at ' + D.val_s : ' at [rate]') + '. ' + yn(D, 'mort', 'Mortgage or loan charge' + why(D, 'mort'), 'No mortgage or loan charge') + '; ' + yn(D, 'att', 'attachment, stay or case' + why(D, 'att'), 'no attachment, stay or case on title') + '; self-declaration ' + yn(D, 'decl', 'signed', 'not signed') + '.');
    else if (pf === 'P3') o.push('Deceased: ' + B(D.dn, 'name, date of death, death certificate No.') + '. Heirs: ' + B(D.hr, 'names and relations') + '. ' + yn(D, 'dau', 'Married daughters included', 'Married daughters not included' + why(D, 'dau')) + '; ' + yn(D, 'omit', 'an heir is left out' + why(D, 'omit'), 'no heir left out') + '; ' + yn(D, 'dis', 'dispute, will or case' + why(D, 'dis'), 'no dispute, will or case') + '.');
    else if (pf === 'P7') o.push('Annual income ' + incT(D) + '.' + (svc === 'IDC' || svc === 'DEP' ? ' ' + yn(D, 'hh', 'Living in the same household', 'Not in the same household' + why(D, 'hh')) + '. Dependents: ' + B(D.dep, 'who, and the proof') + '.' : ''));
    else if (pf === 'P10') o.push('Land: ' + B(D.land, 'kanal and Khasra') + '. Girdawari Kharif 2021: ' + B(D.gd, 'entries') + '. ' + yn(D, 'per', 'Cultivated personally on 01.11.2021', 'Not cultivated personally on 01.11.2021' + why(D, 'per')) + (D.heir === 'Y' ? '; land in the father\'s name' + why(D, 'heir') : '') + '.');
    else if (pf === 'P11') o.push('Clause ' + B(D.cls, 'clause') + '. Living in J&K since ' + B(D.y1, 'year') + '; proof seen: ' + B(D.prf, 'proof of the period') + '.');
    else if (pf === 'CHR') o.push('Known locally, living in ' + v + ' since ' + B(D.since, 'year') + '. ' + yn(D, 'fir', 'An FIR, case or dispute is known locally' + why(D, 'fir'), 'No FIR, case or dispute known locally') + '. Conduct: ' + (D.cond ? lc(D.cond) + why(D, 'cond') : '[good / not good]') + '.');
    else if (pf === 'UNE') o.push(yn(D, 'job', 'Has a job' + why(D, 'job'), 'No job, government or private') + '; ' + yn(D, 'biz', 'runs a business' + why(D, 'biz'), 'no business, shop or vehicle') + '.' + (has(D.ql) ? ' Qualification: ' + D.ql + '.' : ''));
    else if (pf === 'SNC') o.push('Age ' + B(D.age, 'years') + ' years, as shown by ' + B(D.dob, 'paper') + '.');
    else if (pf === 'GEN') o.push('Caste: ' + B(D.com, 'caste') + '. ' + yn(D, 'inl', 'Covered by a reserved list' + why(D, 'inl'), 'Not in any reserved list') + '.');
    else if (pf === 'REL') o.push('Religion: ' + B(D.relg, 'religion') + '. ' + yn(D, 'conv', 'Conversion known' + why(D, 'conv'), 'No conversion') + '.');
    else if (pf === 'P9') o.push('Status: ' + B(D.stt && lc(D.stt), 'status') + '. ' + yn(D, 'mar', 'A marriage is known' + why(D, 'mar'), 'No marriage known') + '; ' + yn(D, 'coh', 'living with another person' + why(D, 'coh'), 'not living with another person as a couple') + '.');
    else if (pf === 'DOG') o.push('Dogra by the father\'s line: ' + yn(D, 'd2', 'yes', 'no' + why(D, 'd2')) + '; Dogri at home: ' + yn(D, 'd3', 'yes', 'no' + why(D, 'd3')) + '; from the Dogra belt: ' + yn(D, 'd4', 'yes', 'no' + why(D, 'd4')) + '.');
    else o.push(dot(B(D.fnd, 'what you found')));
    return o.join(' '); }
  function fig(D, X) { /* suggestion 6: a figure that differs from the application is explained in the remark */
    if (!X.claimed || !has(D.inc)) return ''; var a = Number(String(D.inc).replace(/[^0-9]/g, '')), c = Number(X.claimed); if (!a || !c || a === c) return '';
    return ' The application says ' + inr(c) + ': ' + (has(D.inc_d) ? lc(String(D.inc_d).trim().replace(/[.]+$/, '')) : '[why your figure differs]') + '.'; }
  /* 30.0: what an earlier report of this family said and this one does not, with the Patwari's reason (Daftr asks it beside the questions) */
  var FAMN = { inc: 'income', since: 'residence', land: 'land', gov: 'government employee in the family', not: 'notification of the village' };
  var famT = function (D) { var F = D.fam || {}, L = []; for (var k in F) if (F[k] && F[k].ok === 0 && has(F[k].w)) L.push(FAMN[k] + ' (' + String(F[k].t || '').trim() + '): ' + lc(String(F[k].w).trim().replace(/[.]+$/, ''))); return L.length ? ' Changed from the earlier report on this family: ' + L.join('; ') + '.' : ''; };
  function remark(svc, part, D, X) { D = D || {}; X = X || {};
    var late = X.late ? ' Delay: ' + (has(D.late) ? lc(String(D.late).trim().replace(/[.]+$/, '')) : '[reason, with dates]') + '.' : '';
    if (part === 'nt') { var how = (D.how || []).map(lc), hw = String(D.hwho || '').trim();
      return 'Report of the Patwari Halqa seen. Tested by ' + (how.length ? list(how.map(function (h) { return h === 'statement' ? 'statement of ' + (hw || '[whom]') : h === 'record' && hw && how.indexOf('statement') < 0 ? 'record (' + hw + ')' : h; })) : '[spot visit / record / statement of whom]') + ' on ' + (has(D.tdt) ? dmy(D.tdt) : '[date]') + '. ' + dot(B(D.fnd, 'what you found')) +
        ' I ' + (D.agr === 'Y' ? 'agree' : D.agr === 'N' ? 'do not agree' : '[agree / do not agree]') + ' with the Patwari because ' + (has(D.agr_w) ? lc(String(D.agr_w).trim().replace(/[.]+$/, '')) : '[reason]') + '. ' + recOf(D) + late + (X.pdf ? ' Signed report attached.' : ''); }
    if (part === 'da') return 'Papers checked: ' + B(D.pap, 'papers').replace(/[.;]+$/, '') + '. Category: ' + (NAME[svc] || svc || '[service]') + (has(D.bas) ? ', on ' + lc(String(D.bas).trim().replace(/[.]+$/, '')) : ', on [basis]') + '.' +
      (X.ph ? ' Patwari: ' + lc(B(D.phf, 'finding').replace(/[.]+$/, '')) + '.' : '') + (X.nt ? ' NT: ' + lc(B(D.ntf, 'finding').replace(/[.]+$/, '')) + '.' : '') +
      ' The ' + (X.ph || X.nt ? 'reports' : 'papers') + ' ' + (D.agr === 'Y' ? (X.ph || X.nt ? 'agree with the papers' : 'support the claim') : D.agr === 'N' ? (X.ph || X.nt ? 'do not agree with the papers' : 'do not support the claim') + (has(D.agr_w) ? ': ' + lc(String(D.agr_w).trim().replace(/[.]+$/, '')) : ': [what differs]') : '[agree / do not agree] with the papers') + '. ' + recOf(D, 1) + late;
    var r = (D.recs || []).slice(); if (has(D.recs_o)) r.push(String(D.recs_o).trim());
    /* 30.0.0 part 3 (24 Dec 2026): a report without a visit is allowed, and says so in its first words */
    return (D.went === 'N' ? 'No visit was made. Enquiry on ' : 'Field verification done on ') + (has(D.vis) ? dmy(D.vis) : '[date]') + ', ' + whom(D) + '. ' + phFacts(svc, D, X) + fig(D, X) + (r.length ? ' Records seen: ' + list(r) + '.' : '') + famT(D) + ' ' + recOf(D) + late + (X.pdf ? ' Signed report attached.' : ''); }
  /** what one answer still lacks: '' when it is complete */
  function lack(x, D) { if (x.opt || (x.show && !x.show(D))) return ''; var v = D[x.k];
    if (x.t === 'chips' || x.t === 'who') return (v || []).length || has(D[x.k + '_o']) ? '' : x.l;
    if (x.t === 'rec') return !D.rec ? x.l : D.rec === 'N' && !has(D.rec_w) ? 'Why not recommended' : '';
    if (!has(v)) return x.l;
    if (x.t === 'yn' && (v === x.bad || x.both) && !has(D[x.k + '_w']) && x.why) return x.why.replace(/\.$/, '');
    if (x.t === 'yn' && v !== x.bad && !x.both && x.good && !has(D[x.k + '_g'])) return x.good.replace(/\.$/, '');   // e.g. the notification's entry No., which the remark cites
    if (x.src && !has(D[x.k + '_s'])) return x.srcl || 'Source of the income';
    if (x.t === 'date' && v > new Date(Date.now() + 19800000).toISOString().slice(0, 10)) return x.l + ': not a future date';
    if (x.t === 'yr' && !/^(19|20)\d\d$/.test(String(v).trim())) return x.l + ': a year like 2005';
    return ''; }
  /** what is left: each required answer, the blanks, and the checks Daftr makes before signing */
  function left(svc, part, D, X) { D = D || {}; X = X || {}; var Q = qs(svc, part, X), out = [];
    Q.forEach(function (x) { var w = lack(x, D); if (w) out.push(w); });
    if (part === 'ph' && X.claimed && has(D.inc) && Number(String(D.inc).replace(/[^0-9]/g, '')) !== Number(X.claimed) && !has(D.inc_d)) out.push('Why your income differs from the application\'s');
    if (part === 'nt' && has(D.fnd) && X.phText && sim(D.fnd, X.phText) >= 0.6) out.push('What you found is the Patwari\'s remark: write what you checked yourself');
    var t = remark(svc, part, D, X), b = t.match(/\[[^\]]{2,60}\]/g); if (b && !out.length) out.push('Blanks left: ' + b.slice(0, 3).join(', '));
    if (/subject\s+to/i.test(t)) out.push('Do not recommend "subject to" a paper: get the paper first');
    return out; }
  /* the same comparison as the server (pnl27Sim_): how much of the shorter text is in the other, by shingles of 3 words */
  function sim(a, b) { var w = function (s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean); }, A = w(a), Bw = w(b); if (A.length < 6 || Bw.length < 6) return 0;
    var sh = function (W) { var S = {}; for (var i = 0; i + 2 < W.length; i++) S[W[i] + ' ' + W[i + 1] + ' ' + W[i + 2]] = 1; return S; }, X = sh(A), Y = sh(Bw), kx = Object.keys(X), ky = Object.keys(Y), n = 0; kx.forEach(function (k) { if (Y[k]) n++; });
    return n / Math.max(1, Math.min(kx.length, ky.length)); }
  /** the rows of the signed PDF: each question with its answer, in plain words */
  function rows(svc, part, D, X) { D = D || {}; X = X || {}; var out = []; if (part === 'ph' && D.went === 'N') out.push(['Visit', 'No visit was made']);
    qs(svc, part, X).forEach(function (x) { var v = D[x.k]; if (x.t === 'chips' || x.t === 'who') { var L = (v || []).slice(); if (has(D[x.k + '_o'])) L.push(D[x.k + '_o']); if (!L.length) return; v = L.join(', '); }
      else if (x.t === 'rec') v = D.rec === 'R' ? 'Recommended' : D.rec === 'N' ? 'Not recommended' + (has(D.rec_w) ? ': ' + D.rec_w : '') : '';
      else if (x.t === 'yn') v = (v === 'Y' ? 'Yes' : v === 'N' ? 'No' : '') + (has(D[x.k + '_w']) ? ': ' + D[x.k + '_w'] : '') + (has(D[x.k + '_g']) ? ' (' + D[x.k + '_g'] + ')' : '');
      else if (x.t === 'date') v = dmy(v); else if (x.t === 'rs' && has(v)) v = inr(v) + (has(D[x.k + '_s']) ? '; ' + D[x.k + '_s'] : '');
      else if (has(v) && has(D[x.k + '_s'])) v = v + '; ' + D[x.k + '_s'];
      if (has(v)) out.push([x.l.replace(/\?$/, ''), String(v)]); });
    if (has(D.inc_d)) out.push(['Why the income differs from the application', D.inc_d]); return out; }
  /* a fault as one line: its check's name, unless the sentence already starts with it ("Copied from an earlier official on the file: Copied from the Patwari's remark") */
  function ft(f) { var w = String(f && f.w || ''), t = String(f && f.text || ''); return !w ? t : !t ? w : t.split(' ')[0].toLowerCase() === w.split(' ')[0].toLowerCase() ? t : w + ': ' + t; }
  G.RR29Q = { qs: qs, lack: lack, remark: remark, left: left, rows: rows, sim: sim, name: function (s) { return NAME[s] || s || ''; }, pf: pfOf, WHOM: WHOM, dmy: dmy, inr: inr, ft: ft };
})(typeof window !== 'undefined' ? window : globalThis);

/* 30.0 Revenue Plus, one file: what its page says, what does not agree in it, and the words for its boxes. One copy for the panel, the
 * reader and Daftr's own pages. Pushpak's rules (1 Jan 2027): a fard goes with a tatima; joint and unpartitioned land needs the written
 * consent of every co-sharer; missing consent is returned once, then rejected. A fard's "Send Back to User" has no box to write in: a reason
 * from the menu and tick marks only. The boxes for remarks take only the signs - , and / so no full stop is ever written there. */
(function (W) {
  var tx = function (e) { return e ? String(e.value != null && /^(INPUT|TEXTAREA)$/.test(e.tagName) ? e.value : e.textContent || '').replace(/\s+/g, ' ').trim() : ''; };
  var WHY = [['5', 'Area Mismatch'], ['7', 'Entitlement under probe'], ['13', 'Insufficient Documents'], ['12', 'Parcels not on latha'], ['11', 'Pending CLU'], ['6', 'Photoshopped Geotagged picture'], ['9', 'Power of Attorney without probate'], ['3', 'Revenue or Civil Court Stay'], ['4', 'Spot and record mismatch'], ['10', 'Violation of Ribbon Development Act'], ['1', 'Without Entitlement'], ['2', 'Without Possession']];
  var TICK = [['con', 'Consent of cosharers(if applicable)'], ['gir', 'Copy of Girdawari'], ['jam', 'Copy of Jamabandi'], ['mut', 'Copy of Mutation'], ['pho', 'Geotagged photo of Vendor and Vendee'], ['deed', 'Previous sale deed(if applicable)'], ['skt', 'Rough Sketch']];
  var RET = /^(area mismatch|entitlement of|insufficient documents|parcels|pending clu|photoshopped|power of attorney|revenue\s*\/?\s*civil|spot and record|violation of|without entitlement|without possession)/i;
  var MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 }, p2 = function (n) { return (n < 10 ? '0' : '') + Number(n); };
  /** "Oct 31 2026 8:21AM", "31/10/2026 08:21:00 AM", "30 Jul 1993" as 2026-10-31 08:21 */
  function date(s) { s = String(s || '').replace(/\s+/g, ' ').trim(); var m, y, mo, d;
    if ((m = /^([A-Za-z]{3})[a-z]*\.? (\d{1,2}),? (\d{4})/.exec(s))) { mo = MON[m[1].toLowerCase()]; d = m[2]; y = m[3]; }
    else if ((m = /^(\d{1,2})[ -\/]([A-Za-z]{3})[a-z]*[ -\/,]+(\d{4})/.exec(s))) { mo = MON[m[2].toLowerCase()]; d = m[1]; y = m[3]; }
    else if ((m = /^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})/.exec(s))) { d = m[1]; mo = m[2]; y = m[3]; } else if ((m = /^(\d{4})-(\d\d)-(\d\d)/.exec(s))) { y = m[1]; mo = m[2]; d = m[3]; }
    if (!y || !mo || mo > 12) return ''; var o = y + '-' + p2(mo) + '-' + p2(d), t = /(\d{1,2}):(\d\d)(?::\d\d)?\s*([AP]M)?/i.exec(s.slice(m[0].length)); if (t) { var h = Number(t[1]); if (t[3]) h = h % 12 + (/p/i.test(t[3]) ? 12 : 0); o += ' ' + p2(h) + ':' + t[2]; } return o; }
  /** whose login: TEHKASTIGARH, Tehsildar Kastigarh, PTDHANDHAL, PATWARI, Girdawar Kastigarh, Naib Tehsildar Top Neel */
  function who(s) { s = String(s || '').toLowerCase().replace(/[^a-z]/g, ''); return !s ? '' : /naib|^nt/.test(s) ? 'nt' : /gird|kanungo|qanungo|^gq|^kgo/.test(s) ? 'gq' : /patw|^pt|^ph/.test(s) ? 'ph' : /^teh|tehsildar/.test(s) ? 'teh' : /user|applicant|citizen|vendor/.test(s) ? 'app' : ''; }
  /** the movement table, whatever its columns are called: the date is the cell that is a date, the first login is who did it, the rest is the remark.
   *  (The portal heads the remark's column "Pending With" on one page and "Action" on another.) */
  function moves(t) { var out = []; if (!t) return out; [].slice.call(t.rows, 1).forEach(function (r) { var c = r.cells; if (!c || c.length < 3 || r.querySelector('table') || r.querySelector('th')) return; var L = [].map.call(c, tx), o = { id: L[0], by: '', t: '', at: '' }, rest = [];
      L.slice(1).forEach(function (v) { if (!v) return; if (!o.at && date(v) && v.length < 32) o.at = date(v); else if (!o.by && who(v) && v.length < 60) o.by = v; else rest.push(v); }); if (!o.by && rest.length > 1) o.by = rest.shift(); o.t = rest.join(', ').slice(0, 400); if (o.by || o.t) out.push(o); }); return out; }
  /** the portal writes "Report Pending" where an official has said nothing yet: that is no remark */
  function rem(s) { return /^\s*reports?\s+(is\s+)?pending\W*$/i.test(s || '') ? '' : s || ''; }
  /** the file page as plain facts. Never the Aadhaar number, a mobile or an email. */
  function read(D) { var q = function (k) { return D.querySelector('[id$="_' + k + '"]') || D.querySelector('[name$="$' + k + '"]'); }, v = function (k, n) { return tx(q(k)).slice(0, n || 160); }, no = v('txtApplicationNo', 40); if (!no) return null;
    var P = { no: no, svc: v('txtService'), n: v('txtApplicantName'), v: v('txtVillage'), kw: v('txtKhewat'), kt: v('txtKhata'), kh: v('txtKhasra'), ot: v('txtOwnershipType'), oc: v('txtOwnersCount', 10), op: v('txtOwnershipPercentage', 10), ur: v('txtUserRemarks', 400), vn: v('txtVendee'), vp: v('txtParentageVendee'), vo: v('txtOccupationVendee'), vl: v('txtLandInVillage', 40), vu: v('txtLandInUT', 40) };
    P.mv = moves(D.querySelector('table[id$="GridViewMembersRemarks"]'));
    P.hist = [].map.call(D.querySelectorAll('[id*="GridViewModal_lblAppNo_"]'), function (e) { var k = e.id.split('_').pop(), g = function (n) { return tx(D.querySelector('[id$="GridViewModal_' + n + '_' + k + '"]')); }; return { a: tx(e), n: g('lblApplicantName').slice(0, 80), d: date(g('lblIssueDate')) }; }).slice(0, 20);
    if (q('lblKhasraNorth') || q('lblOwnershipTypeByTehsildar')) { var S = ['North', 'East', 'South', 'West'];
      P.p = { of: v('lblFardIssuedOfByPatwari'), kn: S.map(function (x) { return v('lblKhasra' + x, 60); }), on: S.map(function (x) { return v('lblOwner' + x, 80); }), kw: v('lblKhewat'), kt: v('lblKahta'), kh: v('lblKhasra'), k: v('lblKanal', 12), m: v('lblMarls', 12), sq: v('lblsqft', 12), ot: v('lblOwnershipTypeByTehsildar') || v('lblOwnerShipTpe'), nm: v('lblOwnerNameFullDes', 300), cu: v('lblCultivatorNameFullDes', 300), rec: v('LblOwnershipDetailPerKhewat', 400),
        skw: v('lblTotalShareKewat', 40), akw: v('lblAreaAlienatedKewat', 40), skh: v('lblTotalShareKhasra', 40), akh: v('lblAreaAlienatedKhasra', 40), pos: v('lblIsInpossession', 20), enc: v('lblEncroachedLand', 20), con: v('lblConsentforAlienation', 20), dis: v('lblanyDisputeOnLand', 20), mp: v('lblunderMasterPlan', 20), ves: v('lblVested', 20), ros: v('lblunderRoshniScheme', 20), laq: v('lblunderLandAcquisitionAct', 20), mor: v('lblmortgagedorLease', 20), fit: v('lblFitForAlienation', 20), vac: v('lblVacantBuiltUp', 40), dur: v('lblDurationofpossession', 40), la: v('lblLat', 20), ln: v('lblLong', 20), soil: v('lblTxtSoilRecordJamabandi', 40), src: v('lblTxtSourceofTatima', 80), br: v('lblBriefSummary', 800), bar: v('lblbarredTypeStr', 200), rem: rem(v('lblPatwariRemarks', 800)) };
      P.gq = rem(v('lblGirdwarRemarks', 800)); P.nt = rem(v('lblNaibTehsildarRemarks', 800)); var any = ['of', 'kh', 'k', 'm', 'ot', 'nm', 'rec', 'rem', 'br'].some(function (k) { return P.p[k]; }); if (!any) delete P.p; }
    P.docs = []; [].forEach.call(D.querySelectorAll('a[id*="LinkButton"]'), function (a) { if (!/view uploaded|view document/i.test(tx(a))) return; var l = labelOf(a); if (l) P.docs.push(l.slice(0, 80)); });
    P.mut = [].slice.call((D.querySelector('table[id$="GridMutationFinal"]') || { rows: [] }).rows, 1).map(function (r) { var c = [].map.call(r.cells, tx); return c.length < 10 ? null : { n: c[2], d: date(c[3]), t: c[4], a: c[5].slice(0, 80), b: c[6].slice(0, 80) }; }).filter(Boolean).slice(0, 20);
    return P; }
  /** the words before a "View Uploaded Document" link */
  function labelOf(a) { var b = a.closest('[class*="col-"]') || a.parentElement, p = b && b.previousElementSibling; for (var i = 0; p && i < 2 && !tx(p); i++) p = p.previousElementSibling; return tx(p).replace(/[:\s]+$/, ''); }
  /** "7 kanal 2 marla", "2K-4M", "6 Kanal" in marla */
  function marla(s) { s = String(s || '').toLowerCase(); var k = /([\d.]+)\s*(?:k\b|kanal)/.exec(s), m = /([\d.]+)\s*(?:m\b|marla)/.exec(s); return k || m ? Number((k || [0, 0])[1]) * 20 + Number((m || [0, 0])[1]) : null; }
  var N = function (s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }, yes = function (s) { return /^\s*(y|yes|haan)\b/i.test(s || ''); }, self = function (s) { return /self|applicant|khud/i.test(s || ''); }, D_ = function (d) { return d ? String(d).slice(0, 10).split('-').reverse().join('-') : ''; };
  var near = function (a, b) { var f = function (s) { return String(s || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean); }, x = f(a), y = f(b); if (x.length < 5 || y.length < 5) return 0; var h = {}; y.forEach(function (w) { h[w] = 1; }); return x.filter(function (w) { return h[w]; }).length / Math.max(x.length, y.length); };
  /** the returns to the applicant, from the Tehsildar's own lines in the movement */
  function rets(mv) { return (mv || []).filter(function (m) { return who(m.by) === 'teh' && RET.test(m.t); }).map(function (m) { return { d: String(m.at).slice(0, 10), t: m.t, con: /consent/i.test(m.t) }; }); }
  /** who holds it now: what was done after the Tehsildar last sent it to the field. pg: the page's facts if read, { at, p the Patwari's report
   *  stands on it, gq, nt }. The Patwari's report on a fard adds no line to the movement (seen 2 Jan 2027), and the page drops the report when
   *  the Tehsildar sends the file back to the Patwari: so the report on the page decides, else a line of the Patwari */
  function at(mv, fard, pg) { var L = (mv || []).slice(), i = -1; if (!L.length) return ''; L.forEach(function (m, n) { if (who(m.by) === 'teh' && !RET.test(m.t)) i = n; }); var last = L[L.length - 1]; if (who(last.by) === 'teh' && RET.test(last.t)) return 'app'; var A = L.slice(i + 1).map(function (m) { return who(m.by); });
    var t = String(last.at), seen = pg && pg.at && pg.at >= t; if (A.indexOf('ph') < 0 && !(fard && seen && pg.p)) return 'ph'; if (!fard) return 'teh'; var g = A.indexOf('gq') >= 0 || (seen && rem(pg.gq)), n = A.indexOf('nt') >= 0 || (seen && rem(pg.nt)); return !seen && A.indexOf('gq') < 0 && A.indexOf('nt') < 0 ? 'nt' : !g ? 'gq' : !n ? 'nt' : 'teh'; }
  /** is the land joint? what the Patwari chose, or the record's "etc" */
  function joint(P) { var p = P && P.p; if (!p) return null; return /share/i.test(p.ot) || /\b(etc|and others|vagairah|wagera)\b/i.test(p.rec) ? 1 : 0; }
  /** what does not agree: k, b 1 to be corrected, 0 to be looked at, t the fault, s the facts, w who can put it right (ph, app), r words for the box */
  function check(P, x) { var O = [], p = P && P.p, add = function (k, b, t, s, w, r) { O.push({ k: k, b: b, t: t, s: s || '', w: w || 'ph', r: r || '' }); }; x = x || {}; if (!P) return O; var per = /perusal|self use|own use/i.test(x.purpose || (p && p.of) || ''), dt = x.td || '';
    if (p) { var j = joint(P), one = /sole|owner/i.test(P.ot) && Number(P.oc) === 1 && !/share/i.test(P.ot);
      if (j && !per) { if (!yes(p.con)) add('con', 1, 'Consent of the co-sharers is missing', 'The land is joint. The Patwari says consent is not given.', 'app', 'consent of co-sharers'); else add('con', 0, 'Joint land: see whose consent is uploaded', 'The Patwari says consent is given. Every co-sharer must have signed. Look in the supporting documents.'); }
      if (j && one) add('own', 0, 'The applicant wrote one owner, the record shows co-sharers', p.rec.slice(0, 120));
      var bl = ['North', 'East', 'South', 'West'].filter(function (d, i) { return !p.kn[i] && !p.on[i]; }); if (bl.length) add('side', 1, bl.join(', ') + (bl.length > 1 ? ' boundaries are' : ' boundary is') + ' blank', 'All four sides, as in the tatima', 'ph', 'boundary on ' + bl.join(', '));
      var sf = p.on.filter(self).length; if (!bl.length && sf >= 3) add('side', 0, sf === 4 ? 'All four sides show the applicant\'s own land' : 'Three sides show the applicant\'s own land', 'Compare the boundaries with the tatima.' + (j ? ' The land is joint, so the neighbours can be co-sharers.' : ''));
      var la = Number(p.la), ln = Number(p.ln), dum = !la || !ln || (Math.round(la) === la && Math.round(ln) === ln); if (!per) { if (dum) add('geo', 1, p.la ? 'The place is not real: ' + p.la + ', ' + p.ln : 'The place of the spot is blank', 'The coordinates must be those of the land', 'ph', 'true coordinates of the spot'); else if (x.geo && x.geo.known && !x.geo.inside) add('geo', 1, 'The place is not in ' + (x.geo.village || P.v), p.la + ', ' + p.ln + ' is in ' + x.geo.where, 'ph', 'coordinates of the spot, those given are outside the village'); }
      if (P.kh && p.kh && N(P.kh) !== N(p.kh)) add('kh', 1, 'The khasra does not match', 'Applied for ' + P.kh + ', reported on ' + p.kh, 'ph', 'khasra number, applied ' + P.kh + ' and reported ' + p.kh);
      var w = marla(p.skw), s = marla(p.skh), a = (Number(p.k) || 0) * 20 + (Number(p.m) || 0) + (Number(p.sq) || 0) / 272.25;
      if (w != null && s != null && w < s) add('shr', 1, 'The shares do not add up', 'Share in the khewat ' + p.skw + ', in the khasra alone ' + p.skh, 'ph', 'share in khewat ' + p.skw + ' is less than share in khasra ' + p.skh);
      if (a && s != null && a > s + .01) add('area', 1, 'The area is more than the applicant\'s share', 'Asked for ' + p.k + ' kanal ' + p.m + ' marla, share in the khasra ' + p.skh, 'ph', 'area applied is more than the share in the khasra'); if (!a && !per) add('area', 1, 'The area is blank', '', 'ph', 'area of the land');
      if (p.pos && !yes(p.pos)) add('pos', 1, 'The applicant is not in possession', 'As reported by the Patwari', 'app', 'applicant is not in possession');
      [['dis', 'A court case is reported on this land'], ['enc', 'Encroachment on State or common land is reported'], ['laq', 'The land is under acquisition'], ['mor', 'The land is mortgaged or on lease'], ['ros', 'Reported as State land or Roshni land'], ['ves', 'Ownership came under the Act of 2001']].forEach(function (c) { if (yes(p[c[0]])) add(c[0], c[0] === 'ves' ? 0 : 1, c[1], 'As reported by the Patwari. Read the record before you decide.', 'app', c[1].toLowerCase()); });
      if (p.bar && !/^(none|no|nil|na|n\/a|not applicable)$/i.test(p.bar.trim())) add('bar', 1, 'A bar on transfer is reported', p.bar.slice(0, 160), 'app', 'bar on transfer reported, ' + p.bar.slice(0, 80)); if (/^\s*no\b/i.test(p.fit)) add('fit', 1, 'The Patwari says the land is not fit for transfer', '', 'app', 'land reported not fit for alienation');
      var W2 = (p.rem || p.br).trim(); if (W2.length < 25) add('wrd', 0, 'The Patwari\'s remark says almost nothing', W2 ? '"' + W2 + '"' : 'No remark', 'ph', 'report on the spot visit');
      [['gq', 'Girdawar'], ['nt', 'Naib Tehsildar']].forEach(function (c) { var t = P[c[0]]; if (!t) return; if (near(t, p.rem) > .85) add(c[0], 0, 'The ' + c[1] + ' wrote the Patwari\'s words again', 'No finding of their own'); else if (t.length < 20) add(c[0], 0, 'The ' + c[1] + ' gives no finding', '"' + t + '"'); }); }
    var h = (P.hist || []).filter(function (e) { return e.d && e.a !== P.no; }).sort(function (a, b) { return a.d < b.d ? 1 : -1; })[0]; if (h) { var days = dt ? Math.round((Date.parse(dt) - Date.parse(h.d)) / 864e5) : 0; add('old', 0, 'A fard was issued on this land on ' + D_(h.d), h.a + ', to ' + h.n + (days && days <= 365 ? '. Ask whether a deed was registered on it.' : '.')); }
    var dm = {}; (P.mut || []).forEach(function (m) { var n = String(Number(m.n) || m.n); if (dm[n] && dm[n] !== m.d) add('mut', 1, 'Mutation ' + n + ' carries two dates', D_(dm[n]) + ' and ' + D_(m.d), 'ph', 'date of mutation ' + n); dm[n] = dm[n] || m.d; });
    return O; }
  var safe = function (s, n) { var t = String(s || '').replace(/['’]s\b/g, '').replace(/[^A-Za-z0-9 ,\/-]/g, ' ').replace(/\s+/g, ' ').replace(/\s+,/g, ',').replace(/[ ,]+$/, '').trim(); n = n || 300; if (t.length <= n) return t; t = t.slice(0, n + 1); return t.slice(0, t.lastIndexOf(' ')).replace(/[ ,-]+$/, ''); };
  var list = function (L) { return L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1]; };
  /** the Tehsildar's words. a: who has not signed (names), ret: the earlier return, pts: what is wrong, days */
  function teh(k, a) { a = a || {}; var w = (a.who || '').trim(), P = (a.pts || []).filter(Boolean);
    if (k === 'rej') return safe(a.con ? 'Land is joint and unpartitioned, application was returned once on ' + D_(a.ret) + ' for written consent of co-sharers, consent' + (w ? ' of ' + w : '') + ' is still not on the file, tatima of a specific portion cannot be certified without consent or partition, hence rejected' : (a.ret ? 'Application was returned on ' + D_(a.ret) + ', ' : '') + list(P) + ', hence rejected');
    if (k === 'pat') return safe(a.con && !P.length ? 'Land is joint and unpartitioned, consent' + (w ? ' of ' + w : ' of all co-sharers') + ' is not on the file, obtain it or report the stand taken in writing within 2 days' : 'Please verify again and correct - ' + list(P.concat(a.con ? ['consent of co-sharers' + (w ? ', ' + w + ' has not signed' : '')] : [])) + ' - fresh report within 2 days', 300);
    return safe('Report and tatima seen, record and consent in order, fard may be issued'); }
  /** the message to the applicant: the portal itself cannot say what exactly is missing */
  function msg(o, lang) { var hi = lang === 'hi', who1 = (o.who || '').trim(), L = [], c = o.con;
    if (hi) { L.push('आपकी फ़र्द की अर्ज़ी ' + o.no + ' वापस की गई है।', ''); if (c) L.push('ज़मीन साझी है। ' + (who1 ? who1 + ' की' : 'सभी हिस्सेदारों की') + ' लिखित सहमति नहीं लगी है।'); if ((o.pts || []).length) L.push('यह भी ठीक करें:'); (o.pts || []).forEach(function (p, i) { L.push((i + 1) + '. ' + p); }); L.push('', (c ? 'सहमति लगाकर' : 'ठीक करके') + ' अर्ज़ी दोबारा भेजें।' + (c ? ' बिना सहमति के अर्ज़ी रद्द हो जाएगी।' : ''), '', 'तहसील कार्यालय ' + (o.teh || '')); }
    else if (lang === 'hl') { L.push('Aapki fard application ' + o.no + ' wapas ki gayi hai.', ''); if (c) L.push('Zameen saanjhi hai. ' + (who1 ? who1 + ' ki' : 'Sabhi hissedaaron ki') + ' likhit sehmati (consent) nahi lagi hai.'); if ((o.pts || []).length) L.push('Yeh bhi theek karein:'); (o.pts || []).forEach(function (p, i) { L.push((i + 1) + '. ' + p); }); L.push('', (c ? 'Sehmati laga kar' : 'Theek karke') + ' application dobara bhejein.' + (c ? ' Bina sehmati ke application radd ho jayegi.' : ''), '', 'Tehsil Office ' + (o.teh || '')); }
    else { L.push('Your fard application ' + o.no + ' is returned.', ''); if (c) L.push('The land is joint. The written consent of ' + (who1 || 'all co-sharers') + ' is not attached.'); if ((o.pts || []).length) L.push('Please also correct:'); (o.pts || []).forEach(function (p, i) { L.push((i + 1) + '. ' + p); }); L.push('', 'Send the application again with ' + (c ? 'the consent. Without it the application will be rejected.' : 'these corrected.'), '', 'Tehsil Office ' + (o.teh || '')); }
    return L.join('\n').trim(); }
  /** the Patwari's remark. a: ld joint|part|sole, co yes|no, ho how it stands partitioned, kh */
  function pat(a, P) { var kh = a.kh || (P && P.kh) || '', k = kh ? 'Khasra ' + kh : 'the land'; if (a.ld === 'joint' && a.co === 'no') return safe('Spot visited' + (a.vd ? ' on ' + D_(a.vd) : '') + ', land is joint and unpartitioned, tatima of a specific portion cannot be certified without consent of co-sharers or partition' + (a.who ? ', ' + a.who + ' has not signed' : ''));
    return safe('Spot visited' + (a.vd ? ' on ' + D_(a.vd) : '') + ', ' + (a.ld === 'joint' ? 'land is joint, written consent of all co-sharers is uploaded' : a.ld === 'sole' ? k + ' stands in the sole ownership of the applicant' : k + ' stands partitioned' + (a.ho === 'pvt' ? ' by private partition affirmed by the competent officer' : a.ho === 'ord' ? ' by order of the competent officer' : '') + ' and the applicant holds this portion') + ', tatima, boundaries and photo agree with the site'); }
  /** the Girdawar's and the Naib Tehsildar's remark. a: how rec|spot|ph, hw the record or the person, bad: points not right, ld, co */
  function nt(a, P, post) { var h = { rec: a.hw ? a.hw : 'the jamabandi and mutation register', spot: 'the site' + (a.hd ? ' on ' + D_(a.hd) : ''), ph: a.hw ? a.hw : 'the co-sharers' }[a.how] || '', kh = (P && P.kh) ? 'Khasra ' + P.kh : 'the land', bad = (a.bad || []).filter(Boolean);
    if (bad.length) return safe('Patwari report seen and checked with ' + h + ', not correct on - ' + list(bad) + ' - returned to the Patwari for a fresh report on these points within 2 days');
    return safe('Patwari report and tatima seen and checked with ' + h + ' - ' + (a.ld === 'joint' ? kh + ' is joint and unpartitioned, ' + (a.co === 'no' ? 'consent of all co-sharers is not on the file, fard with tatima of a specific portion is not recommended' : 'written consent of all co-sharers is on the file, fard with tatima may be issued') : a.ld === 'part' ? kh + ' stands partitioned, fard with tatima may be issued' : kh + ' is in the sole ownership of the applicant, fard with tatima may be issued')); }
  /** the other services of Revenue Plus where a remark is enough */
  var OTH = [[/encumbrance/i, 'enc', 'Record of Khasra {kh} of village {v} seen from {y}, {c}', ['y', 'c']], [/jamabandi/i, 'copy', 'Extract of jamabandi {y} for Khasra {kh}, village {v}, compared with the record and uploaded', ['y']], [/girdawari/i, 'copy', 'Extract of girdawari {y} for Khasra {kh}, village {v}, compared with the record and uploaded', ['y']], [/copy of mutation/i, 'copy', 'Copy of mutation {y}, village {v}, compared with the mutation register and uploaded', ['y']], [/chul/i, 'copy', 'Extract of chulha register for village {v} compared with the register and uploaded, members of the household as recorded', []], [/masavi|latha/i, 'copy', 'Extract of aks masavi of Khasra {kh}, village {v}, compared with the latha and uploaded', []], [/land use/i, 'clu', '', []]];
  function other(svc, a, P) { var o = OTH.filter(function (x) { return x[0].test(svc || ''); })[0]; if (!o) return ''; var c = a.c === 'none' ? 'no mortgage, charge, attachment or stay is entered' : a.ct ? 'entry found - ' + a.ct : '[what is entered]'; return safe(o[2].replace('{kh}', (a.kh || P.kh || '-')).replace('{v}', P.v || '-').replace('{y}', (a.y || '[year]')).replace('{c}', c)).replace(/\bKhasra - of\b|\bKhasra -,/g, ''); }
  var kind = function (svc) { var o = OTH.filter(function (x) { return x[0].test(svc || ''); })[0]; return /^\s*fard/i.test(svc || '') ? 'fard' : o ? o[1] : /demarcat|measurement/i.test(svc || '') ? 'dem' : /mutation/i.test(svc || '') ? 'mut' : ''; };
  return W.RPF46 = { read: read, rem: rem, moves: moves, date: date, who: who, at: at, rets: rets, joint: joint, check: check, teh: teh, msg: msg, pat: pat, nt: nt, other: other, kind: kind, safe: safe, labelOf: labelOf, WHY: WHY, TICK: TICK, RET: RET, marla: marla, D: D_ };
})(typeof window !== 'undefined' ? window : globalThis);

/* 30.0, point 5: everything uploaded on one application, gathered on the portal's own page with the official's own login and given to Daftr,
 * which makes one PDF of it with a first page (details, movement, dates, remarks). Pushpak, 1 Jan 2027: "an option in Daftr panel to download
 * everything that has been uploaded for an application ... Basically a summary of whole application, its movement, due dates".
 * "To share" leaves out Aadhaar, bank papers and identity proofs. Nothing is pressed on the portal, no copy is kept on the server. */
(function (W) {
  var tx = function (e) { return e ? String(e.textContent || e.value || '').replace(/\s+/g, ' ').trim() : ''; };
  var PRIV = /aa?dha+r|uidai|\bbank|pass\s*book|account|cheque|identity proof|id proof|pan card/i;
  var magic = function (u) { var h = function (a) { return a.every(function (v, i) { return u[i] === v; }); }; return h([0x25, 0x50, 0x44, 0x46]) ? 'application/pdf' : h([0xFF, 0xD8, 0xFF]) ? 'image/jpeg' : h([0x89, 0x50, 0x4E, 0x47]) ? 'image/png' : h([0x47, 0x49, 0x46]) ? 'image/gif' : ''; };
  var b64 = function (u) { var s = '', C = 0x8000; for (var i = 0; i < u.length; i += C) s += String.fromCharCode.apply(null, u.subarray(i, i + C)); return btoa(s); };
  var un64 = function (s) { var b = atob(s.replace(/\s+/g, '')), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  function get(m, u, body, hd) { var h = Object.assign({}, hd || {}); if (body != null) h['Content-Type'] = 'application/x-www-form-urlencoded; charset=UTF-8'; return fetch(u, { method: m, body: body == null ? undefined : body, headers: h, credentials: 'include' }).then(function (r) { return r.arrayBuffer().then(function (b) { return { ok: r.ok, st: r.status, b: new Uint8Array(b), url: r.url || u }; }); }); }
  /** the answer itself, or the paper its page holds. had: addresses that stood on the page before the tap (another document's) */
  async function paper(x, had, hd, again) { var t = magic(x.b); if (t) return { u: x.b, t: t }; if (!x.ok) throw new Error('the portal answered ' + x.st); var s = new TextDecoder('utf-8').decode(x.b.slice(0, 4000000)), d = /data:(application\/pdf|image\/(?:png|jpe?g|gif));base64,([A-Za-z0-9+\/=\s]{200,})/i.exec(s); if (/type=["']password["']/i.test(s)) throw new Error('the login has ended'); if (d && had.indexOf(d[2].slice(0, 200)) < 0) return { u: un64(d[2]), t: d[1].toLowerCase() }; if (again) return null;
    var re = /<(iframe|embed|object|img)\b[^>]*?\b(src|data)\s*=\s*["']([^"']+)["']|window\.open\(\s*['"]([^'"]+)['"]/gi, m; while ((m = re.exec(s))) { var raw = m[3] || m[4] || '', v = raw.replace(/&amp;/g, '&'); if (!v || /^(javascript|#|data:|about:)/i.test(v) || /\.(css|js|ico|svg)(\?|$)|login|logout|default\.aspx/i.test(v) || (/^img$/i.test(m[1] || '') && !/\.(ashx|do)(\?|$)/i.test(v))) continue; if (had.indexOf(raw) >= 0 || had.indexOf(v) >= 0) continue; var a; try { a = new URL(v, x.url); } catch (e) { continue; } if (a.host !== location.host) continue; var r = await paper(await get('GET', a.href, null, hd), had, hd, 1); if (r) return r; }
    return null; }
  /** a large photo is made smaller, so that the whole file can be sent */
  function small(u, t) { if (t === 'application/pdf' || (u.length < 700000 && t !== 'image/gif')) return Promise.resolve({ u: u, t: t }); return new Promise(function (res) { var I = new Image(), url = URL.createObjectURL(new Blob([u], { type: t })); I.onload = function () { try { var k = Math.min(1, 1700 / Math.max(I.width, I.height)), c = document.createElement('canvas'); c.width = Math.round(I.width * k); c.height = Math.round(I.height * k); var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(I, 0, 0, c.width, c.height); var v = un64(c.toDataURL('image/jpeg', .74).split(',')[1]); URL.revokeObjectURL(url); res(v.length < u.length || t === 'image/gif' ? { u: v, t: 'image/jpeg' } : { u: u, t: t }); } catch (e) { res({ u: u, t: t }); } }; I.onerror = function () { res({ u: u, t: t }); }; I.src = url; }); }
  /* ---- Revenue Plus: the links of the open page, each asked with the page's own form ---- */
  function rpList() { var L = []; [].forEach.call(document.querySelectorAll('a[id*="LinkButton"],a[id*="lbtnDownload"],a[id*="lblFardPreview"]'), function (a) { var w = tx(a); if (!/^(view|preview|download)\b[a-z ]{0,30}\b(documents?|certificate|fard|report|sketch)$/i.test(w) || /previously/i.test(w)) return; var m = /__doPostBack\(\s*['"]([^'"]*)['"]\s*,\s*['"]([^'"]*)['"]/.exec(a.getAttribute('href') || ''), all = /^download uploaded/i.test(w), n = all ? 'All uploaded documents' : /fard/i.test(w) ? 'Draft of the fard' : (W.RPF46 && W.RPF46.labelOf(a)) || w; if (!m) return;
      L.push({ n: n.slice(0, 90), all: all, go: function () { var f = a.closest('form') || document.forms[0], fd = new FormData(f), p = new URLSearchParams(); fd.forEach(function (v, k) { if (typeof v === 'string') p.append(k, v); }); p.set('__EVENTTARGET', m[1]); p.set('__EVENTARGUMENT', m[2]); return get('POST', f.action || location.href, p.toString()); } }); });
    return L.some(function (x) { return !x.all; }) ? L.filter(function (x) { return !x.all; }) : L; }
  /* ---- JanSugam: the application's annexures and the PDFs of the officials' stages; P: [{ who, html }] ---- */
  function jsList(P, tok) { var L = [], seen = {}, hd = { 'X-Requested-With': 'XMLHttpRequest', OWASP_CSRFTOKEN: tok }, go = function (u, p) { return function () { var b = new URLSearchParams(p); b.set('OWASP_CSRFTOKEN', tok); return get('POST', u, b.toString(), hd); }; };
    P.forEach(function (pg) { var d = new DOMParser().parseFromString(pg.html, 'text/html'), sv = /viewUploadedDoc\.do[^;]*?serviceId=(\d+)&(?:amp;)?appId=(\d+)/.exec(pg.html) || [];
      [].forEach.call(d.querySelectorAll('[onclick*="viewRepositoryDocByToken"],[onclick*="viewUploadedDoc"],[href*="viewRepositoryDocByToken"],[href*="viewUploadedDoc"]'), function (e) { var o = (e.getAttribute('onclick') || '') + ' ' + (e.getAttribute('href') || ''), m = /(viewRepositoryDocByToken|viewUploadedDoc|viewUploadedDocument)\(\s*['"]([^'"]+)['"]\s*(?:,\s*['"]([^'"]*)['"])?/.exec(o); if (!m || seen[m[2]]) return; seen[m[2]] = 1; var w = tx(e), lb = e.closest('.tdata,.trow,tr'), l = lb && lb.querySelector('label.lbl,td'); if (/^(view|download|)$/i.test(w) && l && !l.contains(e)) w = tx(l); w = (w.replace(/[*:]+\s*$/, '').replace(/\s*\(PDF Format\)/i, '') || m[3] || 'Document').slice(0, 80);
        L.push({ n: pg.who ? pg.who + ': ' + w : w, go: m[1] === 'viewRepositoryDocByToken' ? go('viewDocument.do', { token: m[2] }) : m[1] === 'viewUploadedDoc' ? go('viewUploadedDoc.do', { token: m[2], fileName: m[3] || '', serviceId: sv[1] || '', appId: sv[2] || '' }) : go('viewActionEnclosureImage.do', { actionEnclId: m[2] }) }); });
      /* 30.2.1 a link to a document that Daftr does not know is named, never passed over */
      [].forEach.call(d.querySelectorAll('[onclick],a[href^="javascript"]'), function (e) { var o = (e.getAttribute('onclick') || '') + ' ' + (e.getAttribute('href') || ''), m = /\b((?:view|show|open|download)\w*(?:doc|enclos|annex|attach)\w*)\s*\(/i.exec(o); if (!m || /^(viewRepositoryDocByToken|viewUploadedDoc|viewUploadedDocument|viewEsignedDocument|viewHelpDoc)$/.test(m[1]) || seen[o]) return; seen[o] = 1; var w = tx(e).slice(0, 80) || 'Document'; L.push({ n: pg.who ? pg.who + ': ' + w : w, go: function () { return Promise.reject(new Error('a kind of link Daftr does not know yet (' + m[1].slice(0, 30) + ')')); } }); }); }); return L; }
  W.__daftrWholeHas = function (html) { return jsList([{ who: '', html: html }], '').length > 0; };
  /** o: { portal, app, all 1 with Aadhaar and bank, sum the first page's facts, pages and tok (JanSugam), say(text), open(args) } */
  W.__daftrWhole = async function (o) { var L = o.portal === 'rp' ? rpList() : jsList(o.pages || [], o.tok || ''), D = [], no = (o.no || []).slice(), had = '', tot = 0, MAX = 30000000; try { had = document.documentElement.innerHTML; } catch (e) {} if (o.portal === 'rp' && !L.length) throw new Error('Daftr found no document on this page. Open the application itself, then tap it again. No PDF was made.'); var hd = o.portal === 'js' ? { 'X-Requested-With': 'XMLHttpRequest', OWASP_CSRFTOKEN: o.tok || '' } : {};
    for (var i = 0; i < L.length; i++) { var x = L[i]; if (!o.all && PRIV.test(x.n)) { no.push([x.n, 'left out, private']); continue; } o.say((i + 1) + ' of ' + L.length + ': ' + x.n); try { var r = await paper(await x.go(), had, hd); if (!r) { no.push([x.n, 'not uploaded, or not a PDF or a photo']); continue; } var s = await small(r.u, r.t); if (tot + s.u.length > MAX || s.u.length > 11000000) { no.push([x.n, 'too big, ' + Math.round(s.u.length / 1e6) + ' MB']); continue; } tot += s.u.length; D.push({ n: x.n, t: s.t, u: s.u }); } catch (e) { no.push([x.n, String(e && e.message || e).slice(0, 80)]); if (/login has ended/.test(String(e && e.message))) throw new Error('Your login on the portal has ended. Log in again, then tap it again.'); } }
    o.say('Giving ' + D.length + ' documents to Daftr'); var id = Math.random().toString(36).slice(2), B = [[]], z = 0; D.forEach(function (d) { if (z && z + d.u.length > 9000000) { B.push([]); z = 0; } z += d.u.length; B[B.length - 1].push({ n: d.n, t: d.t, b: b64(d.u) }); });
    for (var k = 0; k < B.length; k++) await o.open({ from: o.portal, whole: { id: id, i: k, of: B.length, docs: B[k], sum: k ? null : o.sum, no: k ? null : no, app: o.app, all: o.all ? 1 : 0 } }); return { n: D.length, no: no }; };
})(window);

/* 27.0.0 The Daftr panel, on the portal page itself (his FREEZE 19 Dec 2026, 12:48 PM IST; boards 16-27).
 * "Daftr will augment service delivery on the actual govt portals": a remark is written once, in the portal's own box.
 * The same file runs in the Daftr app (after portal.js) and in the Daftr extension on the office computers (pnl.js).
 * daftrPanel(T) gets its transport: T.srv(op, body) asks Daftr's server with the panel's own key (kept by the app or the
 * extension, never on this page); T.paper(app) gets the Patwari's Daftr paper (app only); T.open(route, args) opens Daftr.
 * It shows: the strip (service, holder, PSGA day, step, flags) on every file; drafts the Tehsildar approved, typed into
 * the portal's own box; the copy guard; the certificate details check; the Tehsildar's scrutiny; the bulk page match;
 * after Submit, where the file went and the next file. It never presses Submit, Forward, Issue or Sign. */
function daftrPanel(T) {
  'use strict';
  if (!T || window.__daftrPnl || window !== window.top) return; window.__daftrPnl = 1;
  var HOST = location.hostname, PORTAL = { 'jansugam.jk.gov.in': 'js', 'revenue.jk.gov.in': 'rp', 'aas.jk.gov.in': 'aas', 'rccms.jk.gov.in': 'rc' }[HOST] || '';
  /* 29.8.2 (21 Dec 2026): JanSugam's page on the phone has some boxes (the task box) with a name but no id: found by id, else by name */
  var byIN = function (doc, k) { return doc.getElementById(k) || doc.querySelector('[name="' + k + '"]'); }, svcSel = function (doc) { return doc.getElementById('serviceList') || doc.querySelector('select[name="spdv_service_name"]'); };
  if (!PORTAL) return;
  /* 29.9.0 the guided mapping round: the page mapper (pmap.js) names each page by what the panel makes of it, and its certificate */
  T.kind = function () { try { return kind(); } catch (e) { return ''; } };
  T.code = function () { try { return String(appOnPage() || '').split('/')[0].split('-').pop().toUpperCase().replace(/[^A-Z]/g, ''); } catch (e) { return ''; } };
  var PNAME = { js: 'JanSugam', rp: 'Revenue Plus', aas: 'Auto Appeals', rc: 'RCCMS' }[PORTAL];
  var NAVY = '#02414a', SAFF = '#ffc93c', GREEN = '#15803D', AMBER = '#B45309', RED = '#B91C1C';
  var REF = /JK-[A-Z]{2,6}-[A-Z0-9]{2,8}\/\d{4}\/\d{3,9}/g;

  /* ---------- small helpers ---------- */
  var txt = function (n) { return n ? String(n.textContent || '').replace(/\s+/g, ' ').trim() : ''; };
  var vis = function (el) { if (!el || el.disabled || el.type === 'hidden') return false; var r = el.getClientRects(); if (!r.length) return false; var s = getComputedStyle(el); return s.visibility !== 'hidden' && s.display !== 'none'; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var norm = function (s) { return String(s || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase(); };
  var digits = function (s) { var x = String(s == null ? '' : s).replace(/[^0-9.]/g, ''); return x ? Math.round(Number(x)) : null; };
  var inr = function (n) { return 'Rs ' + Number(n).toLocaleString('en-IN'); };
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var hm = function () { var d = new Date(); var h = d.getHours(), m = d.getMinutes(); return (h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m + (h < 12 ? ' AM' : ' PM'); };
  function setVal(el, v) { var p = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype, d = Object.getOwnPropertyDescriptor(p, 'value'); if (d && d.set) d.set.call(el, v); else el.value = v; ['input', 'change', 'keyup', 'blur'].forEach(function (t) { el.dispatchEvent(new Event(t, { bubbles: true })); }); }
  function mark(el, c) { if (!el) return; el.style.outline = '3px solid ' + c; el.style.outlineOffset = '2px'; }
  function labels() { var M = []; [].slice.call(document.querySelectorAll('label[for]')).forEach(function (l) { var el = document.getElementById(l.getAttribute('for')); if (!el || el === l || el.tagName === 'LABEL') return; var t = txt(l).replace(/\*/g, '').trim(); if (t) M.push({ t: t, el: el }); }); return M; }
  function byLabel(re, kind) { var M = labels(); for (var i = 0; i < M.length; i++) { var e = M[i].el; if (!re.test(M[i].t)) continue; if (kind === 'area' && e.tagName !== 'TEXTAREA') continue; if (kind === 'input' && (e.tagName !== 'INPUT' || /^(file|radio|checkbox|hidden)$/.test(e.type))) continue; return M[i]; } return null; }
  function sim(a, b) {   // how much of the shorter remark is in the other (shingles of 3 words), as on the server
    var w = function (s) { return String(s || '').toLowerCase().replace(/^\s*(sir|madam|respected sir)[\s,.:-]+/i, '').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean).map(function (x) { return x.replace(/our$/, 'or'); }); };
    var A = w(a), B = w(b); if (A.length < 6 || B.length < 6) return 0; var sh = function (W) { var S = {}; for (var i = 0; i + 2 < W.length; i++) S[W[i] + ' ' + W[i + 1] + ' ' + W[i + 2]] = 1; return S; };
    var X = sh(A), Y = sh(B), kx = Object.keys(X), ky = Object.keys(Y), n = 0; kx.forEach(function (k) { if (Y[k]) n++; }); return n / Math.max(1, Math.min(kx.length, ky.length)); }
  var rsOf = function (s) { var t = String(s || '').replace(/,/g, ''), m = t.match(/(?:rs\.?|rupees|₹|inr)\s*:?\s*(\d{4,9})/i) || t.match(/income[^0-9]{0,60}(\d{4,9})/i); return m ? Number(m[1]) : null; };
  var SS = { get: function (k) { try { return JSON.parse(sessionStorage.getItem(k) || 'null'); } catch (e) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }, del: function (k) { try { sessionStorage.removeItem(k); } catch (e) {} } };
  var LS = { get: function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

  /* ---------- the panel's own box (its own styles, apart from the portal's) ---------- */
  var host = null, R = null, open = false, VV = window.visualViewport, WIDE = !T.app && window.innerWidth >= 900;
  var CSS = ':host{all:initial}*{box-sizing:border-box;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}' +
    '.w{background:#fff;color:#14202E;border:1px solid #DCE2EA;border-radius:14px 14px 0 0;box-shadow:0 -6px 24px rgba(2,65,74,.22);font-size:14px;line-height:1.4;overflow:hidden}' +
    '.wide .w{border-radius:14px;margin:0 12px 12px 0}' +
    '.bar{display:flex;align-items:center;gap:8px;padding:8px 10px;background:' + NAVY + ';color:#fff;cursor:pointer;min-height:48px}' +
    '.d{width:28px;height:28px;border-radius:8px;background:' + SAFF + ';color:' + NAVY + ';font-weight:800;display:flex;align-items:center;justify-content:center;flex:none}' +
    '.bt{flex:1;min-width:0}.bt b{display:block;font-size:15px;line-height:1.3;white-space:normal;word-break:break-word}.bt>span{display:block;font-size:14px;line-height:1.35;color:#E2E8F0;white-space:normal;word-break:break-word;margin-top:2px}' +
    '.ar{font-size:18px;padding:0 4px;flex:none}.chips{display:flex;gap:4px;flex-wrap:wrap;margin-top:3px}' +
    '.ch{display:inline-block;font-size:11.5px;font-weight:700;border-radius:10px;padding:1px 8px;background:#FDE8E8;color:' + RED + '}.ch.a{background:#FEF3C7;color:' + AMBER + '}.ch.g{background:#DCFCE7;color:' + GREEN + '}' +
    '.sh{max-height:var(--mh,60vh);overflow:auto;padding:10px 12px 12px}.sec{border-top:1px solid #EEF1F5;padding:10px 0}.sec:first-child{border-top:0;padding-top:2px}' +
    'h4{margin:0 0 6px;font-size:13px;color:#475569;text-transform:uppercase;letter-spacing:.03em}.hi{font-size:12.5px;color:#64748B;font-style:italic;margin-top:2px}' +
    'button{font:inherit;font-size:14px;border-radius:10px;border:1px solid #DCE2EA;background:#fff;color:#14202E;padding:9px 12px;min-height:42px;margin:4px 6px 0 0;cursor:pointer}' +
    'button.p{background:' + NAVY + ';color:#fff;border-color:' + NAVY + '}button.s{background:' + SAFF + ';color:' + NAVY + ';border-color:' + SAFF + ';font-weight:700}button:disabled{opacity:.55}' +
    '.dr{border:1px solid #DCE2EA;border-radius:10px;padding:8px 10px;margin:6px 0;cursor:pointer}.dr.on{border-color:' + NAVY + ';background:#F3F6FA}.dr b{display:block;font-size:13px}.dr div{font-size:13px;color:#334155}' +
    '.n{border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13.5px}.n.r{background:#FDE8E8;color:#7F1D1D}.n.a{background:#FEF3C7;color:#78350F}.n.g{background:#DCFCE7;color:#14532D}.n.b{background:#EEF2F7;color:#1E293B}' +
    'table{border-collapse:collapse;width:100%;font-size:13px}td{padding:4px 6px;border-bottom:1px solid #EEF1F5}td:last-child{text-align:right;font-weight:700}' +
    '.rk{border-left:3px solid #DCE2EA;padding:4px 0 4px 10px;margin:8px 0}.rk b{font-size:13.5px}.rk span{font-size:12.5px;color:#64748B}.rk p{margin:3px 0 0;font-size:14px;color:#1E293B;white-space:pre-wrap}' +
    'button.dc{display:block;width:100%;text-align:left;margin:6px 0 0}button.rj{border-color:#FCA5A5;color:#991B1B}' +
    '.tw{overflow-x:auto;margin:2px 0 6px}table.sx{font-size:12.5px}table.sx th,table.sx td{text-align:left;font-weight:400;padding:4px 5px;border-bottom:1px solid #EEF1F5;vertical-align:top}table.sx tr:first-child th{font-weight:700;color:#475569}table.sx th:first-child{font-weight:700;color:#475569;white-space:nowrap}' +
    'table.sx td.bad{background:#FDE8E8;color:#991B1B;font-weight:700}.nil{color:#94A3B8}label.rs{display:block;font-size:14px;padding:7px 2px;border-bottom:1px solid #EEF1F5}label.rs input[type=checkbox]{width:18px;height:18px;vertical-align:middle;margin-right:6px}label.rs input[type=text]{font:inherit;width:100%;margin-top:4px;padding:7px;border:1px solid #DCE2EA;border-radius:8px}' +
    '.rq{padding:8px 0;border-bottom:1px solid #EEF1F5}.rq>b{display:block;font-size:14px;margin-bottom:4px}.rq i{display:block;font-size:12.5px;color:#64748B;margin-top:3px}.rq input[type=text],.rq input[type=number],.rq input[type=date],.rq input[type=password],.rq textarea{font:inherit;font-size:15px;width:100%;margin-top:4px;padding:8px;border:1px solid #CBD5E1;border-radius:8px;background:#fff;color:#14202E}' +
    '.sg{display:flex;gap:6px}.sg.wr{flex-wrap:wrap}.sg button{margin:2px 0 0;flex:0 0 auto}.sg button.on{background:' + NAVY + ';color:#fff;border-color:' + NAVY + '}.dt{display:flex;gap:6px;align-items:center}.dt input{flex:1}.dt button{margin:4px 0 0}' +
    '.rmk{border:1px dashed #94A3B8;border-radius:10px;padding:8px 10px;font-size:14px;background:#F8FAFC;white-space:pre-wrap}mark{background:#FDE68A;color:#78350F;border-radius:3px;padding:0 2px}label.fb{display:inline-block;margin-top:6px;padding:9px 12px;border:1px solid #DCE2EA;border-radius:10px;font-size:14px}label.fb input{font-size:12px;max-width:100%}' +
    '.vd{display:flex;gap:10px;align-items:flex-start;padding:2px 0 8px}.vd i{flex:none;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:800 17px/1 system-ui,sans-serif;color:#fff;background:#5b6f71}.vd i.g{background:' + GREEN + '}.vd i.r{background:' + RED + '}.vd i.a{background:' + AMBER + '}.vd b{display:block;font-size:17px;line-height:1.3}.vd span{display:block;font-size:13px;color:#475569;margin-top:2px}.sec .rm1{border-left:3px solid ' + NAVY + ';background:#eef6f5;border-radius:0 10px 10px 0;padding:8px 10px;font-size:14px;margin:4px 0;white-space:pre-wrap}' +
    'button.big{display:block;width:100%;margin:8px 0 0;min-height:50px;font-size:16px;font-weight:700}details.fo{border-top:1px solid #dbe6e5}details.fo>summary{display:flex;align-items:center;gap:8px;min-height:50px;cursor:pointer;list-style:none;font-weight:600;font-size:15px}details.fo>summary::-webkit-details-marker{display:none}details.fo>summary span{flex:1}details.fo>summary small{font-size:12.5px;font-weight:400;color:#5b6f71;text-align:right;max-width:55%}details.fo>summary small.r{color:' + RED + ';font-weight:700}details.fo>summary:after{content:"";width:8px;height:8px;border:solid #5b6f71;border-width:0 2px 2px 0;transform:rotate(45deg);margin:0 4px 4px 2px;flex:none}details.fo[open]>summary:after{transform:rotate(-135deg);margin-bottom:-4px}.fb>.sec{border-top:0;padding-top:0}.fb>.sec:only-child>h4:first-child{display:none}textarea.ps{font:inherit;font-size:15px;width:100%;min-height:110px;padding:9px;border:1px solid #CBD5E1;border-radius:10px;background:#fff;color:#14202E}.ck1{font-size:14px;padding:5px 0}.ck1:before{content:"\\2713";color:' + GREEN + ';font-weight:800;margin-right:8px}.ck1.no:before{content:"!";color:' + RED + '}' +
    'ul{margin:4px 0 0;padding-left:18px}li{margin:2px 0}.x{float:right;border:0;background:none;color:#fff;font-size:20px;min-height:0;padding:0 4px;margin:0}';
  function box() {
    if (host && host.isConnected) return R; host = document.createElement('div'); host.id = 'daftr-pnl';
    host.setAttribute('style', 'position:fixed;z-index:2147483646;left:0;bottom:0;width:100%;margin:0;padding:0;border:0;transform-origin:0 0');
    R = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    R.innerHTML = '<style>' + CSS + '</style><div class="' + (WIDE ? 'wide' : '') + '"><div class="w"><div class="bar" id="bar"></div><div class="sh" id="sh" hidden></div></div></div>';
    R.getElementById('bar').addEventListener('click', function (e) { if (e.target && e.target.closest && e.target.closest('button')) return; tog(); });
    if (T.bar) host.style.display = 'none'; (document.body || document.documentElement).appendChild(host); place(); return R;
  }
  /* 30.0.0 in the app the panel has one button, the app's own below the page: it says this line and opens the panel */
  var BL = null; function tellBar() { if (!T.bar) return; var b = R && R.getElementById('bar'); if (!b) return; BL = BL || { t: PNAME, l: '' }; b.hidden = true; b.style.display = 'none'; host.style.display = open ? '' : 'none'; T.bar({ t: BL.t, l: BL.l, open: open }); }
  function tog(v) { open = v == null ? !open : !!v; var s = R && R.getElementById('sh'); if (s) s.hidden = !open; var a = R && R.getElementById('arw'); if (a) a.textContent = open ? '▾' : '▴'; tellBar(); place(); }
  /* on a page wider than the phone (Revenue Plus), "fixed" is to the page, not the screen: the box follows what is on the screen */
  var PB = -1;
  function pad() {   // the page can scroll past the panel's bar, so it never hides Submit
    var b = R && R.getElementById('bar'), h = host.style.display === 'none' ? 0 : ((b && b.offsetHeight) || 0), px = h ? (WIDE ? h + 24 : Math.round(h / ((VV && VV.scale) || 1)) + 12) : 0;
    if (px === PB || !document.body) return; PB = px; if (px) document.body.style.setProperty('padding-bottom', px + 'px', 'important'); else document.body.style.removeProperty('padding-bottom'); }
  function place() {
    if (!host) return; pad(); if (WIDE) { host.style.left = 'auto'; host.style.right = '0'; host.style.width = '420px'; host.style.bottom = '0'; host.style.top = 'auto'; host.style.transform = ''; R.host && R.host.style.setProperty('--mh', '70vh'); return; }
    if (!VV) return; var sc = VV.scale || 1, w = VV.width * sc, h = host.offsetHeight || 60;
    host.style.width = Math.round(w) + 'px'; host.style.transform = sc !== 1 ? 'scale(' + (1 / sc) + ')' : ''; host.style.bottom = 'auto';
    host.style.left = VV.offsetLeft + 'px'; host.style.top = (VV.offsetTop + VV.height - h / sc) + 'px';
    var sh = R && R.getElementById('sh'); if (sh) sh.style.maxHeight = Math.round(VV.height * sc * 0.7) + 'px';
  }
  if (VV && !WIDE) { VV.addEventListener('resize', function () { requestAnimationFrame(place); }); VV.addEventListener('scroll', function () { requestAnimationFrame(place); }); }
  window.addEventListener('scroll', function () { if (!WIDE) requestAnimationFrame(place); }, true);
  window.addEventListener('resize', function () { requestAnimationFrame(place); });
  function bar(title, line, chips) { box(); var b = R.getElementById('bar'); BL = { t: String(title || ''), l: [line || ''].concat((chips || []).map(function (c) { return String(c).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>'); })).filter(Boolean).join(' · ') }; setTimeout(tellBar, 0);
    b.innerHTML = '<div class="d">D</div><div class="bt"><b>' + esc(title) + '</b><span>' + esc(line || '') + '</span>' + (chips && chips.length ? '<div class="chips">' + chips.join('') + '</div>' : '') + '</div><div class="ar" id="arw">' + (open ? '▾' : '▴') + '</div>'; place(); }
  function sheet(html) { box(); var s = R.getElementById('sh'); s.innerHTML = html; place(); return s; }
  function on(sel, fn) { var L = R.querySelectorAll(sel); [].forEach.call(L, function (el) { el.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); fn(el, e); }); }); }
  function busy(btn, label, fn) { var t = btn.textContent; btn.disabled = true; btn.textContent = label; return Promise.resolve().then(fn).catch(function (e) { note('r', e && e.message || String(e)); }).then(function () { if (btn.isConnected) { btn.disabled = false; btn.textContent = t; } }); }
  function note(k, h) { box(); var s = R.getElementById('sh'), d = document.createElement('div'); d.className = 'n ' + k; d.innerHTML = esc(h); s.insertBefore(d, s.firstChild); tog(true); }
  var chip = function (t, k) { return '<span class="ch ' + (k || '') + '">' + esc(t) + '</span>'; };

  /* ---------- the page ---------- */
  function appOnPage() {
    if (PORTAL === 'js') { var a = document.querySelector('[name=applRefNo]'); if (a && a.value) return String(a.value).trim(); var h = txt(document.body).match(REF); return h && h.length === 1 ? h[0] : (h && document.querySelector('.shaded_div') ? h[0] : ''); }
    if (PORTAL === 'rp') { var e = document.querySelector('[id$=txtApplicationNo],[id$=lblApplicationNo],[id$=lblAppNo],[id$=txtAppNo]'); return e ? String(e.value || txt(e)).trim() : ''; }
    return '';
  }
  function kind() {
    if (PORTAL === 'js') {
      var refs = (txt(document.body).match(REF) || []).filter(function (x, i, A) { return A.indexOf(x) === i; }), bi = document.querySelector('[name=bulkIds],#bulkIds'), acts = document.querySelector('input[type=radio][data-type=action]');
      /* 27.0.2 JanSugam's bulk action: one form for the files ticked on the Inbox list */
      if (acts && (String(bi && bi.value || '').indexOf(',') > 0 || (refs.length > 1 && !String((document.querySelector('[name=applRefNo]') || {}).value || '').trim()))) return 'bform';
      if (document.querySelector('[name=applRefNo]') && (document.getElementById('OfficialForm') || document.querySelector('textarea[data-type=remarks]'))) return 'form';
      if (document.querySelector('input[name=approvedApplication]') && byIN(document, 'taskIdBox')) return 'ilist';
      if (refs.length > 1 && (/dscList|esign|document generation|bulk/i.test(document.title + ' ' + txt(document.querySelector('h1,h2,h3,h4,.shaded_div')) ) || document.querySelector('[name=clientrequestURL]'))) return 'bulk';
      if (/officialFieldView|viewCitizenApplication/i.test(location.pathname) && refs.length >= 1) return 'view';
      if (document.querySelector('input[type=password]')) return 'login';
      return refs.length ? 'list' : 'other';
    }
    if (document.querySelector('input[type=password]')) return 'login';
    var ta = [].slice.call(document.querySelectorAll('textarea')).filter(vis);
    if (PORTAL === 'rp') return document.getElementById('ContentPlaceHolder1_txtKhewatNoPt') ? 'fard' : ta.length ? 'form' : 'other';
    /* 29.10.2 AAS's appeal page: its reply boxes are one-line boxes in the Reply Details table, not textareas */
    if (PORTAL === 'aas' && (document.getElementById('tblReplyDetails') || /\/Home_DO\.aspx$/i.test(location.pathname))) return 'form';
    return ta.length ? 'form' : 'other';
  }

  /* ---------- JanSugam: the history, each stage's remark, the application ---------- */
  function tok() { var i = document.querySelector('input[name=OWASP_CSRFTOKEN]'); if (i && i.value) return i.value; var m = document.documentElement.innerHTML.match(/OWASP_CSRFTOKEN=([A-Z0-9]{4}(?:-[A-Z0-9]{4}){7})/); return m ? m[1] : ''; }
  async function post(u, pairs) { var b = new URLSearchParams(); pairs.forEach(function (p) { b.append(p[0], p[1]); });
    var r = await fetch(u, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', OWASP_CSRFTOKEN: tok() }, body: b.toString() });
    if (!r.ok) throw new Error('JanSugam answered ' + r.status); return r.text(); }
  var parse = function (h) { return new DOMParser().parseFromString(h, 'text/html'); };
  function linkPairs(q) { var P = []; String(q).split('&').forEach(function (x) { var i = x.indexOf('='), k = (i < 0 ? x : x.slice(0, i)).trim(), v = i < 0 ? '' : x.slice(i + 1); if (k && k !== 'OWASP_CSRFTOKEN') P.push([k, v]); }); P.push(['OWASP_CSRFTOKEN', tok()]); return P; }
  function histSrc() { var h = document.documentElement.innerHTML.replace(/&amp;/g, '&'), m = h.match(/viewApplicationDetailXML\.do\?appId=(\d+)&sentAppFlag=(\w)&OWASP_CSRFTOKEN=[^&"']*&loggedTaskId=(\d+)/); return m ? { appId: m[1], flag: m[2], task: m[3] } : null; }
  /* 27.0.1 (his report 19 Dec 3:08 PM: no Patwari, NT or BCG remark seen): JanSugam's history does not carry the stage pages'
   * addresses; each link calls showSubmittedDetails(process, sno, application, service, token) and the history page builds the
   * address from its own hidden tokens. sno 1 is the application form; any other a stage's page. Built here the same way. */
  var SDRE = /showSubmittedDetails\(\s*'?([^,'"]*)'?\s*,\s*'?(\d+)'?\s*,\s*'?([^,'"]*)'?\s*,\s*'?([^,'"]*)'?\s*,\s*'([^']*)'/;
  function sdTok(doc, id) { var e = doc.getElementById(id), m = e && String(e.value || '').match(/OWASP_CSRFTOKEN=([^&\s]+)/); return m ? m[1] : tok(); }
  function sdLink(doc, m) { var lt = String((byIN(doc, 'loggedTaskId') || {}).value || ''), tk = String(m[5]).split('=')[0];
    return m[2] === '1' ? { u: 'viewCitizenApplication.do', p: [['token', tk], ['paymentDataFlag', 'Y'], ['backBtnFlag', 'N'], ['serviceLinkFlag', 'Y'], ['OWASP_CSRFTOKEN', sdTok(doc, 'showSubmittedDetailsTokenSno')], ['loggedTaskId', lt]] }
      : { u: 'officialFieldView.do', p: [['token', tk], ['spdiApplCurrentProcessId', m[1]], ['spdiServiceId', m[4]], ['OWASP_CSRFTOKEN', sdTok(doc, 'showSubmittedDetailsToken')], ['loggedTaskId', lt]] }; }
  var sdOf = function (el) { var a = el && el.querySelector && (el.matches && el.matches('[onclick*="showSubmittedDetails"]') ? el : el.querySelector('[onclick*="showSubmittedDetails"]')); return a ? String(a.getAttribute('onclick') || '').match(SDRE) : null; };
  async function history(src) {
    var d = parse(await post('viewApplicationDetailXML.do', [['appId', src.appId], ['sentAppFlag', src.flag || 'N'], ['OWASP_CSRFTOKEN', tok()], ['loggedTaskId', src.task]])), H = [], cit = null;
    var all = d.documentElement ? d.documentElement.innerHTML.replace(/&amp;/g, '&') : '', m0 = all.match(/viewCitizenApplication\.do\?([^'"<>\s]+)/);
    if (m0 && /=[^&]/.test(m0[1])) cit = { u: 'viewCitizenApplication.do', p: linkPairs(m0[1]) };
    [].some.call(d.querySelectorAll('[onclick*="showSubmittedDetails"]'), function (a) { var m = sdOf(a); if (m && m[2] === '1') { cit = sdLink(d, m); return true; } return false; });
    [].forEach.call(d.querySelectorAll('table'), function (tb) { var hd = txt(tb.querySelector('thead') || tb.rows[0]); if (!/task name/i.test(hd)) return;
      [].forEach.call(tb.querySelectorAll('tbody tr'), function (tr) { var c = tr.querySelectorAll('td'); if (c.length < 5) return; var na = function (s) { return /^na$/i.test(s) ? '' : s; }, html = tr.innerHTML.replace(/&amp;/g, '&');
        var ofv = (html.match(/officialFieldView\.do\?([^'"<>\s]+)/) || [])[1] || '', go = ofv && /=[^&]/.test(ofv) ? { u: 'officialFieldView.do', p: linkPairs(ofv) } : null, m = sdOf(tr); if (m && m[2] !== '1') go = sdLink(d, m);
        H.push({ t: txt(c[0]), u: txt(c[1]).replace(/\s*designation\s*:.*$/i, ''), r: na(txt(c[2])), p: na(txt(c[3])), a: txt(c[4]), go: go }); }); });
    return { hist: H, cit: cit, out: !H.length && !cit && /type=["']?password/i.test(all), n: all.length };
  }
  /* the label and value pairs of a JanSugam page. 29.8.2 (his fault 21 Dec 2026, 12:24 PM: "Daftr could not read the clause" on a form that
   * says "Clause 1(b)"): the application form is <div class="trow"><div class="tdata">Label :</div><div class="tdata">Value</div></div>,
   * which this read missed (Daftr reader reads it right); since 21 Dec 6:22 AM no clause, name or income came from the application. */
  function pairsOf(doc) { var o = {}, put = function (k, v) { k = String(k || '').replace(/[:*]/g, '').replace(/\s+/g, ' ').trim(); v = String(v || '').trim(); if (k && v && k.length < 120 && !(k in o)) o[k] = v; };
    [].forEach.call(doc.querySelectorAll('.trow'), function (r) { var l = r.querySelector('label.lbl'), c = r.querySelector('.cont'); if (l && c) { put(txt(l), txt(c)); return; }
      var T = r.querySelectorAll('.tdata'); for (var i = 0; i + 1 < T.length; i += 2) put(txt(T[i]), txt(T[i + 1])); });
    [].forEach.call(doc.querySelectorAll('tr'), function (tr) { var c = tr.querySelectorAll('td,th'); if (c.length === 2 || c.length === 4) for (var i = 0; i + 1 < c.length; i += 2) put(txt(c[i]), txt(c[i + 1])); });
    /* any other "Label :" box with its value in the next box */
    [].forEach.call(doc.querySelectorAll('label,.lbl,.label,dt'), function (l) { var t = txt(l); if (l.tagName !== 'DT' && !/:\s*\*?\s*$/.test(t)) return; var n = l.nextElementSibling; if (n && !n.querySelector('label,.lbl,.tdata,.trow')) put(t, txt(n)); });
    return o; }
  /** the clause from any text that shows "Application Category : Clause 1(b)" (the form, the page, a remark) */
  function clauseIn(t) { var m = String(t || '').replace(/\s+/g, ' ').match(/application category\s*:?\s*\*?\s*([^:]{1,26})/i); return m && clNorm(m[1]) ? m[1].trim() : ''; }
  var pick = function (o, re, no) { var K = Object.keys(o); for (var i = 0; i < K.length; i++) if (re.test(K[i]) && !(no && no.test(K[i])) && !/^(mr|mrs|ms|miss|shri|smt|kumari|late)\.?$|^(son|daughter|wife|husband|widow|w\/o|s\/o|d\/o)( of)?( late)?\.?$/i.test(String(o[K[i]]).trim())) return o[K[i]]; return ''; };
  /** a stage page's remark: its "... Report" box first, then its "Remarks" box, else any box named remark, report, observation or finding.
   * 29.9.4 (his RBA and EWS rejections, 21 Dec 2026, 10:16 PM: "daftr was unable to read the remark of nt"): the NT's stage page has the
   * action's own Remarks box ("Report submitted") and, under "Naib Tehsildar Report", the report itself; Daftr read only the first.
   * The Remarks box is added after the report when it says more than "report submitted". */
  var RTRIV = /^(?:sir\b[\s,.]*)?(?:the\s+)?(?:report\s+(?:is\s+|has\s+been\s+)?(?:submitted|uploaded|attached|enclosed|sent|placed|furnished)(?:\s+(?:as|in)\s+(?:a\s+)?pdf)?(?:\s+herewith)?(?:\s+for\s+(?:kind\s+)?(?:perusal|necessary\s+action))?|submitted|uploaded|attached|enclosed|forwarded|done|ok|okay|seen|process(?:ed)?|as\s+above|for\s+necessary\s+action(?:\s+under\s+rules)?)\s*[.!]*$/i;
  var NOTXT = /^(?:view|download|click here|na|n\/a|nil|none|-+|\.+|select|please select)$|\.(?:pdf|jpe?g|png)$/i;
  var rmkOf = function (o) { var rep = [], rem = '';
    Object.keys(o).forEach(function (k) { var v = String(o[k] || '').replace(/\s+/g, ' ').trim(); if (!v || NOTXT.test(v)) return;
      if (/\breport\b/i.test(k) && !/upload|details|additional|pdf|image|format|select|status|whether|report\s+by\b|report\s*(?:no|number|date|dated)\b/i.test(k) && !/^(?:sho|naib tehsildar|patwari) concerned$/i.test(v)) { if (rep.indexOf(v) < 0) rep.push(v); }
      else if (!rem && /^remarks?$/i.test(k)) rem = v; });
    if (!rep.length) return rem || pick(o, /remark|report|observation|finding|comment/i, /upload|details|additional|pdf|image|format|select/i);
    var all = rem && !rep.some(function (r) { return r.indexOf(rem) >= 0; }) ? rep.concat([rem]) : rep, real = all.filter(function (s) { return !RTRIV.test(s); }), L = real.length ? real : all.slice(0, 1);
    return L.length === 1 ? L[0] : L.map(function (s) { return /[.!?]$/.test(s) ? s : s + '.'; }).join(' '); };
  /* the figures each stage and the application give (his idea 1, 19 Dec 3:10 PM), compared side by side */
  var FIGS = [['say', 'Says'], ['name', 'Name', /^(full )?name of (the )?applicant|^applicant'?s? name$|^name$/i, /father|parent|spouse|mother|husband|person upon|guardian|salutation/i],
    ['father', 'Parentage', /parentage|father|husband|spouse/i, /mother|date|address|person upon|occupation|salutation/i], ['dob', 'Date of birth', /date of birth/i, /person upon/i],
    ['inc', 'Income', /annual income|total income|family income/i, /words|purpose|source|certificate applied/i], ['cl', 'Clause', /application category|^clause|domicile\s*(category|criteri|basis|type)/i, /caste|tribe|community|social|income/i], ['cat', 'Category', /caste|category|tribe|community/i, /purpose|certificate applied|sub|application category/i],
    ['res', 'Residing (years)', /residing since|residence since|years of residence|period of residence|residing for|staying since/i], ['land', 'Land', /land holding|area of land|total land|land \(|kanal/i, /purpose|address/i]];
  function landOf(s) { var m = String(s || '').match(/(\d+(?:\.\d+)?)\s*kanals?\b(?:\s*(?:and|&|,)?\s*(\d+(?:\.\d+)?)\s*marlas?\b)?/i); if (m) return m[1] + ' kanal' + (m[2] ? ' ' + m[2] + ' marla' : ''); m = String(s || '').match(/(\d+(?:\.\d+)?)\s*marlas?\b/i); return m ? m[1] + ' marla' : ''; }
  function sayOf(s) { s = String(s || ''); if (/not\s+recommend|recommend\w*\s+(?:for\s+)?reject|reject\w*\s+(?:is\s+)?recommend|be\s+rejected|not\s+(?:found\s+)?(?:eligible|entitled)|cannot\s+be\s+issued|may\s+not\s+be\s+issued|not\s+genuine/i.test(s)) return 'Not recommended';
    if (/sent\s+back|revert|incomplete|returned\s+(?:to|for)/i.test(s)) return 'Sent back'; if (/recommend|may\s+be\s+issued|be\s+issued|eligible|fit\s+case|put\s+up\s+for\s+issu|approved\s+for\s+issu/i.test(s)) return 'Recommended'; return ''; }
  var SAL27 = /^(mr|mrs|ms|miss|shri|smt|kumari|late)\.?$|^(son|daughter|wife|husband|widow|w\/o|s\/o|d\/o)( of)?( late)?\.?$/i;   // 27.1.7: salutation words are never a figure ('Son of Late')
  function figOf(o, t) { var f = {}; Object.keys(o || {}).forEach(function (k) { var v = o[k]; if (!v || v.length > 80 || SAL27.test(String(v).trim())) return; FIGS.some(function (g) { if (g[2] && !f[g[0]] && g[2].test(k) && !(g[3] && g[3].test(k))) { f[g[0]] = v; return true; } return false; }); });
    if (t) { var r = rsOf(t); if (r && !f.inc) f.inc = String(r); var l = landOf(t); if (l && !f.land) f.land = l; var y = String(t).match(/(?:since|for\s+(?:the\s+)?(?:last|past)?)\s*(\d{1,2})\s*years/i); if (y && !f.res) f.res = y[1]; var s = sayOf(t); if (s) f.say = s; }
    return f; }
  /** every stage's remark and figures (the "Forward" pages), and the application form: read once per file for 10 minutes */
  /** 29.13.0 a stage page's own report PDF: 1 uploaded, 0 its Upload Report box is empty, '' no such box (not a reporting stage) */
  function pdfOn(doc) { var lab0 = null; [].some.call(doc.querySelectorAll('label,.lbl,td,th'), function (l) { var t = txt(l); if (t.length < 60 && /^\s*upload\s*report|report\s*\(\s*pdf/i.test(t)) { lab0 = l; return true; } return false; });
    var hasDoc = function (el) { return !!(el && el.querySelector && el.querySelector('[onclick*="viewUploadedDoc"],a[href*="viewUploadedDoc"],a[href$=".pdf"]')); };
    if (lab0) { var row = lab0.closest('.trow,tr') || lab0.parentNode; return hasDoc(row) ? 1 : 0; }
    return ''; }
  async function readFile(app, src0) {
    var ck = SS.get('daftrRd2:' + app); if (ck && Date.now() - ck.t < 600000) return ck.d;
    var src = src0 || histSrc(); if (!src) return { hist: [], rmk: [], app: {}, dg: { src: 0 } };
    var h = await history(src), rm = [], app0 = {}, dg = { src: 1, rows: h.hist.length, links: 0, pages: 0, texts: 0, cit: h.cit ? 1 : 0 };
    for (var i = 0; i < h.hist.length && rm.length < 12; i++) { var x = h.hist[i]; if (!x.go || !x.p) continue; dg.links++;
      try { var dk = parse(await post(x.go.u, x.go.p)), o = pairsOf(dk), t = rmkOf(o), pf = pdfOn(dk); dg.pages++; if (t) dg.texts++; else if (!dg.keys) dg.keys = Object.keys(o).slice(0, 12).join('|').slice(0, 200);
        rm.push({ i: i, stage: x.t, who: x.u, at: x.p, act: x.a, text: t, pdf: pf, inc: rsOf(t), fig: figOf(o, t), cname: pick(o, /^name of applicant/i), cfather: pick(o, /^parentage/i), cinc: digits(pick(o, /^annual income\s*\(\s*in\s*(₹|rs)/i)) }); } catch (e) { dg.err = String(e && e.message || e).slice(0, 80); }
      await sleep(120); }
    if (h.cit) { try { var cd = parse(await post(h.cit.u, h.cit.p)), c = pairsOf(cd); app0 = figOf(c, ''); app0.name = pick(c, /name of (the )?applicant/i, /father|parent|spouse|person upon|salutation/i); app0.father = pick(c, /parentage|father|husband|spouse/i, /mother|salutation/i); app0.inc = digits(pick(c, /annual income/i, /words/i)); dg.app = app0.name ? 1 : 0; app0.rel = pick(c, /salutation\s*\(?\s*(father|husband|parent)/i) || '';
      if (!app0.cl) app0.cl = clauseIn(txt(cd.body || cd.documentElement)); dg.pairs = Object.keys(c).length; } catch (e) { dg.cerr = String(e && e.message || e).slice(0, 80); } }
    /* 29.8.2 the clause, if the application form did not give it: this page, then the remarks of the stages */
    if (!app0.cl) { app0.cl = clauseIn(txt(document.body)); if (!app0.cl) rm.some(function (x) { var m = String(x.text || '').match(/\bclause\s*[-:.]?\s*([1-7]\s*(?:\(\s*[ab]\s*\))?)/i); if (m && clNorm(m[1])) { app0.cl = m[1]; return true; } return false; }); if (app0.cl) dg.clsrc = 1; }
    dg.cl = app0.cl ? 1 : 0;
    var d = { hist: h.hist.map(function (x) { return { t: x.t, u: x.u, r: x.r, p: x.p, a: x.a }; }), rmk: rm, app: app0, dg: dg }; SS.set('daftrRd2:' + app, { t: Date.now(), d: d }); return d;
  }

  /* ---------- the remark box of this form, and the person's part ---------- */
  var BOX = { ph: [/^Patwari Report$/i, /Patwari.*Report/i], gq: [/Girdawar.*Report/i, /^Remarks?$/i], nt: [/Naib Tehsildar Report/i, /^Remarks?$/i], da: [/^Remarks?$/i], teh: [/^Remarks?$/i] };
  function remarkBox(part) { var L = BOX[part] || [/^Remarks?$/i, /Report$/i]; for (var i = 0; i < L.length; i++) { var m = byLabel(L[i], 'area'); if (m && vis(m.el)) return m.el; }
    var ta = document.querySelector('textarea[data-type=remarks]'); if (ta && vis(ta)) return ta; return [].slice.call(document.querySelectorAll('textarea')).filter(vis).sort(function (a, b) { return (b.offsetWidth * b.offsetHeight) - (a.offsetWidth * a.offsetHeight); })[0] || null; }
  /* 29.3 (his fault 21 Dec 2026, 2:46 AM): what the remark may say comes from this file's own JanSugam history. Patwari and NT
   * reports are sought only under some domicile clauses: a draft names only the officials whose stage is done on this file. */
  function histAsc(D) { var H = ((D && D.hist) || []).slice(); if (H.length > 1 && /submission|citizen|applicant/i.test(H[H.length - 1].t + ' ' + H[H.length - 1].u) && !/submission|citizen|applicant/i.test(H[0].t + ' ' + H[0].u)) H.reverse(); return H; }
  function route(D) { D = D || (F && F._rd); if (!D || !D.hist || !D.hist.length) return null; var R = { ph: 0, gq: 0, nt: 0, da: 0 };
    D.hist.forEach(function (h) { if (!h.p) return; var t = String(h.t || '').toLowerCase(); if (/patwari/.test(t)) R.ph = 1; else if (/girdawar|kanungo|qanungo/.test(t)) R.gq = 1; else if (/naib/.test(t)) R.nt = 1; else if (/dealing/.test(t)) R.da = 1; });
    return R; }
  function repOf(part) { var R = route(); if (!R) return '[reports seen]'; var L = [], said = {};
    /* 29.9.0 what each report said (his process, step 4), and the SHO's report on a character file (his words, 21 Dec 2026) */
    try { pbReps().forEach(function (r) { if (r.say) said[r.k] = r.say.toLowerCase(); }); } catch (e) {} var w = function (k, n) { return n + (said[k] ? ' (' + said[k] + ')' : ''); };
    if (codeNow() === 'CC') L.push('SHO concerned' + (F && F._sho && F._sho.no ? ' (No. ' + F._sho.no + (F._sho.dt ? ' dated ' + F._sho.dt : '') + ')' : ''));
    if (R.ph) L.push(w('ph', 'Patwari')); if (R.gq) L.push('Girdawar'); if (R.nt) L.push(w('nt', 'Naib Tehsildar')); if (R.da && part !== 'da') L.push('Dealing Assistant');
    if (!L.length) return 'Application and documents seen';
    return (L.length === 1 ? 'Report of the ' + L[0] : 'Reports of the ' + L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1]) + ' seen'; }
  var clauseOf = function () { var a = F && F._rd && F._rd.app; return a && a.cl ? String(a.cl).trim() : ''; };
  /** 29.8.2 (his fault 21 Dec 2026): the clause read from the application, else the one picked on the panel, else the one kept in Daftr; the remark uses it */
  var clauseNow = function () { var S = null; try { S = pbNow(); } catch (e) {} return (S && S.cl) || clauseOf(); };
  var ROUTEW = function (t) { t = String(t || ''); return /issuing|bulk|approv|sign/i.test(t) ? 'Issue' : /dealing/i.test(t) ? 'BCG' : /patwari/i.test(t) ? 'Patwari' : /girdawar|kanungo|qanungo/i.test(t) ? 'Girdawar' : /naib/i.test(t) ? 'NT' : /^\s*tehsildar\s*$/i.test(t) ? 'Tehsildar' : t.split(/\s+-\s+/)[0].slice(0, 16); };
  function routePart() { var D = F._rd; if (!D || !(D.hist || []).length) return ''; var L = [];
    histAsc(D).forEach(function (h) { if (/submission|citizen|applicant/i.test(h.t + ' ' + h.u)) return; var w = ROUTEW(h.t), now = h.r && !h.p, x = L[L.length - 1];
      if (x && x.w === w) { x.now = x.now || now; return; } L.push({ w: w, now: now }); });
    if (!L.length) return ''; var c = clauseOf();
    return '<div class="sec"><h4>Route on JanSugam</h4><div class="hi">' + L.map(function (x) { return x.now ? '<b>' + esc(x.w) + ' (now)</b>' : esc(x.w); }).join(' › ') + '</div>' +
      (c ? '<div class="hi">Application category: <b>' + esc(c) + '</b></div>' : '') + '<div class="hi">Only reports on this route go in the remark.</div></div>'; }
  /** the officials a remark names as reporting, who have no done stage on this file */
  var REPW = [['ph', 'Patwari', /patwari/i], ['gq', 'Girdawar', /girdawar|kanungo|qanungo/i], ['nt', 'Naib Tehsildar', /naib\s+tehsildar|\bnt\b/i]];
  function missRep(t) { var R = route(); if (!R || !t) return []; var seg = [];
    String(t).replace(/reports?\s+of\s+(?:the\s+)?([^.;:]+)/ig, function (m, g) { seg.push(g); return m; });
    String(t).replace(/reported\s+by\s+(?:the\s+)?([^.;:]+)/ig, function (m, g) { seg.push(g); return m; });
    String(t).replace(/((?:patwari|girdawar|kanungo|qanungo|naib\s+tehsildar)(?:'s)?)\s+(?:and\s+[a-z ]{0,30})?reports?/ig, function (m, g) { seg.push(g); return m; });
    var x = seg.join(' | '); return REPW.filter(function (w) { return w[2].test(x) && !R[w[0]]; }).map(function (w) { return w[1]; }); }
  function fillDraft(text, F) {
    var o = { service: (F.strip && F.strip.svc_name || 'certificate').replace(/^\s*(apply|application)\s+for\s+/i, ''), village: (F.strip && F.strip.village) || (F.cert && F.cert.village) || '[village]', tehsil: String(F.tehsil || '').replace(/^Tehsil\s+/i, '') || '[tehsil]', income: (function (v) { return v ? Number(v).toLocaleString('en-IN') : '[amount]'; })(incFor(F)), khasra: (F.strip && F.strip.khasra) || '[khasra]', reports: repOf(F.me && F.me.part), clause: clauseTxt() || '[clause]',
      name: ((F._rd && F._rd.app) || {}).name || (F.strip && F.strip.name) || '[name]', father: ((F._rd && F._rd.app) || {}).father || (F.strip && F.strip.father) || '[father]', rel: relOf(((F._rd && F._rd.app) || {}).rel), sho: shoTxt(), facts: factsTxt(), basis: basisTxt(), field: fieldTxt() };
    return String(text).replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }).replace(/\bclause\s+clause\b/ig, 'clause'); }
  /* 29.9.1 (his screenshot 21 Dec 2026, 4:27 PM, JK-REV-INC/2026/305944: "Income not added automatically in the remarks": the side by side showed
   * Rs 90,000 for the BCG, the NT and the certificate, the remark said "income Rs [amount]"; the figure came only with the server's answer, which
   * can come after his tap): the certificate box on the page first, then what the reports said (the NT, the Patwari, any stage), then the
   * application; the Patwari's and the NT's own drafts keep their blank (the figure is theirs to report) */
  function incRep(F) { if (F && F._inc) return Number(F._inc); var L = ((F && F._rd && F._rd.rmk) || []).slice().reverse();
    var f = function (re) { var x = L.find(function (y) { return (!re || re.test(y.stage || '')) && y.fig && digits(y.fig.inc); }); return x ? digits(x.fig.inc) : null; };
    return f(/naib/i) || f(/patwari/i) || f(null) || null; }
  function incNow(F) { var v = null; try { var i = byLabel(/^Annual Income\s*\(\s*in\s*(₹|rs)/i, 'input'); v = (i && digits(i.el.value)) || digits(certFigs().inc); } catch (e) {}
    return v || incRep(F) || digits(((F && F._rd && F._rd.app) || {}).inc) || null; }
  function incFor(F) { var p = F && F.me && F.me.part; return p === 'teh' || p === 'da' ? incNow(F) : F && F._inc ? Number(F._inc) : null; }
  /** a remark Daftr wrote before the figure was known: its "Rs [amount]" gets the figure (the Tehsildar's and the BCG's only) */
  function incLate() { try { var p = F && F.me && F.me.part; if (p !== 'teh' && p !== 'da') return; var el = remarkBox(p); if (!el || !/Rs \[amount\]/.test(el.value || '')) return;
    var v = incNow(F); if (!v) return; var was = el.value; setVal(el, String(el.value).replace(/Rs \[amount\]/g, 'Rs ' + Number(v).toLocaleString('en-IN'))); var L = LOCAL.fill; if (L && L.el === el && L.put === was) L.put = el.value; boxCheck(el); } catch (e) {} }
  /* 29.9.3 (his screenshots 21 Dec 2026, 6:59 and 7:01 PM: a clause 7 file and a clause 1(b) file got a remark saying clause 2(b)): a remark Daftr
   * wrote from a draft before this file's clause, route, SHO report or figures were read is written again once they are, if nobody has typed in it since */
  function keepFill(el, d) { LOCAL.fill = el && d ? { app: APP, d: d, el: el, put: el.value } : null; }
  function lateFill() { try { var L = LOCAL.fill; if (!L || L.app !== APP || !L.el || !L.el.isConnected || L.el.value !== L.put) return;
    var t = fillDraft(L.d, F); if (t === L.put) return; setVal(L.el, t); L.put = L.el.value; boxCheck(L.el); } catch (e) {} }
  function late() { lateFill(); incLate(); }
  /** 29.9.0 "No. 4878/6-1/PSD dated 25/11/2026 (no adverse information)": the SHO's report as the BCG's remark cites it; blanks for the BCG to fill */
  function shoTxt(bare) { var o = F && F._sho; if (!o || !o.no) return 'No. [No.] dated [date]'; return 'No. ' + o.no + ' dated ' + (o.dt || '[date]') + (!bare && o.adv === 'none' ? ' (no adverse information)' : ''); }
  var relOf = function (s) { s = String(s || ''); return /daughter|d\/o/i.test(s) ? 'D/o' : /wife|w\/o/i.test(s) ? 'W/o' : /son|s\/o/i.test(s) ? 'S/o' : '[S/o, D/o or W/o]'; };
  /** 29.9.0 a character file that also went to the field (the Tehsildar's rule from 22 Dec 2026: "SHO's report is the basic. Further field verification by NT and Patwari") */
  function fieldTxt() { var R = route(); if (!R || codeNow() !== 'CC') return ''; var L = []; if (R.ph) L.push('the Patwari'); if (R.nt) L.push('the Naib Tehsildar'); return L.length ? ' Field verification by ' + L.join(' and ') + ' seen.' : ''; }
  /** 29.9.0 (fault E4) what this certificate rests on, from Daftr's certificate brain: "Conditions for the RBA certificate checked: village notified; residence; ..." */
  function basisTxt() { var S = null; try { S = pbNow(); } catch (e) {} if (!S || !S.P || S.P.ext) return ''; var T = S.items.filter(function (x) { return x.k === 't'; }).map(function (x) { return String(x.t || '').trim(); }).filter(Boolean); if (T.length < 2) return '';
    var nm = String(S.P.short || S.P.name || '').trim(); return ' Conditions for the ' + nm + (/certificate/i.test(nm) ? '' : ' certificate') + (S.cl ? ' (clause ' + S.cl + ')' : '') + ' checked: ' + T.map(function (t) { return /^[A-Z][a-z]/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t; }).join('; ') + '.'; }
  /** 29.9.0 the figures every report on the file agrees on, for this certificate: income, category, years of residence, land */
  function factsTxt() { var D = F && F._rd; if (!D) return ''; var c = codeNow(), want = /^(INC|EWS|IDC|DEP)$/.test(c) ? ['inc'] : /^(SC|ST|SEB|OBC|GCC)$/.test(c) ? ['cat'] : /^(RBA)$/.test(c) ? ['res'] : /^(AGC|PCT)$/.test(c) ? ['land'] : [], out = [];
    want.forEach(function (k) { var V = (D.rmk || []).filter(function (x) { return /patwari|naib|girdawar/i.test(x.stage); }).map(function (x) { return (x.fig || {})[k]; }).filter(Boolean); if (!V.length) return; var last = V[V.length - 1];
      if (V.some(function (v) { return figKey(k, v) !== figKey(k, last); })) return; out.push(k === 'inc' ? 'Annual income ' + (digits(last) != null ? inr(digits(last)) : last) : k === 'cat' ? 'Category ' + last : k === 'res' ? 'Residing for ' + last + ' years' : 'Land ' + last); });
    return out.length ? ' ' + out.join('; ') + ', as reported.' : ''; }
  /** "clause 1(b) (Child of a PRC holder)": the clause as a remark names it */
  function clauseTxt() { var c = clauseNow(); if (!c) return ''; var S = null; try { S = pbNow(); } catch (e) {} var n = clNorm(c) || c;
    return 'clause ' + n + (S && S.C && S.cl === n ? ' (' + S.C.l + ')' : ''); }
  /* 29.10.2 (his AAS reply refused on 22 Dec 2026: "keep in mind the length of the remarks"). A box with a limit (maxlength)
   * that is shorter than Daftr's text is filled and marked amber with a note, never cut short. RCCMS and Revenue Plus
   * (ASP.NET) refuse a whole page when a box has "<" before a letter: a space goes in between. */
  function putIn(el, text) { if (!el) return false; text = String(text == null ? '' : text); if (PORTAL === 'rc' || PORTAL === 'rp') text = text.replace(/<(?=[A-Za-z!\/?])/g, '< ');
    /* 30.0: the typed boxes of Revenue Plus take no mark but - , / (the portal refuses a full stop): dates keep their shape, sentences are joined by commas */
    if (PORTAL === 'rp' && !/\[[^\]]*\]/.test(text) && typeof RPF46 === 'object') text = RPF46.safe(text.replace(/(\d)\.(\d\d)\.(\d)/g, '$1-$2-$3').replace(/(\d)\.(?=\d)/g, '$1 point ').replace(/[.;:]+(?=\s|$)/g, ','), 5000);
    var lim = el.maxLength > 0 && text.length > el.maxLength ? el.maxLength : 0; putIn2(el, text); if (lim) { mark(el, AMBER); note('a', 'Too long for this box: ' + text.length + ' characters, it takes ' + lim + '. Shorten it here before you Submit.'); } return true; }
  function putIn2(el, text) { setVal(el, text); mark(el, GREEN); try { el.scrollIntoView({ block: 'center' }); el.focus(); var i = text.indexOf('['), j = text.indexOf(']', i); if (i >= 0 && j > i) el.setSelectionRange(i, j + 1); } catch (e) {} return true; }

  /* ---------- the strip ---------- */
  var F = null, APP = '', KIND = '', LOCAL = { copy: '', det: [] };
  function stripLine(s) { if (!s) return 'Not in Daftr\'s last reading yet.';
    var a = s.st === 'APPL' ? 'with the applicant' : s.who ? 'with ' + (s.mine ? 'you' : s.holder || s.who) + (s.held != null && s.since ? ' for ' + s.held + (s.held === 1 ? ' day' : ' days') : '') : (s.stage || '');
    var pl = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); };
    var b = !s.day ? '' : !s.due ? 'day ' + s.day + ' since applied (no PSGA time limit)' : s.past ? 'day ' + s.day + ': PSGA time of ' + pl(s.total, 'day') + ' crossed by ' + pl(Math.max(1, -(s.left || 0)), 'day') : 'day ' + s.day + ' of ' + s.total + ' (PSGA)';
    var c = s.lim ? (s.late ? 'your step limit ' + pl(s.lim, 'day') + ', crossed by ' + pl(s.held - s.lim, 'day') : 'your step limit ' + pl(s.lim, 'day')) : '';
    return [a, b, c].filter(Boolean).join(' · '); }
  function chipsOf(F) { var C = (F.flags || []).map(function (f) { return chip((F.flagw && F.flagw[f.kind]) || f.kind, f.kind === 'copy' || f.kind === 'docs' ? 'a' : ''); });
    if (LOCAL.long) C.unshift(chip('Too long for the box', 'a')); if (LOCAL.copy) C.unshift(chip('Remark copied', 'a')); if (LOCAL.cmis) C.unshift(chip('Clause not as applied', 'a')); if (F.strip && F.strip.past) C.unshift(chip('Past PSGA due date')); else if (F.strip && F.strip.late) C.unshift(chip('Step over', 'a'));
    if (F.scr && (F.scr.ok === 'Y' || F.scr.ok === 'X')) C.push(chip('Scrutinised', 'g')); return C; }
  function drawBar() { var s = F && F.strip; bar((s && s.svc_name || PNAME + ' file') + (APP ? ' · ' + APP.split('/').pop() : ''), stripLine(s), F ? chipsOf(F) : []); }

  /* ---------- the panel on a JanSugam action form ---------- */
  async function jsForm() {
    APP = appOnPage(); if (!APP) return; LS.set('daftrLast', { app: APP, t: Date.now(), p: PORTAL });
    var task = txt(document.querySelector('h4.shaded_div')).replace(/^Action to be Taken by\s*/i, '');
    bar(APP, 'Daftr is reading this file');
    try { F = await T.srv('file', { portal: 'js', app_no: APP, task: task, log: 1 }); } catch (e) { bar(APP, e.message); return; }
    drawBar(); render();
    /* the remarks of every stage, then the checks (copy, income, name) on the server too */
    try { var D = await readFile(APP); F._rd = D; render(); late(); try { boxCheck(remarkBox(F.me.part)); } catch (e0) {} if (D.rmk.length || D.app.name || (D.dg && D.dg.rows)) { var r = await T.srv('rmk', chkBody(APP, D, certNow()));
      F.flags = (r.flags || F.flags || []).filter(function (f) { return f.kind !== 'det' || KIND !== 'form' || certBlank().length; }); /* 29.9.4 a box filled while Daftr asked */ F._incs = r.inc || {}; F._inc = (r.inc && (r.inc.N || r.inc.B)) || null; F._sho = r.sho || null; if (r.rr) F.rrf = r.rr; if (r.rrs && F.rr) F.rr.steps = r.rrs; drawBar(); render(); late(); } } catch (e) { F._rderr = e.message; render(); }
    watchBox(); await ready30();
  }
  var lastCert = function (D) { var x = ((D && D.rmk) || []).slice().reverse().find(function (y) { return y.cinc || y.cname; }); return x ? { inc: x.cinc, name: x.cname, father: x.cfather } : {}; };
  function chkBody(app, D, c) { c = c || {}; var lc = lastCert(D); return { app_no: app, rmk: D.rmk.map(function (x) { return { i: x.i, stage: x.stage, who: x.who, at: x.at, text: x.text, inc: x.inc, pdf: x.pdf, act: x.act }; }), claimed: D.app.inc || '', app_name: D.app.name || '', app_father: D.app.father || '',
    cert_inc: c.inc || lc.inc || '', cert_name: c.name || lc.name || '', cert_father: c.father || lc.father || '', dg: D.dg || null, cl: (D.app && D.app.cl) || (PBK.app === app && PBK.cl) || '', cat: (D.app && D.app.cat) || '',   /* 29.13.0 a clause he picked before the history was read is kept too */
    cert_vrb: c.vrb, cert_blank: c.blank, sho_paper: c.shop,
    figs: { app: D.app || {}, st: (D.rmk || []).map(function (x) { return { i: x.i, stage: x.stage, f: x.fig || {} }; }), cert: KIND === 'form' && app === APP && F && F.me && /^(da|teh)$/.test(F.me.part) ? certFigs() : {} } }; }   // 30.1 the file's page in Daftr shows the same side by side
  function certNow() { var n = byLabel(/^Name of Applicant/i, 'input'), i = byLabel(/^Annual Income\s*\(\s*in\s*(₹|rs)/i, 'input'), f = byLabel(/^Parentage/i, 'input'), vs = vrbSel();
    return { name: n ? String(n.el.value || '').trim() : '', inc: i ? digits(i.el.value) : null, father: f ? String(f.el.value || '').trim() : '', elN: n && n.el, elI: i && i.el, elF: f && f.el,
      vrb: vs ? txt(vs.options[vs.selectedIndex]) : undefined, blank: KIND === 'form' ? certBlank() : undefined, shop: codeNow() === 'CC' ? shoPaper() : undefined }; }
  /* 29.9.0 (his screenshots 21 Dec 2026, 12:24 PM: "Verification Report By" showed NAIB TEHSILDAR CONCERNED, or Please Select, and Daftr said
   * "No flags"): the boxes of the certificate details, found by their label, by the text of their row, or by their options */
  var codeNow = function () { return String(APP || '').split('/')[0].split('-').pop().toUpperCase(); };
  var shown = function (el) { if (!el) return false; var r = el.getClientRects(); if (!r.length) return false; var st = getComputedStyle(el); return st.visibility !== 'hidden' && st.display !== 'none'; };
  function labelRaw(e) { var l = null; try { l = e.id ? document.querySelector('label[for="' + e.id + '"]') : null; } catch (x) {} if (l && txt(l)) return txt(l);
    var row = e.closest('.trow,tr,.form-group,.row,li'); if (row) { var c = [].slice.call(row.querySelectorAll('label,.lbl,.tdata,td,th')).filter(function (x) { return !x.contains(e) && txt(x); })[0]; if (c) return txt(c); }
    var p = e.previousElementSibling; return p ? txt(p) : ''; }
  function labelFor(e) { return labelRaw(e).replace(/[:*]/g, '').trim().slice(0, 60); }
  /* 29.9.0 (his screenshot 21 Dec 2026, 2:21 PM: the RBA issue form's "Name of the Competent Authority *" was empty, and JanSugam
   * needs it before Submit): the box is found by its label, its own name, or the section it sits in; Daftr fills TEHSILDAR <TEHSIL> */
  var TBOX = 'input[type=text],input:not([type]),textarea';
  function caHit(e) { if (/competent\s*_?authority|comp_?auth/i.test((e.name || '') + ' ' + (e.id || '') + ' ' + (e.placeholder || ''))) return true; if (/competent\s+authority/i.test(labelFor(e))) return true;
    for (var p = e.parentElement, i = 0; p && i < 4; p = p.parentElement, i++) { if (p.querySelectorAll(TBOX + ',select').length > 2) break; if (/competent\s+authority/i.test(txt(p))) return true; } return false; }
  function caBox() { return [].slice.call(document.querySelectorAll(TBOX)).filter(function (e) { return !(host && host.contains(e)) && shown(e) && !e.disabled && !e.readOnly && caHit(e); })[0] || null; }
  function caName() { var t = String((F && F.tehsil) || '').replace(/^\s*tehsil\s+/i, '').replace(/\s+tehsil\s*$/i, '').trim(); return t ? 'TEHSILDAR ' + t.toUpperCase() : ''; }
  function caFill(did, you) { var e = caBox(); if (!e || String(e.value || '').trim()) return; var v = caName();
    if (!v) { you.push('Name of the Competent Authority'); mark(e, AMBER); return; } setVal(e, v); mark(e, GREEN); did.push('Competent Authority: ' + v); }
  /* 29.9.4 (his photo 21 Dec 2026, 10:14 PM: "Financial year is to be filled manually for ews application"; his pick on the card, 10:33 PM:
   * the current financial year): the EWS issue form's "Financial Year for Family Income From (Year)" and "Up to (Year)" boxes, when empty */
  function fyNow() { var d = new Date(Date.now() + 19800000), y = d.getUTCFullYear(); return d.getUTCMonth() >= 3 ? [y, y + 1] : [y - 1, y]; }
  function fyBox(re) { return [].slice.call(document.querySelectorAll(TBOX + ',input[type=number]')).filter(function (e) { return !(host && host.contains(e)) && shown(e) && !e.disabled && !e.readOnly && /financial\s+year/i.test(labelRaw(e)) && re.test(labelRaw(e)); })[0] || null; }
  function fyFill(did) { if (codeNow() !== 'EWS') return; var a = fyBox(/\bfrom\b/i), b = fyBox(/\bup\s*to\b|\bto\s*\(\s*year/i), Y = fyNow(), put = []; if (b === a) b = null;
    /* a year he typed in one box decides the other (From 2025 gives Up to 2026) */
    var yv = function (e) { var m = e && String(e.value || '').trim().match(/^(\d{4})$/); return m ? +m[1] : 0; }, ya = yv(a), yb = yv(b); if (ya && !yb) Y = [ya, ya + 1]; else if (yb && !ya) Y = [yb - 1, yb];
    [[a, Y[0]], [b, Y[1]]].forEach(function (x) { if (!x[0] || String(x[0].value || '').trim()) return; setVal(x[0], String(x[1])); mark(x[0], GREEN); put.push(x[1]); });
    if (put.length) did.push('Financial Year for Family Income: ' + Y[0] + ' to ' + Y[1] + (ya || yb ? ' (to match the year typed)' : ' (the current year)')); }
  function vrbSel() { var S = [].slice.call(document.querySelectorAll('select')).filter(function (e) { return !(host && host.contains(e)); });
    return S.filter(function (e) { return /verification\s+report\s+by/i.test(labelFor(e)); })[0] || S.filter(function (e) { return [].some.call(e.options, function (o) { return /\bS\.?H\.?O\b\s*concerned/i.test(txt(o)); }); })[0] || null; }
  /** the certificate details left at "Please Select": shown boxes only, not the reasons or the list's own boxes */
  function certBlank() { var out = []; [].forEach.call(document.querySelectorAll('select'), function (e) { if ((host && host.contains(e)) || !shown(e)) return; var o = e.options[e.selectedIndex], t = o ? txt(o) : '';
      if (!(/^\s*-*\s*(please\s*)?select\b/i.test(t) || String(e.value) === '' || String(e.value) === '-1')) return; var l = labelFor(e); if (l && !/reason|remark|reject|revert|forward|task|user|action|show|entries|search|service/i.test(l) && out.indexOf(l) < 0) out.push(l); });
    /* 29.9.0 a starred (required) text box left empty, like the RBA form's Competent Authority; not the remark, not a box Daftr fills itself */
    [].forEach.call(document.querySelectorAll(TBOX), function (e) { if ((host && host.contains(e)) || !shown(e) || e.disabled || e.readOnly || String(e.value || '').trim() || e.type === 'hidden') return;
      var raw = labelRaw(e); if (!(e.required || e.getAttribute('aria-required') === 'true' || /\*/.test(raw))) return; if (caHit(e) && caName()) return;
      var l = raw.replace(/[:*]/g, '').trim().slice(0, 60); if (l && !/reason|remark|reject|revert|forward|task|user|action|show|entries|search|service|captcha|otp|password|code|report/i.test(l) && out.indexOf(l) < 0) out.push(l); }); return out.slice(0, 8); }
  /** is the SHO's report among the papers this page lists? 1 yes, 0 no, undefined: the page lists no papers */
  function shoPaper() { var t = txt(document.body); if (!/annexure|enclosure|identity proof|address proof|documents?\s+(uploaded|attached|enclosed)|attachment/i.test(t)) return undefined;
    return /concern(ed)?\s+S\.?H\.?O\b|\bS\.?H\.?O\.?\s+concern|report\s+of\s+(the\s+)?S\.?H\.?O\b|police\s+(verification|report)/i.test(t) ? 1 : 0; }
  function prevRemarks() { return F && F._rd ? F._rd.rmk.filter(function (x) { return x.text && x.text.length > 30; }) : []; }
  function copyOf(t) { var P = prevRemarks(); for (var i = P.length - 1; i >= 0; i--) if (sim(t, P[i].text) >= 0.6) return P[i].stage; return ''; }
  var watched = null;
  /* 29.9.1 the income typed in the certificate box after Daftr wrote the remark fills its "Rs [amount]" */
  var incW = 0; function watchInc() { if (incW) return; incW = 1; document.addEventListener('change', function (e) { var t = e.target; try { if (t && t.tagName === 'INPUT' && /income/i.test(labelFor(t))) late(); } catch (x) {} }, true); }
  function watchBox() { watchInc(); var el = remarkBox(F.me.part); if (!el || el === watched) return; watched = el; var tm = 0;
    el.addEventListener('input', function () { clearTimeout(tm); tm = setTimeout(function () { boxCheck(el); }, 700); }); }
  /** 29.9.3 the clause a domicile remark names, against the clause of the application ("1(b)|7"); '' when they agree or either is not known */
  function clMiss(v) { try { if (codeNow() !== 'DOM') return ''; var a = clNorm(clauseOf()); if (!a) return ''; var m = String(v || '').match(/\bclause\s*[-:.]?\s*([12]\s*\(\s*[ab]\s*\)|[1-7](?!\d))/i), r = m ? clNorm('clause ' + m[1]) : ''; return r && r !== a ? r + '|' + a : ''; } catch (e) { return ''; } }
  function boxCheck(el) { if (!el) return; var c = copyOf(el.value), m = missRep(el.value).join(', '), q = clMiss(el.value), lg = el.maxLength > 0 && el.value.length > el.maxLength ? el.value.length + '|' + el.maxLength : '';
    if (c !== LOCAL.copy || m !== (LOCAL.miss || '') || q !== (LOCAL.cmis || '') || lg !== (LOCAL.long || '')) { LOCAL.copy = c; LOCAL.miss = m; LOCAL.cmis = q; LOCAL.long = lg; mark(el, c || m || q || lg ? AMBER : GREEN); drawBar(); render(); } }
  /* Submit: what is in the box goes to Daftr on the next page (the portal leaves this page at once) */
  document.addEventListener('click', function (e) { var b = e.target && e.target.closest && e.target.closest('#SubmitButton,input[type=submit],button[type=submit]'); if (!b || (KIND !== 'form' && KIND !== 'bform') || PORTAL !== 'js' || !F) return;
    var el = remarkBox(F.me.part), t = el ? String(el.value || '').trim() : '', s = histSrc(), c = certNow(), D = F._rd, ac = checkedLab('action'), tk = checkedLab('task'), k = ac ? kindOf(F.me.part, ac, tk) : '';
    SS.set('daftrSub', { t: Date.now(), app: APP, apps: KIND === 'bform' ? BAPPS.slice(0, 60) : [APP], part: F.me.part, task: txt(document.querySelector('h4.shaded_div')).replace(/^Action to be Taken by\s*/i, ''), text: t, copy: t && KIND === 'form' ? copyOf(t) : '', src: s,
      act: ac, to: tk, kind: KIND === 'bform' && k === 'issue' ? 'bulk' : k, rev: LOCAL.dec && LOCAL.dec.kind === k && LOCAL.dec.rs ? LOCAL.dec.rs : null, svc: s0().svc || '', svcName: s0().svc_name || '', taskId: (s && s.task) || taskIdNow(),
      chk: D && KIND === 'form' ? chkBody(APP, D, c) : null }); }, true);
  function checkedLab(type) { var r = document.querySelector('input[type=radio][data-type=' + type + ']:checked'); return r ? lab(r) : ''; }
  function taskIdNow() { var e = document.querySelector('#loggedTaskId,[name=loggedTaskId],#processFlowId,[name=processFlowId]'); return e ? String(e.value || '').split('-')[0] : ''; }

  function render() {
    if (!F) return; var part = F.me.part, H = [], s = F.strip, D = F._rd;
    if (!part) { sheet('<div class="n b">Your post has no part on this form in Daftr.</div>'); return; }
    /* flags */
    var fl = (F.flags || []).map(function (f) { return '<li><b>' + esc((F.flagw && F.flagw[f.kind]) || f.kind) + ':</b> ' + esc(f.text) + '</li>'; });
    if (F.g99 && F.g99.shut) fl.unshift('<li><b>' + 'Return is shut:' + '</b> ' + esc(F.g99.t) + '</li>');
    if (LOCAL.long) fl.unshift('<li><b>Too long for the box:</b> ' + esc(LOCAL.long.split('|')[0]) + ' characters, the box takes ' + esc(LOCAL.long.split('|')[1]) + '. Shorten it before you Submit.</li>');
    if (LOCAL.cmis) fl.unshift('<li><b>Clause not as applied:</b> the remark says clause ' + esc(LOCAL.cmis.split('|')[0]) + ', the application says clause ' + esc(LOCAL.cmis.split('|')[1]) + '. Change the remark before you Submit.</li>');
    if (LOCAL.miss) fl.unshift('<li><b>Report not on this file:</b> the remark names the report of the ' + esc(LOCAL.miss.replace(/, ([^,]*)$/, ' and $1')) + ', but this file has no such stage on JanSugam. Change the remark before you Submit.</li>');
    if (LOCAL.copy) fl.unshift('<li><b>Remark copied:</b> this remark is the same as the ' + esc(short(LOCAL.copy)) + '\'s. Write what you checked yourself. If you Submit it as it is, Daftr flags it to the BCG and the Tehsildar.</li>');
    layout(H, fl);
    var sh = sheet(H.join('')), top = sh.scrollTop; sh.scrollTop = top;
    on('#mf', function () { T.open ? T.open('pnl27', { tab: 'mine' }) : null; });
    on('#od', function () { T.open('c25f', { app: APP }); });
    on('#hd', function () { tog(false); });
    whWire(); wirePh(); wireDr(); wireDec(); wirePb(); wireRr(); wireRrTeh(); wireFo(); wirePs();
    if (!render.once && (fl.length || part === 'ph' || part === 'teh')) { render.once = 1; tog(true); }
  }
  /* ===== 30.0, point 4 of the FREEZE of 1 Jan 2027: the short panel. On top one line that says how the file stands; then only what does
   * not match; then the one thing to do now. All the rest is there, one tap each, and stays open while you work on the same file. ===== */
  var FO = {}, FOA = '';
  function fold(k, t, sm, h, red) { return h ? '<details class="fo" data-f="' + k + '"' + (FO[k] ? ' open' : '') + '><summary><span>' + esc(t) + '</span><small' + (red ? ' class="r"' : '') + '>' + esc(sm || '') + '</small></summary><div class="fb">' + h + '</div></details>' : ''; }
  function wireFo() { [].forEach.call(R.querySelectorAll('details.fo'), function (d) { d.addEventListener('toggle', function () { FO[d.getAttribute('data-f')] = d.open; place(); if (d.open) try { d.scrollIntoView({ block: 'nearest' }); } catch (e) {} }); }); }
  var vdt = function (ic, c, t, w) { return '<div class="vd" id="vd"><i class="' + c + '">' + ic + '</i><div><b>' + esc(t) + '</b>' + (w ? '<span>' + esc(w) + '</span>' : '') + '</div></div>'; };
  /* the same certificate issued earlier to this person, what the BCG answered, and what is only worth knowing (points 15 to 17) */
  function onePart() { var o = F.one, H = []; if (!o) return ''; if (o.i && !(F.flags || []).some(function (f) { return f.kind === 'dup'; })) H.push('<div class="n b" id="one1"><b>Issued earlier:</b> ' + esc(o.i.w) + ({ corr: '<br>The BCG says: a correction is needed.', diff: '<br>The BCG says: another person.' }[o.i.q] || '') + (o.i.qn ? ' ' + esc(o.i.qn) : '') + '</div>');
    if (o.r) H.push('<div class="n b">' + esc(o.r) + '</div>'); if (o.n) H.push('<div class="n b">' + esc(o.n) + '</div>'); return H.join(''); }
  function sugg(N, K) { if (F.me.part !== 'teh') return null; var has = function (L) { for (var i = 0; i < L.length; i++) for (var j = 0; j < OPTS.length; j++) if (OPTS[j].kind === L[i]) return j; return -1; }, i = -1;
    if (rejRoute() || (F.ck && /reject/i.test(String((F.ck.why || [])[0] || '')) && F.ck.st === 'hold')) i = has(['rej']); else if (!N) i = has(['issue', 'rec', 'mark', 'up', 'putup']); else if (K.one) i = has(['back', 'ntv']); else if (K.det || K.vrb || K.sho || K.docs) i = has(['back', 'ntv', 'revert']); else i = has(['ntv', 'revert', 'back']);
    if (!rejRoute() && marking() && has(['mark']) >= 0) i = has(['mark']); return i < 0 ? null : i; }
  function layout(H, fl) { if (FOA !== APP + F.me.part) { FOA = APP + F.me.part; FO = { pb: F.me.part !== 'teh' && !(F.me.part === 'nt' && rrOn()), dec: F.me.part !== 'teh' && !rrOn() }; }
    var part = F.me.part, teh = part === 'teh', D = F._rd, s = F.strip, K = {}, rf = F.rrf || (F.rr && F.rr.faults) || [], fig = part !== 'ph' ? figPart() : '', dead = part === 'nt' || part === 'da' ? rrDead() : '', one = onePart(), ask = LOCAL.dec && LOCAL.dec.ask, dec = decPart() && (F.g99 && !F.g99.shut ? '<div class="hi">' + esc(F.g99.t) + '</div>' : '') + decPart(), ck = F.ck || {};
    (F.flags || []).forEach(function (f) { K[f.kind] = 1; }); if (K.dup) K.one = 1;
    var fb = FIG.bad.filter(function (r) { return !(r.g[0] === 'inc' && K.inc) && !(/^(name|father)$/.test(r.g[0]) && K.name); }), fm = F.fam || {}, fc = part === 'ph' ? [] : fm.cf || [], n = fl.length + rf.length + fb.length + (dead ? 1 : 0) + (fc.length ? 1 : 0), why = '', hold = teh && /^(hold|flag)$/.test(ck.st || '') ? String((ck.why || []).join('; ')).replace(/^On hold:\s*/i, '') : '', mk = teh && !rejRoute() && marking();
    H.push(!D && !F._rderr ? vdt('…', '', 'Reading the remarks of the earlier stages', why) : n ? vdt('!', 'r', n + (n === 1 ? ' thing' : ' things') + ' to look at', why) : hold ? vdt('!', 'a', ck.st === 'hold' ? (/^reject/i.test(hold) ? 'You chose Reject' : 'On hold') : 'Look at it before you issue', /^reject/i.test(hold) ? why : hold + '. ' + why)
      : F._rderr ? vdt('!', 'a', 'Not checked fully', 'The earlier remarks could not be read now. ' + why) : teh && rejRoute() ? vdt('!', 'a', 'Rejection recommended by the Naib Tehsildar', why) : mk ? vdt('i', '', 'A new file, to be marked on', why) : vdt('✓', 'g', 'Nothing is wrong', FIG.n ? 'No flag, and the figures agree in the form and the reports.' : 'No flag on this file.'));
    if (F._rderr) H.push('<div class="n a">The remarks of the earlier stages could not be read now (' + esc(F._rderr) + '). The checks wait for the next opening.</div>');
    /* what does not match */
    H.push(one); if (fl.length) H.push('<div class="sec"><h4>Flags</h4><ul>' + fl.join('') + '</ul></div>'); H.push(rrFaults()); H.push(dead);
    if (FIG.bad.length) H.push('<div class="sec" id="fg1"><h4>Does not match</h4><table class="sx">' + FIG.bad.slice(0, 5).map(function (r) { return '<tr><th>' + esc(r.g[1]) + '</th><td>' + r.V.map(function (v, i) { return v ? esc(FIG.cols[i].h) + ': <b>' + esc(figShow(r.g[0], v)) + '</b>' : ''; }).filter(Boolean).join('<br>') + '</td></tr>'; }).join('') + '</table></div>');
    if (fc.length) H.push('<div class="sec" id="fam1"><h4>Two reports on this family disagree</h4><ul>' + fc.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>');
    if (s && s.mine === false && s.holder && !teh) H.push('<div class="n b">Daftr\'s last reading shows this file with ' + esc(s.holder) + '.</div>');
    /* the one thing to do now */
    var old = part === 'ph' && !(rrOn() && !(F.cert && F.cert.made));   // 29.13.0 the new sheet is the Patwari's report; the old one shows only where it was already made
    var soft = rf.every(function (f) { return /day limit/i.test(f.w || ''); });   // a delay alone is for the Saturday review, not a reason to send the file round again
    if (ask) H.push(dec); else if (teh && rf.length && !rejRoute() && !soft) H.push('<div class="sec"><button class="s big" id="rrret">Return for proper reports</button><button class="big" id="rrasis">Decide as it is</button><div class="hi">Daftr writes the return note naming each fault. You choose whom it goes to and press Submit.</div></div>');
    else if (teh && (D || F._rderr)) { var i = sugg(soft ? n - rf.length : n, K), o = i == null ? null : OPTS[i], d = o && !RSN[o.kind] ? (F.drafts || []).filter(function (x) { return x.kind === o.kind; })[0] : null; if (o) H.push('<div class="sec">' + (d ? '<div class="rm1">' + esc(fillDraft(d.text, F)) + '</div>' : '') + '<button class="s big" id="sg1" data-dc="' + i + '">' + esc(o.label) + (RSN[o.kind] ? ' …' : '') + '</button><div class="hi">' + (RSN[o.kind] ? 'Daftr asks the reasons, ticks it on the form and writes the remark.' : 'Daftr ticks it on the form and writes the remark.') + ' You check, then press Submit yourself.</div>' + (rf.length ? '<button class="dc" id="rrret">Return for proper reports</button>' : '') + '</div>'); else FO.dec = true; }
    if (part === 'da') H.push(fold('pb', 'Documents and checks', pbSm(), pbPart())); if (rrOn()) H.push(rrPart()); if (old) H.push(phPart());
    /* the rest, one tap each */
    var ov = (s0().caused || []).filter(function (c) { return c.over > 0; }), rm = D ? (D.rmk || []).filter(function (x) { return x.text; }) : [], who = rm.map(function (x) { return short(x.stage); }).filter(function (x, i, A) { return A.indexOf(x) === i; });
    H.push(fold('rep', 'Reports and remarks', D ? (who.length ? who.slice(0, 3).join(', ') : 'None yet') : '', rrTeh() + (D ? seenPart() : ''), 0)); if (part !== 'da') H.push(fold('pb', part === 'ph' ? 'What to verify' : 'Documents and checks', teh ? '' : pbSm(), pbPart()));
    if ((fm.L || []).length) H.push(fold('fam', 'Reported earlier on this family', fm.L.length + (fm.L.length === 1 ? ' line' : ' lines'), '<ul>' + fm.L.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>'));
    H.push(fold('fig', 'Side by side', FIG.bad.length ? FIG.bad.length + ' of ' + FIG.n + ' differ' : 'All ' + FIG.n + ' agree', fig, FIG.bad.length)); H.push(fold('day', 'Route and days', ov.length ? (ov[0].name || ov[0].who) + ': ' + ov[0].over + ' over' : '', delayPart() + routePart() + (teh ? scrPart() : ''), ov.length));
    if (!ask) H.push(fold('dec', teh ? 'Other decisions' : 'Your decision', OPTS.length ? OPTS.length + ' on this form' : '', dec)); if (part !== 'ph' || (F.drafts || []).length) H.push(fold('dr', 'Ready remarks', drafts().length ? String(drafts().length) : 'None', drPart()));
    H.push(fold('wh', 'Whole file in one PDF', 'To share or save', whBtn())); H.push(fold('ps', 'Bring back a decision', 'Paste a remark', psPart()));
    H.push('<div class="sec"><button id="mf">My files</button>' + (T.open ? '<button id="od">Open in Daftr</button>' : '') + '<button id="hd">Hide</button></div>'); }
  function pbSm() { var S = pbNow(), L = (S && S.items) || []; return L.length ? L.filter(function (x) { return x.on; }).length + ' of ' + L.length + ' ticked' : ''; }

  /* a remark decided outside (in Claude, on a call) brought back: checked against this box, this file and the calendar, then filled */
  var PST = { app: '', t: '', on: 0 };
  function dtIn(t) { var out = []; String(t).replace(/\b(\d{1,2})[-\/.](\d{1,2})[-\/.](20\d\d)\b/g, function (m, d, mo, y) { var x = y + '-' + ('0' + mo).slice(-2) + '-' + ('0' + d).slice(-2); if (!isNaN(Date.parse(x))) out.push({ m: m, d: x }); return m; }); return out; }
  function psChk(t, el) { var L = [], n = t.length, lim = el && el.maxLength > 0 ? el.maxLength : PORTAL === 'rp' ? 150 : PORTAL === 'aas' ? 900 : 0, td = RRT(), fut = dtIn(t).filter(function (x) { return /\b(by|before|on or before|till|upto|up to|within)\s*$/i.test(t.slice(0, t.indexOf(x.m))); });
    L.push([!lim || n <= lim, lim ? (n <= lim ? 'Fits the box: ' + n + ' of ' + lim + ' letters' : 'Too long: ' + n + ' letters, the box takes ' + lim) : n + ' letters']);
    if (PORTAL === 'rp') { var bad = (t.match(/[^A-Za-z0-9 ,\/\-\s]/g) || []).filter(function (x, i, A) { return A.indexOf(x) === i; }); L.push([!bad.length, bad.length ? 'The portal refuses these signs: ' + bad.join(' ') + '. Daftr takes them out' : 'No sign that the portal refuses']); } else if (PORTAL === 'aas') L.push([!/["'\\]/.test(t), /["'\\]/.test(t) ? 'Quotes stop Auto Appeals. Daftr changes them' : 'No quotes that the portal refuses']);
    fut.slice(0, 3).forEach(function (x) { var sun = new Date(x.d + 'T00:00:00Z').getUTCDay() === 0, hol = (F && F.hol || []).indexOf(x.d) >= 0, past = x.d < td; L.push([!sun && !hol && !past, x.m + (past ? ' is over already' : sun ? ' is a Sunday' : hol ? ' is a holiday' : ' is a working day')]); });
    if (F && F.g99 && /return|resubmit|applicant to/i.test(t)) L.push([!F.g99.shut, F.g99.t]); if (PORTAL === 'js') { var c = clMiss(t), m = missRep(t); if (c) L.push([false, 'It says clause ' + c.split('|')[0] + ', the application says ' + c.split('|')[1]]); if (m.length) L.push([false, 'It names the report of the ' + m.join(' and ') + ', which is not on this file']); } return L; }
  function psPart() { if (PST.app !== APP) PST = { app: APP, t: '', on: 0 }; var el = null; try { el = remarkBox(F && F.me ? F.me.part : 'teh'); } catch (e) {} var T0 = PST.on ? PST.t : '', H = ['<div class="sec"><textarea class="ps" id="pst" placeholder="Paste the remark here. Yahan paste karein.">' + esc(PST.t) + '</textarea>'];
    if (!T0) H.push('<button class="p" id="psc">Check it</button>'); else { H.push(psChk(T0, el).map(function (x) { return '<div class="ck1' + (x[0] ? '' : ' no') + '">' + esc(x[1]) + '</div>'; }).join('')); var A = PORTAL === 'js' && KIND === 'form' ? OPTS.map(function (o, i) { return [o.label, i]; }) : PORTAL === 'rp' && V46 && V46.fard && V46.part === 'teh' && PID('btnProcessApplication') ? [['Back to the Patwari', 'pat'], ['Approve', 'ok'], ['Reject', 'rej']] : [];
      if (A.length) H.push('<div class="hi" style="margin-top:8px">Put it with:</div>' + A.map(function (a) { return '<button class="dc" data-ps="' + a[1] + '">' + esc(a[0]) + '</button>'; }).join('')); H.push('<button class="dc' + (A.length ? '' : ' s') + '" id="psb">Only put it in the box</button><button id="psc">Check again</button>'); }
    return H.join('') + '</div>'; }
  function psTxt() { var t = PST.t.trim(); return PORTAL === 'rp' && typeof RPF46 === 'object' ? RPF46.safe(t.replace(/\.(?=\s|$)/g, ','), 600) : PORTAL === 'aas' ? aasSafe(t) : t; }
  function wirePs() { var a = R.getElementById('pst'); if (!a) return; a.addEventListener('input', function () { PST.t = a.value; PST.on = 0; });
    on('#psc', function () { PST.t = String(R.getElementById('pst').value || ''); if (!PST.t.trim()) return; PST.on = 1; FO.ps = true; psDraw(); }); on('#psb', function () { var el = remarkBox(F && F.me ? F.me.part : 'teh'); if (!el) return note('a', 'No remark box found on this page.'); putIn(el, psTxt()); keepFill(null); tog(false); bar('Your remark is in the box', 'Read it, then press the button of the portal yourself.', [chip('Not submitted yet', 'a')]); });
    on('[data-ps]', function (b) { var k = b.getAttribute('data-ps'); if (PORTAL === 'rp') return rpDo({ k: k, text: psTxt() }); var o = OPTS[Number(k)]; if (o) busy(b, 'Filling', function () { return decide(o, PST.t.trim()); }); }); }
  function psDraw() { var d = R.querySelector('details[data-f="ps"] .fb'); if (!d) return; d.innerHTML = psPart(); wirePs(); place(); }
  var short = function (s) { return /patwari/i.test(s) ? 'Patwari' : /girdawar/i.test(s) ? 'Girdawar' : /naib/i.test(s) ? 'NT' : /dealing|bcg/i.test(s) ? 'BCG' : /tehsildar|issuing/i.test(s) ? 'Tehsildar' : 'earlier stage'; };

  /* the Patwari (board 17): the Daftr report fills all six boxes */
  function phPart() { var c = F.cert, made = c && c.made;
    var sp = F.spot && F.spot.known ? (F.spot.inside ? '<div class="n g">Spot photo inside ' + esc(F.spot.village) + ', as per Daftr\'s village map.</div>' : '<div class="n r">Spot photo taken in ' + esc(F.spot.at) + ', not in ' + esc(F.spot.village) + '. It is flagged to the NT, BCG and Tehsildar.</div>') : '';
    return '<div class="sec"><h4>Daftr report: ' + esc((s0().svc_name) || 'this application') + '</h4>' +
      (made ? '<div class="n g">Your Daftr report is made. Fill puts it in all the boxes: the Patwari Report, Additional Details, the report PDF, the spot photo, the documents PDF, and the NT if there is only one.</div><div class="hi">Daftr report bana hai. Fill dabaayein: sab khaane bhar jaayenge.</div>'
        : '<div class="n a">No Daftr report for this application yet. Open the report: applicant, parentage and village are filled from the application. You add what you found, the spot photo and the documents.</div><div class="hi">Report Daftr mein banaayein, phir yahan Fill dabaayein.</div>') + sp +
      (T.paper ? (made ? '<button class="s" id="pf">Fill from Daftr</button>' : '') + '<button id="po">' + (made ? 'Open report' : 'Make the report') + '</button>' : '<div class="hi">The Patwari\'s report is filled in the Daftr app on the phone.</div>') +
      '<div class="hi">Check, then press Submit yourself. The OTP fills itself from the SMS once you allow it. Jaanch kar khud Submit dabaayein.</div></div>'; }
  var s0 = function () { return (F && F.strip) || {}; };
  function wirePh() {
    on('#po', function () { var ap = (F._rd && F._rd.app) || {}, st = s0(); T.open('c25go', { app: APP, name: ap.name || st.name || '', father: ap.father || st.father || '', village: st.village || (F.cert && F.cert.village) || '' }); });
    on('#pf', function (b) { busy(b, 'Getting the paper', async function () { var P = await T.paper(APP); if (!P) throw new Error('Daftr has no paper for this application.');
      if (typeof window.__daftrFillJS !== 'function') throw new Error('Update the Daftr app.'); var r = window.__daftrFillJS(P);
      var h = r.ok ? '<div class="n g"><b>Filled.</b><ul>' + r.did.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' : '<div class="n r">' + esc(r.why || 'Not filled.') + '</div>';
      if (r.you && r.you.length) h += '<div class="n a"><b>Yours to choose:</b><ul>' + r.you.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
      if (r.checks && r.checks.length) h += '<div class="n a"><b>Check:</b><ul>' + r.checks.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
      var sh = R.getElementById('sh'), d = document.createElement('div'); d.innerHTML = h + '<div class="hi">Check, then press Submit yourself. Jaanch kar khud Submit dabaayein.</div>'; sh.insertBefore(d, sh.firstChild); sh.scrollTop = 0; }); });
  }

  /* ===== 29.13.0 Remarks and reports (his FREEZE 22 Dec 2026, 12:28 PM IST): the sheet of each post on this file, the remark
   * Daftr writes from the answers, Sign and fill (the Daftr PIN; the server's own date in the sign; the signed PDF where Annexure B
   * asks for one, into Upload Report; the remark into the report box). Answers are kept on this device too, so a JanSugam logout
   * or no signal loses nothing. The official presses Submit; Daftr never does. ===== */
  var RRQ = window.RR29Q || null, RRS = { app: '', part: '', D: null, tm: 0, lock: 0, sig: null, pin: 0, max: 0, msg: '', same: null };
  /* the faults and the Tehsildar's part show even if the question bank is missing (a panel loaded alone): never a blank panel */
  function rrFt(f) { return RRQ && RRQ.ft ? RRQ.ft(f) : String(f.w || '') + ': ' + String(f.text || ''); }
  function rrDmy(d) { return RRQ && RRQ.dmy ? RRQ.dmy(d) : String(d || ''); }
  function rrOn() { return !!(RRQ && F && F.rr && F.me && /^(ph|nt|da)$/.test(F.me.part) && KIND === 'form'); }
  function rrX() { var R0 = F.rr || {}, part = F.me.part, D = F._rd || {}, ap = D.app || {}, rt = route() || {}, rp = []; try { rp = pbReps(); } catch (e) {}
    var y = fyNow(), ph = rp.filter(function (r) { return r.k === 'ph'; })[0];
    return { village: R0.village || s0().village || (F.cert && F.cert.village) || '', late: !!(R0.lim && R0.held > R0.lim), pdf: (R0.need || {})[part] === 'pdf', claimed: part === 'ph' && ap.inc ? ap.inc : null,
      fy: (y[0] - 1) + '-' + String(y[0]).slice(2), ph: !!rt.ph, nt: !!rt.nt, phText: (ph && ph.text) || '' }; }
  function rrPre(D) { var part = F.me.part, rp = []; try { rp = pbReps(); } catch (e) {}
    if (part === 'ph' && F.rr.svc === 'DOM') { var c = ''; try { c = clauseNow(); } catch (e) {} if (c) D.cls = c; }
    if (part === 'da') { var S = null; try { S = pbNow(); } catch (e) {} if (S && S.items) { var sp = S.items.filter(function (x) { return x.on && x.k === 'p'; }).map(function (x) { return x.t; }); if (sp.length) D.pap = sp.join(', '); }
      var cl = ''; try { cl = clauseNow(); } catch (e) {} if (cl) D.bas = 'clause ' + cl;
      rp.forEach(function (r) { var t = String(r.text || '').replace(/^\s*(sir|respected sir)[\s,.:-]+/i, '').split(/(?<=[.!?])\s+/)[0] || ''; if (t.length > 160) t = t.slice(0, 157).replace(/\s+\S*$/, '') + '...'; if (t) D[r.k === 'ph' ? 'phf' : 'ntf'] = t; }); } }
  function rrData() { var part = F.me.part; if (RRS.app !== APP || RRS.part !== part) { var m = F.rr.mine, L = LS.get('daftrRr:' + APP + ':' + part), mt = m && m.at ? Date.parse(String(m.at).replace(' ', 'T') + '+05:30') : 0;
      if (L && mt && m.data && Object.keys(m.data).length && !(L.t > mt)) L = null;   /* written later in the Daftr app (the field sheet) */
      RRS = { app: APP, part: part, D: (L && L.D) || (m && m.data && Object.keys(m.data).length ? m.data : null) || {}, tm: 0, lock: !!(m && m.signed_at), sig: m && m.signed_at ? { line: m.sig_line, at: m.signed_at } : null, pin: 0, max: 0, msg: '', same: null };
      if (!L && !(m && m.data && Object.keys(m.data).length)) { rrPre(RRS.D); RRS.pre = F._rd ? 2 : 1; } }
    if (RRS.pre === 1 && F._rd) { RRS.pre = 2; var D0 = {}; rrPre(D0); Object.keys(D0).forEach(function (k) { if (!RRS.D[k]) RRS.D[k] = D0[k]; }); } return RRS.D; }
  function rrText() { return RRQ.remark(F.rr.svc, F.me.part, rrData(), rrX()); }
  function rrSave(now) { var part = F.me.part, D = rrData(); LS.set('daftrRr:' + APP + ':' + part, { D: D, t: Date.now() }); clearTimeout(RRS.tm);
    RRS.tm = setTimeout(function () { T.srv('rrsave', { app_no: APP, part: part, svc: F.rr.svc, data: D, remark: rrText() }).then(function () { var s = R && R.getElementById('rrsv'); if (s) s.textContent = 'Saved ' + hm() + '.'; }).catch(function (e) { var s = R && R.getElementById('rrsv'); if (s) s.textContent = 'Kept on this device; Daftr saves it when the signal is back. ' + (e && e.message ? '(' + e.message + ')' : ''); }); }, now ? 0 : 1200); }
  var rrHi = function (t) { return esc(t).replace(/\[([^\]]{2,60})\]/g, '<mark>[$1]</mark>'); };
  var RRT = function () { var d = new Date(Date.now() + 19800000); return d.toISOString().slice(0, 10); };
  function rrQ(x, D, lock) { var k = x.k, v = D[k], dis = lock ? ' disabled' : '', H = '<div class="rq"><b>' + esc(x.l) + '</b>';
    var seg = function (opts, key, cur) { return '<div class="sg">' + opts.map(function (o) { return '<button data-q9s="' + esc(key) + '" data-q9v="' + esc(o[0]) + '" class="' + (cur === o[0] ? 'on' : '') + '"' + dis + '>' + esc(o[1]) + '</button>'; }).join('') + '</div>'; };
    var inp = function (key, ph, type, val) { return '<input data-q9k="' + esc(key) + '" type="' + (type || 'text') + '"' + (type === 'number' ? ' inputmode="numeric"' : '') + ' placeholder="' + esc(ph || '') + '" value="' + esc(val == null ? '' : val) + '"' + dis + '>'; };
    if (x.t === 'yn') { H += seg([['Y', 'Yes'], ['N', 'No']], k, v); if (v && (v === x.bad || x.both) && x.why) H += inp(k + '_w', x.why, 'text', D[k + '_w']); if (v && v !== x.bad && x.good) H += inp(k + '_g', x.good, 'text', D[k + '_g']); }
    else if (x.t === 'sel') { H += seg(x.o.map(function (o) { return [o, o]; }), k, v); if (x.bad && v === x.bad && x.why) H += inp(k + '_w', x.why, 'text', D[k + '_w']); }
    else if (x.t === 'rec') { H += seg([['R', x.l === 'Recommended for issue?' ? 'Recommended for issue' : 'Recommended'], ['N', 'Not recommended']], 'rec', D.rec); if (D.rec === 'N') H += inp('rec_w', 'Because... (the rule or test that fails)', 'text', D.rec_w); }
    else if (x.t === 'chips' || x.t === 'who') { var on2 = v || []; H += '<div class="sg wr">' + x.o.map(function (o) { return '<button data-q9c="' + esc(k) + '" data-q9v="' + esc(o) + '" class="' + (on2.indexOf(o) >= 0 ? 'on' : '') + '"' + dis + '>' + esc(o) + '</button>'; }).join('') + '</div>' + inp(k + '_o', x.t === 'who' ? 'Names, or someone else' : 'Other, or the numbers and years', 'text', D[k + '_o']); }
    else if (x.t === 'date') H += '<div class="dt">' + inp(k, '', 'date', v) + (lock ? '' : '<button data-q9t="' + esc(k) + '">Today</button>') + '</div>';
    else if (x.t === 'area') H += '<textarea data-q9k="' + esc(k) + '" rows="3" placeholder="' + esc(x.ph || '') + '"' + dis + '>' + esc(v || '') + '</textarea>';
    else { H += inp(k, x.ph || (x.t === 'yr' ? 'e.g. 2005' : x.t === 'rs' ? 'Rs, in figures' : ''), x.t === 'yr' || x.t === 'num' || x.t === 'rs' ? 'number' : 'text', v); if (x.src) H += inp(k + '_s', x.srcl || 'Source and working (e.g. labour Rs 12,000 a month x 12)', 'text', D[k + '_s']); }
    if (k === 'inc' && F.me.part === 'ph') { var X = rrX(); if (X.claimed && v && Number(String(v).replace(/[^0-9]/g, '')) !== Number(X.claimed)) H += '<div class="n a">The application says ' + esc(inr(X.claimed)) + '. Write why your figure differs: it goes in the remark.</div>' + inp('inc_d', 'Why your figure differs', 'text', D.inc_d); }
    if (x.h) H += '<i>' + esc(x.h) + '</i>'; return H + '</div>'; }
  function rrPart() { if (!rrOn()) return ''; var part = F.me.part, R0 = F.rr, svc = R0.svc, X = rrX(), D = rrData(), lock = RRS.lock, need = X.pdf;
    var Q = RRQ.qs(svc, part, X), t = rrText(), L = RRQ.left(svc, part, D, X), sg = R0.sig || {}, H = [];
    var head = { ph: 'Daftr report', nt: 'Your report as NT', da: 'Your remark as BCG' }[part] + ': ' + (RRQ.name(svc) || 'this application');
    H.push('<div class="sec" id="rr"><h4>' + esc(head) + '</h4><div class="hi">' + (need ? 'Annexure B: a signed PDF report, and the main finding in the remark.' : 'Annexure B: a remark is enough here, no PDF.') + (R0.lim ? ' Days used: ' + R0.held + ' of your ' + R0.lim + (R0.turns > 1 ? ', your turns together' : '') + '.' : '') + ' <span id="rrsv">Saved after every answer.</span></div>');
    if ((R0.earlier || []).length && part !== 'nt') H.push('<div class="n b"><b>Earlier applications of the same person:</b><ul>' + R0.earlier.slice(0, 5).map(function (e) { return '<li>' + esc(e.app) + ' · ' + esc(e.svc) + (e.applied ? ', ' + esc(RRQ.dmy(e.applied)) : '') + ': ' + esc(e.st) + '</li>'; }).join('') + '</ul></div>');
    if (part === 'ph' && R0.spot) H.push('<div class="n ' + (R0.spot.known ? R0.spot.inside ? 'g' : 'r' : 'b') + '">' + esc(R0.spot.line) + '</div>');
    if (lock) H.push('<div class="n g"><b>Signed and locked.</b> ' + esc((RRS.sig && RRS.sig.line) || '') + '</div>');
    Q.forEach(function (x) { H.push(rrQ(x, D, lock)); });
    if (part === 'ph' && !lock) H.push('<div class="rq"><b>Spot photo</b>' + (R0.spot ? '' : '<i>Taken at the house. Daftr checks it is inside the village and puts it in the signed PDF.</i>') + '<label class="fb"><input type="file" accept="image/*" capture="environment" id="rrph"> ' + (R0.spot ? 'Take it again' : 'Take the spot photo') + '</label><i>Photo in the gallery or on WhatsApp? Add it in Daftr, on this file: Daftr reads the place written on it. Then come back here.</i><button id="rrpl">I added it in Daftr</button></div>');
    H.push('<h4 style="margin-top:10px">Remark Daftr makes from your answers</h4><div class="rmk" id="rrt">' + rrHi(t) + '</div>');
    H.push('<div id="rrl">' + rrLeft(L, t) + '</div>');
    if (need && !lock) H.push(!sg.sign ? '<div class="n a">Your sign and stamp are not in Daftr yet: Daftr app, Me, My sign and stamp. The Tehsildar approves them once.</div>' : sg.sign !== 'ok' ? '<div class="n a">' + (sg.sign === 'no' ? 'The Tehsildar asked for your sign again: Daftr app, Me, My sign and stamp.' : 'Your sign waits for the Tehsildar\'s approval.') + '</div>' : !sg.pin ? '<div class="n a">Set your own Daftr PIN first (Daftr, Me, Change PIN): the first PIN cannot sign.</div>' : '');
    if (RRS.msg) H.push(RRS.msg);
    var ok = !L.length && (!need || (sg.sign === 'ok' && sg.pin));
    if (lock) H.push('<button class="s" id="rrfa">Fill again</button><button id="rrch">Change (needs a fresh signature)</button>');
    else if (RRS.pin) H.push('<div class="rq"><b>Your Daftr PIN</b><input type="password" inputmode="numeric" autocomplete="off" maxlength="8" id="rrpin"><i>The date and time of signing are Daftr\'s own, not this phone\'s.</i></div><button class="s" id="rrgo">Sign and fill</button><button id="rrno">Cancel</button>');
    else H.push('<button class="s" id="rrsg"' + (ok ? '' : ' disabled') + '>' + (need ? 'Sign and fill' : part === 'da' ? 'Put in the Remarks box' : 'Put in the report box') + '</button>');
    H.push('<div class="hi">' + (need ? 'Sign and fill asks your Daftr PIN, makes the signed PDF, attaches it to Upload Report and puts the remark in the report box. Locked after signing.' : 'The remark goes in the box; Daftr keeps a copy.') + ' Then you press Submit on JanSugam yourself. Jaanch kar khud Submit dabaayein.</div></div>');
    return H.join(''); }
  function rrLeft(L, t) { var h = ''; if (L.length) h += '<div class="n a"><b>Still to answer:</b> ' + esc(L.slice(0, 4).join('; ')) + (L.length > 4 ? ', and ' + (L.length - 4) + ' more' : '') + '.</div>';
    if (t.length > 1590) h += '<div class="n a">The remark is ' + t.length + ' characters: JanSugam\'s box takes about 1,600. Shorten your answers.</div>';
    if (RRS.same) h += '<div class="n r"><b>Same remark:</b> 9 in 10 words are your remark on ' + esc(RRS.same.app) + (RRS.same.at ? ' (' + esc(RRQ.dmy(RRS.same.at)) + ')' : '') + '. Write this file\'s own facts.</div>'; return h; }
  function rrSoft() { var t = rrText(), L = RRQ.left(F.rr.svc, F.me.part, rrData(), rrX()), a = R.getElementById('rrt'), b = R.getElementById('rrl'), c = R.getElementById('rrsg'), sg = F.rr.sig || {}, need = rrX().pdf;
    if (a) a.innerHTML = rrHi(t); if (b) b.innerHTML = rrLeft(L, t); if (c) c.disabled = !(!L.length && (!need || (sg.sign === 'ok' && sg.pin))); }
  /* after a typed answer: redraw once the next field has the focus, and give it back its focus (the keyboard stays up) */
  function rrKeep() { var a = (R && R.activeElement) || document.activeElement, k = a && a.getAttribute && a.getAttribute('data-q9k'), pos = null; try { pos = a.selectionStart; } catch (e) {}
    rrRedraw(); if (!k) return; var n = R && R.querySelector('[data-q9k="' + k + '"]'); if (!n) return; try { n.focus(); if (pos != null && n.setSelectionRange) n.setSelectionRange(pos, pos); } catch (e) {} }
  function rrRedraw() { var el = R && R.getElementById('rr'); if (!el) return render(); var d = document.createElement('div'); d.innerHTML = rrPart(); if (d.firstChild) el.replaceWith(d.firstChild); wireRr(); }
  var rrSameT = 0;
  function wireRr() { if (!rrOn()) return; var D = rrData();
    on('[data-q9s]', function (b) { var k = b.getAttribute('data-q9s'), v = b.getAttribute('data-q9v'); D[k] = D[k] === v ? '' : v; rrSave(); rrRedraw(); });
    on('[data-q9c]', function (b) { var k = b.getAttribute('data-q9c'), v = b.getAttribute('data-q9v'), L = (D[k] || []).slice(), i = L.indexOf(v); if (i >= 0) L.splice(i, 1); else L.push(v); D[k] = L; rrSave(); rrRedraw(); });
    on('[data-q9t]', function (b) { D[b.getAttribute('data-q9t')] = RRT(); rrSave(); rrRedraw(); });
    [].forEach.call(R.querySelectorAll('[data-q9k]'), function (el) { var k = el.getAttribute('data-q9k'), f = function () { D[k] = el.value; rrSave(); rrSoft();
        if (F.me.part === 'da') { clearTimeout(rrSameT); rrSameT = setTimeout(function () { T.srv('rrsame', { app_no: APP, text: rrText() }).then(function (r) { RRS.same = r && r.hit; rrSoft(); }).catch(function () {}); }, 1500); } };
      el.addEventListener('input', f); el.addEventListener('change', function () { f(); if (/^(inc|.*_w|.*_g)$/.test(k) || el.type === 'date') setTimeout(rrKeep, 0); }); });
    on('#rrsg', function () { if (rrX().pdf) { RRS.pin = 1; RRS.msg = ''; rrRedraw(); var p = R.getElementById('rrpin'); if (p) try { p.focus(); } catch (e) {} } else rrFill(null); });
    on('#rrno', function () { RRS.pin = 0; rrRedraw(); });
    on('#rrgo', function (b) { var p = R.getElementById('rrpin'), pin = p ? p.value : ''; if (!/^\d{4,8}$/.test(pin)) { RRS.msg = '<div class="n r">Type your Daftr PIN.</div>'; return rrRedraw(); }
      busy(b, 'Signing', async function () { try { await rrFill(pin); } catch (e) { RRS.msg = '<div class="n r">' + esc(e && e.message || e) + '</div>'; RRS.pin = /PIN/i.test(String(e && e.message)) ? 1 : 0; rrRedraw(); } }); });
    on('#rrfa', function (b) { busy(b, 'Filling', async function () { try { await rrFill('again'); } catch (e) { RRS.msg = '<div class="n r">' + esc(e && e.message || e) + '</div>'; rrRedraw(); } }); });
    on('#rrch', function () { if (!window.confirm || window.confirm('Change the signed report? It needs a fresh signature.')) T.srv('rrsave', { app_no: APP, part: F.me.part, svc: F.rr.svc, data: D, remark: rrText(), unlock: 1 }).then(function () { RRS.lock = 0; RRS.sig = null; F.rr.mine = Object.assign(F.rr.mine || {}, { signed_at: '', sig_line: '' }); rrRedraw(); }).catch(function (e) { RRS.msg = '<div class="n r">' + esc(e.message) + '</div>'; rrRedraw(); }); });
    on('#rrpl', function (b) { busy(b, 'Looking', async function () { try { var q = await T.srv('file', { portal: 'js', app_no: APP }), n = q && q.rr && q.rr.spot, o = F.rr.spot; if (n) F.rr.spot = n; RRS.msg = !n ? '<div class="n a">No photo of the spot is in Daftr for this application yet.</div>' : o && o.at === n.at ? '<div class="n b">This is the photo that was already here.</div>' : ''; } catch (e) { RRS.msg = '<div class="n r">' + esc(e && e.message || e) + '</div>'; } rrRedraw(); }); });
    var ph = R.getElementById('rrph'); if (ph) ph.addEventListener('change', function () { var f = ph.files && ph.files[0]; if (!f) return; RRS.msg = '<div class="n b">Saving the photo...</div>'; rrRedraw(); rrPhoto(f).then(function (r) { F.rr.spot = r.spot ? Object.assign({ line: r.line }, r.spot) : { line: r.line }; RRS.msg = ''; rrRedraw(); }).catch(function (e) { RRS.msg = '<div class="n r">' + esc(e && e.message || e) + '</div>'; rrRedraw(); }); });
  }
  function rrGeo() { return new Promise(function (res) { if (!navigator.geolocation) return res(null); var done = 0, t = setTimeout(function () { if (!done) { done = 1; res(null); } }, 6000);
    try { navigator.geolocation.getCurrentPosition(function (p) { if (done) return; done = 1; clearTimeout(t); res({ lat: p.coords.latitude, lng: p.coords.longitude }); }, function () { if (!done) { done = 1; clearTimeout(t); res(null); } }, { enableHighAccuracy: true, timeout: 5500, maximumAge: 120000 }); } catch (e) { clearTimeout(t); res(null); } }); }
  async function rrPhoto(file) { var url = await new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = function () { rej(new Error('The photo could not be read.')); }; r.readAsDataURL(file); });
    var im = await rrImg(url); if (!im) throw new Error('The photo could not be read.'); var k = Math.min(1, 1280 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    var g = await rrGeo(); return T.srv('rrphoto', { app_no: APP, img: c.toDataURL('image/jpeg', 0.7), lat: g ? g.lat : '', lng: g ? g.lng : '' }); }
  function rrImg(src) { return new Promise(function (res) { if (!src) return res(null); var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { res(null); }; im.src = src; }); }
  function rrUp() { var M = labels().filter(function (m) { return m.el.type === 'file' && !(host && host.contains(m.el)); }); var hit = M.filter(function (m) { return /Upload Report/i.test(m.t); })[0] || M.filter(function (m) { return /report/i.test(m.t) && /pdf/i.test(m.t); })[0] || M.filter(function (m) { return /pdf/i.test(m.t) && !/additional/i.test(m.t); })[0];
    return hit ? hit.el : null; }
  /** Sign and fill: pin = the Daftr PIN, 'again' = fill once more from the signed report, null = a remark only (no PDF, no PIN) */
  async function rrFill(pin) { var part = F.me.part, R0 = F.rr, X = rrX(), D = rrData(), t = rrText(), did = [], you = [], s = null;
    var left = RRQ.left(R0.svc, part, D, X); if (left.length && pin !== 'again') throw new Error('Still to answer: ' + left.slice(0, 3).join('; ') + '.');
    if (X.pdf) { s = await T.srv('rrsign', { app_no: APP, part: part, pin: pin === 'again' ? '' : pin, data: pin === 'again' ? null : D, remark: pin === 'again' ? null : t, svc: R0.svc, again: pin === 'again' ? 1 : 0 });
      RRS.lock = 1; RRS.sig = { line: s.line, at: s.at }; RRS.pin = 0; F.rr.mine = Object.assign(F.rr.mine || {}, { signed_at: s.at, sig_line: s.line, data: D, remark: s.remark || t }); t = s.remark || t; }
    else await T.srv('rrsave', { app_no: APP, part: part, svc: R0.svc, data: D, remark: t });
    var bx = remarkBox(part); if (bx) { putIn(bx, t); did.push((labelFor(bx) || 'Report box') + ': the remark put in'); } else you.push('No report box found on this form: copy the remark from here.');
    if (X.pdf && s) { var inp = rrUp(); var pdf = await rrPdf(s, D, X, t, inp); var nm = String(APP).replace(/\//g, '-') + ' ' + (part === 'nt' ? 'NT' : 'Patwari') + ' report.pdf';
      if (!inp) { you.push('No Upload Report box on this form.'); }
      else { var kb = Math.round(pdf.length / 1024); if (RRS.max && kb > RRS.max) you.push('The signed PDF is ' + kb + ' KB; JanSugam takes up to ' + RRS.max + ' KB. Not attached.'); else { putFile(inp, pdf, nm); did.push((labelFor(inp) || 'Upload Report') + ': the signed PDF attached (' + kb + ' KB)'); var an = document.getElementById(inp.id + '_additionalDoc'); if (an && !an.value) setVal(an, part === 'nt' ? 'Naib Tehsildar report' : 'Patwari report'); } } }
    T.srv('rrfill', { app_no: APP, part: part }).catch(function () {}); LS.set('daftrRr:' + APP + ':' + part, null);
    RRS.msg = '<div class="n g"><b>Filled.</b><ul>' + did.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' + (you.length ? '<div class="n a"><ul>' + you.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' : '') + '<div class="hi">Check, then press Submit on JanSugam yourself. Jaanch kar khud Submit dabaayein.</div>';
    rrRedraw(); try { (bx || document.getElementById('SubmitButton') || document.body).scrollIntoView({ block: 'center' }); } catch (e) {} }
  /** the signed report: one A4 page (the answers, the remark, the spot photo, the sign and stamp with Daftr's date written in) */
  async function rrPdf(s, D, X, t, inp) { var W = 1240, HH = 1754, M = 90, c = document.createElement('canvas'); c.width = W; c.height = HH; var g = c.getContext('2d'), part = F.me.part, R0 = F.rr, ap = (F._rd && F._rd.app) || {}, st = s0();
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, HH); g.fillStyle = '#111'; g.textBaseline = 'alphabetic';
    var font = function (sz, b) { g.font = (b ? 'bold ' : '') + sz + 'px Arial, Helvetica, sans-serif'; };
    var lines = function (text, w) { var L = [], l = ''; String(text || '').replace(/[–—]/g, '-').split(/\s+/).forEach(function (x) { var tt = l ? l + ' ' + x : x; if (l && g.measureText(tt).width > w) { L.push(l); l = x; } else l = tt; }); if (l) L.push(l); return L; };
    var y = 100, post = String(R0.post || (part === 'nt' ? 'Naib Tehsildar' : 'Patwari'));
    font(36, 1); g.textAlign = 'center'; g.fillText(part === 'nt' ? 'REPORT OF THE NAIB TEHSILDAR' : 'REPORT OF THE ' + post.toUpperCase(), W / 2, y); y += 46;
    font(26); g.fillText((RRQ.name(R0.svc) || 'Certificate') + ' · Application No. ' + APP, W / 2, y); y += 52; g.textAlign = 'left';
    var who = [ap.name || st.name || '', ap.father || st.father ? 'parentage ' + (ap.father || st.father) : '', X.village ? 'R/o ' + X.village : '', R0.tehsil ? 'Tehsil ' + R0.tehsil : ''].filter(Boolean).join(', ');
    font(24); lines('Applicant: ' + (who || '[as in the application]'), W - 2 * M).forEach(function (l) { g.fillText(l, M, y); y += 32; });
    y += 6; g.strokeStyle = '#333'; g.lineWidth = 2; g.beginPath(); g.moveTo(M, y); g.lineTo(W - M, y); g.stroke(); y += 40;
    var c2 = M + 440, w2 = W - M - c2; RRQ.rows(R0.svc, part, D, X).forEach(function (r) { font(22, 1); var A = lines(r[0], c2 - M - 24); font(22); var B = lines(r[1], w2), n = Math.max(A.length, B.length); if (y + n * 29 > 1150) return;
      font(22, 1); A.forEach(function (l, i) { g.fillText(l, M, y + i * 29); }); font(22); B.forEach(function (l, i) { g.fillText(l, c2, y + i * 29); }); y += n * 29 + 12; });
    y += 14; font(24, 1); g.fillText('Remark', M, y); y += 34; font(22); lines(t, W - 2 * M).slice(0, 10).forEach(function (l) { g.fillText(l, M, y); y += 29; });
    var by = Math.max(y + 40, 1330), ph = s.photo ? await rrImg(s.photo) : null;
    if (ph) { var pw = 400, phh = Math.round(ph.height * pw / ph.width); if (phh > 300) { phh = 300; pw = Math.round(ph.width * phh / ph.height); } g.drawImage(ph, M, by, pw, phh); font(17); lines(s.photoLine || 'Spot photo', 460).slice(0, 3).forEach(function (l, i) { g.fillText(l, M, by + phh + 24 + i * 21); }); }
    var sg = await rrImg(s.sign), sp = await rrImg(s.stamp), sx = W - M;
    if (sp) { var spw = 230, sph = Math.round(sp.height * spw / sp.width); if (sph > 200) { sph = 200; spw = Math.round(sp.width * sph / sp.height); } g.drawImage(sp, sx - 560, by + 10, spw, sph); }
    if (sg) { var sw = 300, sh2 = Math.round(sg.height * sw / sg.width); if (sh2 > 140) { sh2 = 140; sw = Math.round(sg.width * sh2 / sg.height); } g.drawImage(sg, sx - sw, by + 30, sw, sh2);
      /* the real date of reporting, written by Daftr into the sign (his decision 22 Dec, 12:17 PM): it cannot be typed */
      g.save(); g.fillStyle = '#1E3A8A'; font(26, 1); g.translate(sx - sw + 6, by + 30 + sh2 + 30); g.rotate(-0.04); g.fillText(s.date || '', 0, 0); g.restore(); }
    font(23, 1); g.textAlign = 'right'; g.fillText(post, sx, by + 250); font(21); g.fillText(R0.name || '', sx, by + 280); g.textAlign = 'left';
    g.fillStyle = '#333'; font(19); lines(s.line || '', W - 2 * M).forEach(function (l, i) { g.fillText(l, M, HH - 96 + i * 24); });
    RRS.max = inp ? parseFloat(((inp.parentNode && inp.parentNode.querySelector('[name=doc_maxImageSize]')) || {}).value || '0') || 0 : 0;
    var q = 0.75, b = null; for (var k = 0; k < 5; k++) { var u = c.toDataURL('image/jpeg', q), bs = atob(u.split(',')[1]); b = new Uint8Array(bs.length); for (var i = 0; i < bs.length; i++) b[i] = bs.charCodeAt(i); if (!RRS.max || b.length / 1024 < RRS.max * 0.9) break; q = Math.max(0.3, q - 0.12); }
    return pdfOf([{ bytes: b, w: W, h: HH }]); }
  /* faults on this file (the 12 checks of the office order), for every official who opens it: the official, the BCG and the Tehsildar */
  function rrFaults() { var L = (F.rrf || (F.rr && F.rr.faults) || []); if (!L.length) return '';
    var W = { ph: 'Patwari', gq: 'Girdawar', nt: 'NT', da: 'BCG', teh: 'Tehsildar' };
    return '<div class="sec"><h4>Faults on this file (' + L.length + ')</h4><ul>' + L.slice(0, 12).map(function (f) { return '<li><b>' + esc(W[f.post] || 'Step') + (rrFt(f) === f.text ? ':' : ', ' + esc(f.w) + ':') + '</b> ' + esc(f.text) + '</li>'; }).join('') + '</ul><div class="hi">Shown to the official, the BCG and the Tehsildar' + (F.rr && F.rr.order ? '; counted in the Saturday review.' : '. Counted once the office order\'s date is set.') + '</div></div>'; }
  /* the Tehsildar before deciding: each step's report, the PDF where needed, its faults; Return for proper reports */
  function rrTeh() { if (!(F && F.rr && F.me && F.me.part === 'teh')) return ''; var R0 = F.rr, st = (R0.steps || []).filter(function (s) { return s.post !== 'teh' && (s.kind === 'rep' || s.kind === 'put'); }), L = F.rrf || R0.faults || [], W = { ph: 'Patwari', gq: 'Girdawar', nt: 'Naib Tehsildar', da: 'BCG' };
    if (!st.length && !L.length) return '';
    var H = ['<div class="sec" id="rrteh"><h4>Reports on this file</h4>'];
    st.forEach(function (s) { var fl = L.filter(function (f) { return f.post === s.post && (!f.at || !s.p || f.at === s.p); }), need = (R0.need || {})[s.post] === 'pdf';
      H.push('<div class="rk"><b>' + esc(W[s.post] || s.post) + '</b> <span>' + esc(s.p ? rrDmy(s.p) : '') + (need ? (s.pdf === '1' ? ' · signed PDF attached' : s.pdf === '0' ? ' · no PDF' : '') : '') + '</span>' + (s.text ? '<p>' + esc(clip(s.text, 300)) + '</p>' : '<p class="nil">' + (s.read ? 'No remark.' : 'Not read yet.') + '</p>') + (fl.length ? '<div class="n r">' + fl.map(function (f) { return esc(rrFt(f)); }).join('<br>') + '</div>' : '') + '</div>'); });
    H.push('</div>'); return H.join(''); }
  function rrRetText() { var L = F.rrf || (F.rr && F.rr.faults) || [], W = { ph: 'Patwari', gq: 'Girdawar', nt: 'Naib Tehsildar', da: 'BCG' }, n = 0;
    return 'Returned for proper reports. ' + L.slice(0, 8).map(function (f) { return (++n) + '. ' + (W[f.post] || 'Report') + ': ' + String(f.text).replace(/[.]+$/, '') + '.'; }).join(' ') + ' Report afresh with your own finding, its source, and the reason for any delay, as directed in the office order.'; }
  function wireRrTeh() { on('#rrret', function (b) { var o = null; try { o = pbOpt(function (x, l, tl) { return /back|return|revert|dealing|naib|patwari/i.test(l + ' ' + tl) && !/citizen|applicant|edit|issue|approv|reject/i.test(l + ' ' + tl); }); } catch (e) {}
      if (o) return busy(b, 'Filling', async function () { await decide(o, rrRetText()); });
      var bx = remarkBox('teh'); if (bx) putIn(bx, rrRetText()); else note('a', 'No remark box found on this form.'); note('a', 'Choose on the form whom it goes back to.'); });
    on('#rrasis', function () { FO.dec = true; render(); var d = R.querySelector('details[data-f="dec"]'); if (d) try { d.scrollIntoView({ block: 'start' }); } catch (e) {} }); }
  /* the unused "PH" login on the NT's form: marked, with the halqa's own login named (his 17 Dec answer: PH Dhandal) */
  function rrDead() { var R0 = F && F.rr, d = R0 && R0.dead; if (!d || !(d.logins || []).length) return ''; var bad = [], N = d.logins.map(norm);
    [].forEach.call(document.querySelectorAll('input[type=radio][data-type=user],input[type=radio][name*=user i]'), function (r) { var l = lab(r) || r.value || ''; if (N.indexOf(norm(String(l).replace(/\s*designation\s*:.*$/i, ''))) >= 0) { bad.push(r); mark(r.closest('label') || r, RED); } });
    if (!bad.length) return ''; var on2 = bad.some(function (r) { return r.checked; });
    return '<div class="n ' + (on2 ? 'r' : 'a') + '"><b>Sending it to the "' + esc(d.logins[0]) + '" login?</b> Nobody works on that login' + (d.n ? ': ' + d.n + (d.n === 1 ? ' file is' : ' files are') + ' stuck there now' : '') + '.' + (d.to ? ' Send it to ' + esc(d.to) + ' instead.' : ' Send it to the Patwari of the halqa instead.') + '</div>'; }

  /* which step caused the delay (his idea 4, 19 Dec 3:10 PM): each step over its time, as the Saturday scorecard counts it */
  function delayPart() { var C = (s0().caused || []).filter(function (c) { return c.over > 0; }); if (!C.length) return '';
    return '<div class="sec"><h4>Delay caused by</h4>' + C.map(function (c, i) { return '<div class="n ' + (i ? 'a' : 'r') + '"><b>' + esc(c.name || c.who) + '</b>' + (c.post ? ' (' + esc(c.post) + ')' : '') + ': ' + c.over + (c.over === 1 ? ' day' : ' days') + ' over the step\'s time</div>'; }).join('') +
      '<div class="hi">The same days count in the Saturday scorecard, against the person who held the file.</div></div>'; }

  /* side by side (his idea 1): what the application, each stage and the certificate box say; red where one differs */
  var COLN = function (st) { return short(st) === 'earlier stage' ? String(st).slice(0, 14) : short(st); };
  function certFigs() { var o = {}; labels().forEach(function (m) { var e = m.el; if ((host && host.contains(e)) || e.tagName === 'TEXTAREA' || /^(radio|checkbox|file|hidden|button|submit)$/.test(e.type || '')) return;
      var v = e.tagName === 'SELECT' ? txt(e.options[e.selectedIndex]) : String(e.value || '').trim(); if (v && !/^select$/i.test(v) && !(m.t in o)) o[m.t] = v; }); return figOf(o, ''); }
  function figKey(k, v) { v = String(v == null ? '' : v); if (k === 'inc' || k === 'res') { var n = digits(v); return n == null ? '' : String(n); } if (k === 'dob') return v.replace(/\D/g, '');
    if (k === 'land') { var m = v.match(/([\d.]+)\s*kanal(?:\s*([\d.]+)\s*marla)?/i), mm = v.match(/([\d.]+)\s*marla/i); return m ? String(Number(m[1]) * 20 + Number(m[2] || 0)) : mm ? String(Number(mm[1])) : norm(v); } return k === 'say' ? v : norm(v); }
  function figShow(k, v) { return k === 'inc' && digits(v) != null ? inr(digits(v)) : String(v); }
  var FIG = { bad: [], n: 0, k: {} };
  function figPart() { FIG = { bad: [], n: 0, k: {} }; var D = F._rd; if (!D) return ''; var cols = [];
    if (D.app && Object.keys(D.app).some(function (k) { return D.app[k] && FIGS.some(function (g) { return g[0] === k; }); })) cols.push({ h: 'Application', f: D.app });
    var seen = {}; (D.rmk || []).forEach(function (x) { var h = COLN(x.stage), f = x.fig || {}; if (!Object.keys(f).length) return; if (seen[h] != null) cols[seen[h]] = { h: h, f: f }; else { seen[h] = cols.length; cols.push({ h: h, f: f }); } });
    if (F.me.part === 'da' || F.me.part === 'teh') { var cf = certFigs(); if (Object.keys(cf).length) cols.push({ h: 'Certificate now', f: cf }); }
    var rows = FIGS.map(function (g) { var V = cols.map(function (c) { return c.f[g[0]] || ''; }), n = V.filter(Boolean).length; return { g: g, V: V, n: n }; }).filter(function (r) { return r.n >= 2 || (r.g[0] === 'say' && r.n >= 1); });
    if (!rows.length || cols.length < 2) return '';
    var bad = 0, body = rows.map(function (r) { var b0 = bad, K = r.V.map(function (v) { return v ? figKey(r.g[0], v) : ''; }), cnt = {}; K.forEach(function (k) { if (k) cnt[k] = (cnt[k] || 0) + 1; });
      var top = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; }), tie = top.length > 1 && cnt[top[0]] === cnt[top[1]];
      return '<tr><th>' + esc(r.g[1]) + '</th>' + r.V.map(function (v, i) { var red = v && top.length > 1 && (tie || K[i] !== top[0]); if (red) bad++; return '<td' + (red ? ' class="bad"' : '') + '>' + (v ? esc(figShow(r.g[0], v)) : '<span class="nil">-</span>') + '</td>'; }).join('') + '</tr>' + (bad > b0 ? (FIG.bad.push(r), FIG.k[r.g[0]] = 1, '') : ''); }).join(''); FIG.n = rows.length; FIG.cols = cols;
    return '<div class="sec"><h4>Side by side</h4><div class="tw"><table class="sx"><tr><th></th>' + cols.map(function (c) { return '<th>' + esc(c.h) + '</th>'; }).join('') + '</tr>' + body + '</table></div>' +
      (bad ? '<div class="n r">Red: differs from the others. See that the remarks say why, or correct it before you ' + (F.me.part === 'teh' ? 'issue' : 'forward') + '.</div>' : '<div class="n g">The figures agree across the application, the reports' + (F.me.part === 'da' || F.me.part === 'teh' ? ' and the certificate' : '') + '.</div>') +
      '<div class="hi">Figures are read from the forms and the remark texts. Daftr changes nothing on the form.</div></div>'; }

  /* the Tehsildar (board 22): scrutiny before issue; only files with no flags count as cleared for the Pool */
  function scrPart() { var n = (F.flags || []).length + (LOCAL.copy ? 1 : 0), sc = F.scr;
    return '<div class="sec"><h4>Daftr scrutiny</h4>' +
      (n ? '<div class="n a">' + n + (n === 1 ? ' flag' : ' flags') + ' above. If you issue, Daftr notes it as "Issue anyway". Only files with no flags, or issued anyway, count as cleared for the Pool for Bulk Issuance.</div>' : '<div class="n g">No flags in the reports and the application.</div>') +
      (sc ? '<div class="hi">Your last choice in Daftr: ' + esc({ Y: 'Issue (no flags)', X: 'Issue anyway', N: 'Revert or reject', W: 'Waiting (flags)' }[sc.ok] || sc.ok) + ', ' + esc(String(sc.at).slice(0, 16)) + '.</div>' : '') + '</div>'; }

  /* ---------- 29.4 the certificate brain (plan step 3, FROZEN 21 Dec 2026): this file's playbook, made from the office's own
   * proformas; a checklist for each post; the remark written from what was ticked and from this file's own JanSugam history.
   * Only reports with a done stage on this file are named (his rule, 21 Dec 2:46 AM). Daftr never presses Submit. ---------- */
  var PBK = { app: '', s: {}, cl: '', o: '' };
  function clNorm(s) { var t = String(s || ''), m = t.match(/\b([12])\s*\(\s*([ab])\s*\)/i) || t.match(/\b([12])\s*([ab])\b/i); if (m) return m[1] + '(' + m[2].toLowerCase() + ')';
    m = t.match(/clause\s*[-:.]?\s*([1-7])\b/i) || t.match(/^\s*([3-7])\b/); return m ? m[1] : ''; }
  function pbNow() { var P = F && F.pb; if (!P || P.rp) return null; if (PBK.app !== APP) PBK = { app: APP, s: {}, cl: '', o: '' };
    var read = clNorm(clauseOf()), cl = read || PBK.cl || P.clause || '', C = (P.cls || []).filter(function (x) { return x.c === cl; })[0] || null;
    var field = P.fcl ? (cl ? (P.fcl.indexOf(cl) >= 0 ? 'yes' : 'no') : 'clause') : P.field || '';
    var items = (F.me.part === 'da' ? P.base || [] : []).concat(C ? C.papers : P.cls ? [] : P.papers || []).map(function (t) { return { k: 'p', t: t }; }).concat((C ? C.tests : P.cls ? [] : P.tests || []).map(function (t) { return { k: 't', t: t }; }));
    items.forEach(function (x, i) { x.i = i; x.on = !!PBK.s[cl + '|' + x.t]; });
    return { P: P, cl: cl, read: read, C: C, field: field, items: items }; }
  /** the Patwari's and the NT's reports this file has, as done stages in its JanSugam history, with what each said */
  /* 29.9.4 JanSugam lists the stages newest first: each post's report is its newest stage by date (the NT's own report stage before
   * the NT's earlier "verify and report" to the Patwari), not the last row of the list, which was the oldest */
  var dkey = function (s) { s = String(s || ''); var m = s.match(/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})(?:\D+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/), p = function (x) { return ('0' + (x || 0)).slice(-2); };
    if (m) return m[3] + p(m[2]) + p(m[1]) + p(m[4]) + p(m[5]) + p(m[6]); m = s.match(/(\d{4})-(\d{2})-(\d{2})(?:\D+(\d{2}):(\d{2})(?::(\d{2}))?)?/); return m ? m[1] + m[2] + m[3] + p(m[4]) + p(m[5]) + p(m[6]) : ''; };
  function newest(L, f) { var b = null, bk = ''; for (var i = 0; i < L.length; i++) { var k = dkey(f(L[i])); if (b === null || (k && k > bk)) { b = L[i]; if (k) bk = k; } } return b; }
  /** a post's own stage: for the NT, the stage with "report" in its name when there is one */
  function postStages(L, re, rep, f) { var M = (L || []).filter(function (x) { return re.test(f(x)); }), R = rep ? M.filter(function (x) { return /report/i.test(f(x)); }) : []; return R.length ? R : M; }
  var clip = function (s, n) { s = String(s || '').trim(); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s; };
  /** 29.9.4 (his words, 21 Dec 2026, 10:16 PM: "while rejecting RBA, NTs directly recommends for rejection. No role of BCG while recommending
   * for rejection"): the form JanSugam gives the Tehsildar for the NT's rejection ("Recommend for Rejection by Tehsildar"), or the file's
   * open step of that name */
  function rejRoute() { var re = /recommend\w*\s+for\s+rejection/i;
    if ([].some.call(document.querySelectorAll('h1,h2,h3,h4,h5,.shaded_div,.panel-title,legend'), function (h) { return !(host && host.contains(h)) && shown(h) && re.test(txt(h)); })) return true;
    return ((F && F._rd && F._rd.hist) || []).some(function (h) { return !h.p && re.test(h.t); }); }
  function pbReps() { var Rt = route() || {}, D = F._rd || {}, L = [];
    [['ph', 'Patwari', /patwari/i], ['nt', 'Naib Tehsildar', /naib/i, 1]].forEach(function (w) { if (!Rt[w[0]]) return;
      var x = newest(postStages((D.rmk || []).filter(function (r) { return r.text; }), w[2], w[3], function (r) { return r.stage; }), function (r) { return r.at; }),
        h = newest(postStages((D.hist || []).filter(function (y) { return y.p && !/^na$/i.test(String(y.p).trim()); }), w[2], w[3], function (y) { return y.t; }), function (y) { return y.p; });
      L.push({ k: w[0], w: w[1], say: x ? sayOf(x.text) : '', text: x ? x.text : '', at: String((h && h.p) || (x && x.at) || '').trim().split(/\s+/)[0] }); });
    return L; }
  function pbOpt(test) { return options().filter(function (o) { return test(o, lab(o.a) + ' ' + (o.t ? lab(o.t) : ''), o.t ? lab(o.t) : ''); })[0] || null; }
  /** the buttons of each post: what the post usually does with a certificate file, found among this form's own options */
  function pbActs(part, S) { var A = [], rp = pbReps(), has = function (k) { return rp.some(function (r) { return r.k === k; }); };
    if (part === 'da') {
      var up = pbOpt(function (o, l, t) { return o.kind === 'putup' && /issu|tehsildar|approv|sign/i.test(t || l) && !/edit/i.test(l); }) || pbOpt(function (o, l) { return o.kind === 'putup' && !/edit/i.test(l); });
      var toPh = pbOpt(function (o, l, t) { return /patwari/i.test(t); }), ed = pbOpt(function (o, l) { return /edit/i.test(l); }), rj = pbOpt(function (o) { return o.kind === 'rej'; });
      var known = !!(F && F._rd), fr = S.field === 'yes' || S.field === 'some', needRep = known && fr && !has('ph');
      if ((needRep || (!known && fr)) && toPh) A.push(['ph', toPh, 'Send to the Patwari for report', needRep ? 's' : '']);
      if (up) A.push(['putup', up, 'Put up to the Tehsildar', (needRep && S.field === 'yes') || (!known && fr) ? '' : 's']);
      if (ed) A.push(['edit', ed, 'Return to the applicant for edits', '']);
      if (rj) A.push(['rej', rj, 'Recommend rejection', 'rj']);
    } else if (part === 'nt' || part === 'gq') {
      var rc = pbOpt(function (o) { return o.kind === 'rec'; }), bk = pbOpt(function (o, l, t) { return /patwari/i.test(t); });
      if (rc) A.push(['rec', rc, 'Recommend', 's']); if (bk && has('ph')) A.push(['phback', bk, 'Send back to the Patwari', '']);
    }
    return A; }
  var PBV = { putup: 'ok', rec: 'ok', ph: 'report', edit: 'return', phback: 'return', rej: 'reject' };
  function pbText(kind, S, other) {
    var P = S.P, on = S.items.filter(function (x) { return x.on; }), off = S.items.filter(function (x) { return !x.on; }).map(function (x) { return x.t; });
    if (other) off.push(other); var num = function (L) { return L.map(function (t, i) { return (i + 1) + '. ' + t; }).join('; '); };
    var what = 'Application for ' + P.name + (S.cl ? ' under clause ' + S.cl + (S.C ? ' (' + S.C.l + ')' : '') : '') + ' scrutinised.';
    var sp = on.filter(function (x) { return x.k === 'p'; }).map(function (x) { return x.t; }), st = on.filter(function (x) { return x.k === 't'; }).map(function (x) { return x.t; });
    var seen = (sp.length ? 'Seen: ' + sp.join('; ') + '.' : '') + (st.length ? (sp.length ? ' ' : '') + 'Conditions met: ' + st.join('; ') + '.' : '');
    /* his process, step 4: what the Patwari and the NT actually reported, from this file's own history and remarks */
    var R = pbReps(), rep = R.length ? (R.length === 1 ? 'Report seen: ' : 'Reports seen: ') + R.map(function (r) { return 'the ' + r.w + (r.at ? ' (' + r.at + ')' : '') + (r.say ? ', ' + r.say.toLowerCase() : ''); }).join('; ') + '.' : '';
    var ir = /^(INC|EWS|IDC|DEP|RAS)$/.test(P.code) ? incRep(F) : null, inc = ir ? 'Annual income as reported: Rs ' + Number(ir).toLocaleString('en-IN') + '.' : '';
    /* 29.9.0 a character file: his BCG's own wording (21 Dec 2026), from the ticks: the SHO's report, the details against it, no adverse information */
    if (kind === 'putup' && P.ext) { var adv = on.some(function (x) { return /no adverse/i.test(x.t); }), mt = on.some(function (x) { return /as in the police report/i.test(x.t); });
      return fillDraft(['Application along with Aadhaar Card and report of SHO ' + shoTxt(true) + ' has been scrutinised.', mt ? '{name} {rel} {father} R/o {village}, Tehsil {tehsil}, corresponds with the police report.' : '[Name, parentage and address against the police report].',
        adv ? 'No adverse information has been reported by the concerned Police Station and no discrepancy has been noticed.' : '[What the police reported].', rep, other ? other + '.' : '', 'Recommended for issuance.'].filter(Boolean).join(' '), F); }
    if (kind === 'putup') return [what, seen, rep, inc, 'Found eligible. Put up for issuance, please.'].filter(Boolean).join(' ');
    if (kind === 'ph') return [what, seen, 'Sent to the Patwari for spot verification and report.'].filter(Boolean).join(' ');
    if (kind === 'edit') return [what, 'The following deficiencies are noticed: ' + num(off) + '.', 'Returned to the applicant for removal of the deficiencies and resubmission.'].join(' ');
    if (kind === 'rej') return [what, 'The applicant is not found eligible for the following reasons: ' + num(off) + '.', 'Rejection recommended.'].join(' ');
    if (kind === 'rec') return [R.some(function (r) { return r.k === 'ph'; }) ? 'Report of the Patwari verified.' : what, seen, 'Recommended.'].filter(Boolean).join(' ');
    return ['The report of the Patwari is deficient on the following: ' + num(off) + '.', 'Sent back to the Patwari to report afresh after spot verification.'].join(' '); }
  function pbPart() { var S = pbNow(), part = F.me.part; if (!S) return ''; var P = S.P, H = [];
    var head = esc(P.short || P.name) + (S.cl ? ', clause <span style="text-transform:none">' + esc(S.cl) + '</span>' : '');
    if (P.cls && !S.read) H.push('<div class="n a">' + (S.cl ? 'Clause ' + esc(S.cl) + ' as kept in Daftr. ' : 'Daftr could not read the clause on this form. ') + 'Pick the clause in the application category:</div><div>' +
      P.cls.map(function (c) { return '<button class="pc' + (c.c === S.cl ? ' s' : '') + '" data-pbc="' + esc(c.c) + '">' + esc(c.c) + '</button>'; }).join('') + '</div>');
    else if (S.C) H.push('<div class="hi">Clause ' + esc(S.cl) + ': ' + esc(S.C.l) + '.</div>');
    /* 29.5: until this file's history is read, no line says a report is missing and no button is offered (a slow phone
     * showed "Send to the Patwari" for a moment on a file that had both reports) */
    var reading = !F._rd && !F._rderr, rp = pbReps(), fl = reading ? 'n b">Reading this file\'s history on JanSugam: the reports and the usual steps show in a moment.' : !F._rd && /^(yes|some|clause)$/.test(S.field) ? 'n a">Daftr could not read this file\'s history: check the Patwari\'s and the NT\'s reports on the form yourself.' : S.field === 'yes' ? (rp.length ? 'n g">Field report on this file: ' + rp.map(function (r) { return esc(r.w) + (r.say ? ' (' + esc(r.say.toLowerCase()) + ')' : ''); }).join(', ') : 'n a">This file needs the Patwari\'s and the NT\'s report before it is put up.') + (P.ext ? ' The ' + esc(P.ext.who) + '\'s report stays: check its number, its date and what it says.' + (P.why ? ' ' + esc(P.why) : '') : '')
      : P.ext ? 'n b">Issued on the report of the ' + esc(P.ext.who) + ': check its number, its date and what it says; no Patwari or NT report.' : S.field === 'no' ? 'n b">No field report' + (S.cl ? ' under this clause' : ' for this service in this office') + ': put up after checking the papers.' : S.field === 'some' ? 'n b">This office sends some of these to the Patwari: your call.' : S.field === 'clause' ? 'n b">The clause decides if the Patwari and the NT report on it.' : '';
    if (part === 'ph') { var PQ = P.phAsks && P.phAsks.length ? P.phAsks : S.items.map(function (x) { return x.t; }); if (!PQ.length) return '';   // 29.9.0 a character file: the Patwari's own questions
      return '<div class="sec"><h4>What to verify: ' + head + '</h4><ul>' + PQ.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul><div class="hi">Report mein yeh sab dekh kar likhein.</div></div>'; }
    if (part === 'teh') { var ck = F.ck, rj = rejRoute(), hw = ck && ck.st === 'hold' ? String((ck.why || []).join('; ')).replace(/^On hold:\s*/i, '') : '', hr = /^reject/i.test(hw),
        K = { ok: ['g', 'Clean'], flag: ['a', 'Look'], hold: hr ? ['r', 'You chose Reject'] : ['r', 'On hold'], new: rj ? ['a', 'Rejection recommended by the Naib Tehsildar'] : ['b', 'Not checked in Daftr yet'] }[ck ? ck.st : 'new'], da = (F.chk || []).filter(function (c) { return c.post === 'da'; })[0];
      /* 29.9.4 his own Reject is kept as "not cleared" with its label: shown once ("You chose Reject"), not "On hold: On hold: Reject" */
      H.push('<div class="n ' + K[0] + '"><b>' + esc(K[1]) + '</b>' + (ck && ck.why && ck.why.length && ck.st !== 'new' && !hr ? ': ' + esc(ck.st === 'hold' ? hw : ck.why.join('; ')) : '') + '</div>');
      /* 29.9.4 the NT's rejection comes straight to him: the NT's own report, as written, and no BCG step expected */
      if (rj) { var nr = rp.filter(function (r) { return r.k === 'nt'; })[0];
        H.push('<div class="n ' + (nr && nr.text ? 'b' : 'a') + '">' + (nr && nr.text ? '<b>Naib Tehsildar\'s report' + (nr.at ? ' (' + esc(nr.at) + ')' : '') + ':</b> "' + esc(clip(nr.text, 400)) + '"' : reading ? 'Reading the Naib Tehsildar\'s report on JanSugam.' : 'Daftr could not read the Naib Tehsildar\'s report: open the NT\'s stage on the form and read it.') + '</div><div class="hi">The NT sends a rejection straight to you: the BCG has no step on this route.</div>'); }
      if (da) H.push('<div class="hi">The BCG ' + esc({ ok: 'put it up', 'return': 'returned it for edits', reject: 'recommended rejection', report: 'sent it for report' }[da.verdict] || 'checked it') + ', ' + esc(String(da.at || '').slice(0, 16)) + '. Ticked: ' + esc((da.seen || []).join('; ') || 'nothing') + '.' + ((da.miss || []).length ? ' Not ticked: ' + esc(da.miss.join('; ')) + '.' : '') + '</div>');
      if (fl) H.push('<div class="' + fl + '</div>'); if (P.why && !P.fcl) H.push('<div class="hi">' + esc(P.why) + '</div>');
      return '<div class="sec"><h4>Daftr check: ' + head + '</h4>' + H.join('') + '</div>'; }
    if (['da', 'nt', 'gq'].indexOf(part) < 0) return '';
    var A = reading ? [] : pbActs(part, S); if (fl) H.push('<div class="' + fl + '</div>'); if (P.why && !P.fcl) H.push('<div class="hi">' + esc(P.why) + '</div>');
    if (S.items.length) H.push('<div class="hi">Tick what you saw and checked. Leave unticked what is missing.</div>' + S.items.map(function (x) { return '<label class="rs"><input type="checkbox" data-pbi="' + x.i + '"' + (x.on ? ' checked' : '') + '> ' + esc(x.t) + '</label>'; }).join(''));
    H.push('<label class="rs">Anything else: <input type="text" id="pbo" value="' + esc(PBK.o) + '" placeholder="optional, goes in the remark"></label>');
    if (!reading) H.push(A.length ? A.map(function (a, i) { return '<button class="dc ' + a[3] + '" data-pbg="' + i + '">' + esc(a[2]) + '</button>'; }).join('') + '<div class="hi">A tap ticks it on the form and writes the remark from your ticks. You check, then press Submit yourself.</div>'
      : '<div class="hi">This form has no option for the usual steps. Use Your decision below.</div>');
    if ((P.refs || []).length) H.push('<div class="hi">Rules: ' + esc(P.refs.join('; ')) + '.</div>');
    return '<div class="sec"><h4>Daftr checklist: ' + head + '</h4>' + H.join('') + '</div>'; }
  /* Revenue Plus: what to check, ticked into the remark as checked and not found */
  function rpPbPart() { var P = F && F.pb; if (!P || !P.rp) return ''; var L = (P.own || []).concat(P.items || []); if (!L.length) return ''; if (PBK.app !== APP) PBK = { app: APP, s: {}, cl: '', o: '' };
    return '<div class="sec"><h4>What to check: ' + esc(P.short) + '</h4>' + L.map(function (t, i) { return '<label class="rs"><input type="checkbox" data-rpi="' + i + '"' + (PBK.s['|' + t] ? ' checked' : '') + '> ' + esc(t) + '</label>'; }).join('') +
      '<button id="rpw">Write the checks in the remark</button><div class="hi">Ticked go in as checked, unticked as not found. You check, then press Submit yourself. Jaanch kar khud Submit dabaayein.</div></div>'; }
  function wireRp() { var P = F && F.pb; if (!P || !P.rp) return; var L = (P.own || []).concat(P.items || []);
    [].forEach.call(R.querySelectorAll('[data-rpi]'), function (c) { c.addEventListener('change', function () { PBK.s['|' + L[Number(c.getAttribute('data-rpi'))]] = c.checked; }); });
    on('#rpw', function () { var on1 = L.filter(function (t) { return PBK.s['|' + t]; }), off = L.filter(function (t) { return !PBK.s['|' + t]; }); if (!on1.length) return note('a', 'Tick what you checked first.');
      var el = remarkBox(F.me.part); if (!el) return note('a', 'No remark box found on this page.'); var had = String(el.value || '').trim();
      putIn(el, 'Checked: ' + on1.join('; ') + '.' + (off.length ? ' Not found: ' + off.join('; ') + '.' : '')); if (had) note('b', 'What was typed there before was replaced.'); tog(false); }); }
  function wirePb() { var S = pbNow(); if (!S) return;
    [].forEach.call(R.querySelectorAll('[data-pbi]'), function (c) { c.addEventListener('change', function () { var x = S.items[Number(c.getAttribute('data-pbi'))]; if (x) PBK.s[S.cl + '|' + x.t] = c.checked; }); });
    var o = R.getElementById('pbo'); if (o) o.addEventListener('input', function () { PBK.o = o.value; });
    on('[data-pbc]', function (b) { PBK.cl = b.getAttribute('data-pbc'); render();
      /* 29.8.2 the clause picked here is kept for the file (the next opening, the BCG's and the Tehsildar's checks, the remark) */
      try { var D1 = F && F._rd; if (D1 && D1.rmk) T.srv('rmk', Object.assign(chkBody(APP, D1, certNow()), { cl: PBK.cl, list: 1 })).catch(function () {}); } catch (e) {} });
    on('[data-pbg]', function (b) { var S2 = pbNow(), a = pbActs(F.me.part, S2)[Number(b.getAttribute('data-pbg'))]; if (!a) return; var kind = a[0], other = String(PBK.o || '').trim();
      if (S2.P.cls && !S2.cl) return note('a', 'Pick the clause first.');
      var off = S2.items.filter(function (x) { return !x.on; }), onn = S2.items.filter(function (x) { return x.on; });
      if (PBV[kind] === 'ok' && S2.items.length && !onn.length) return note('a', 'Tick what you saw and checked first.');
      if (PBV[kind] !== 'ok' && kind !== 'ph' && !off.length && !other) return note('a', 'Untick what is missing, or write it in Anything else, first.');
      var text = pbText(kind, S2, other);
      busy(b, 'Filling', async function () { await decide(a[1], text);
        try { await T.srv('chk29', { app_no: APP, clause: S2.cl, seen: onn.filter(function (x) { return x.k === 'p'; }).map(function (x) { return x.t; }), tests: onn.filter(function (x) { return x.k === 't'; }).map(function (x) { return x.t; }),
          miss: off.map(function (x) { return x.t; }).concat(other && PBV[kind] !== 'ok' ? [other] : []), verdict: PBV[kind], text: text }); } catch (e) {} }); }); }

  /* the remarks so far (his ask 19 Dec 3:08 PM): every stage's remark, as the portal shows it */
  function seenPart() { var D = F._rd; if (!D) return '';
    var L = (D.rmk || []).filter(function (x) { return x.text; });
    if (!L.length) return '<div class="sec"><h4>Remarks so far</h4><div class="n b">' + (D.dg && D.dg.pages ? 'No written remark in the earlier stages of this file.' : D.dg && D.dg.rows && !D.dg.links ? 'This file has no earlier stage with a remark yet.' : 'Daftr could not read the earlier stages from this page. Open the history on the form.') + '</div></div>';
    return '<div class="sec"><h4>Remarks so far</h4>' + L.map(function (x) { return '<div class="rk"><b>' + esc(short(x.stage)) + '</b> <span>' + esc(x.who || '') + (x.at ? ', ' + esc(x.at) : '') + (x.act ? ' · ' + esc(x.act) : '') + '</span><p>' + esc(x.text) + '</p></div>'; }).join('') + '</div>'; }

  /* your decision (his ask 19 Dec 3:08 PM): the options of this form as on the portal; a tap ticks them and writes the remark.
   * Revert, send back and reject ask the reasons first (his idea 5). Daftr never presses Submit or signs. */
  function lab(el) { var l = el && el.id ? document.querySelector('label[for="' + el.id + '"]') : null; return (txt(l) || (el && el.value) || '').replace(/\*/g, '').trim(); }
  var RANK = { ph: 1, gq: 2, nt: 3, da: 4, teh: 5 };
  /* 29.9.1 (his screenshot 21 Dec 2026, 4:32 PM, Legal Heir JK-REV-LHC/2026/21774: the form had only "Forward to Dealing Assistant", and Daftr
   * wrote the Issue remark, "... Approved for issue"): where the file goes is in the task, or, with no task, in the action itself; a Tehsildar's
   * form with no "Issue Certificate" or "Pool" (his maps, 21 Dec: Legal Heir, a bulk domicile form, the SC form with "Forward to Dealing
   * Assistant" and "Reject") is where he marks a new file to the BCG ('mark', his own words "Process under rules"); a file sent on to the ACR,
   * SDM or ADC (the DC form) is recommended to them, not approved ('up') */
  function marking() { var A = [].slice.call(document.querySelectorAll('input[type=radio][data-type=action]')); return A.length > 0 && !A.some(function (a) { return /issue|pool/i.test(lab(a)); }); }
  function kindOf(part, al, tl) { var s2 = (al + ' ' + tl).toLowerCase(), t = String(tl || al).toLowerCase();
    if (/reject/.test(s2)) return part === 'ph' ? 'not' : 'rej'; if (/edit/.test(s2)) return 'back'; if (/issue certificate|pool|bulk/.test(s2)) return 'issue';
    if (part === 'teh' && /\b(acr|sdm|adc|sub[\s-]*divisional|additional deputy|deputy commissioner)\b/.test(t)) return 'up';
    var to = /patwari/.test(t) ? 1 : /girdawar|kanungo/.test(t) ? 2 : /naib/.test(t) ? 3 : /dealing/.test(t) ? 4 : /issuing|tehsildar/.test(t) ? 5 : 0, mk = part === 'teh' && marking();
    if (mk && (to === 4 || to === 5 || !to)) return 'mark';
    if (to && RANK[part] && to < RANK[part]) return part === 'teh' ? (to === 3 ? 'ntv' : to === 4 ? 'back' : 'revert') : 'back';
    return part === 'da' ? 'putup' : part === 'teh' ? 'issue' : 'rec'; }
  function options() { var A = [].slice.call(document.querySelectorAll('input[type=radio][data-type=action]')).filter(function (a) { return !a.disabled; }), Tk = [].slice.call(document.querySelectorAll('input[type=radio][data-type=task]')), out = [], part = F.me.part;
    A.forEach(function (a) { var al = lab(a); if (/forward/i.test(al) && Tk.length) Tk.forEach(function (t) { out.push({ a: a, t: t, label: 'Forward to ' + lab(t), kind: kindOf(part, al, lab(t)) }); });
      else out.push({ a: a, t: null, label: al, kind: kindOf(part, al, '') }); });
    var w = { issue: 0, putup: 0, rec: 0, mark: 0, up: 0, rej: 2, not: 2, back: 3, ntv: 3, revert: 3 }; if (part === 'teh' && rejRoute()) w.rej = -1;   // 29.9.4 the NT's rejection: Reject first
    return out.sort(function (x, y) { return (w[x.kind] || 1) - (w[y.kind] || 1); }); }
  var OPTS = [];
  /* the reasons (his idea 5): a list by where the file goes; the ones Daftr's flags point to are ticked first */
  var RSN = {
    revert: [['', 'Spot verification not done or its date not stated'], ['', 'Spot photo missing or not clear'], ['spot', 'Spot photo not taken in the applicant\'s village'], ['', 'Documents not attached or not legible'],
      ['copy', 'Report copied from another stage, not written after own verification'], ['name', 'Name or parentage differs from the application'], ['inc', 'Sources of income and the family\'s total income not given', /INC|EWS|IDC|DEP|IAC/],
      ['inc', 'Income differs from the application without a reason', /INC|EWS|IDC|DEP|IAC/], ['', 'Residence and period of residence not verified', /DOM|RBA|ALC|SC|ST|OBC|PRC/], ['', 'Caste or category not verified', /SC|ST|OBC|RBA|ALC|GCC|EWS/],
      ['', 'Land details (khasra, khewat, area) not given', /AGC|PRP|PRC|LHC|LND/]],
    ntv: [['', 'The Patwari\'s report to be verified'], ['inc', 'Income to be verified', /INC|EWS|IDC|DEP|IAC/], ['', 'Residence to be verified'], ['', 'Documents to be verified'], ['spot', 'Spot photo is not of the applicant\'s village'], ['', 'Category to be verified', /SC|ST|OBC|RBA|ALC|GCC|EWS/]],
    back: [['sho', 'Report of the SHO not cited with its number and date', /^CC$/], ['', 'Report of the SHO not attached', /^CC$/], ['vrb', 'Verification Report By is not SHO CONCERNED', /^CC$/], ['', 'Name, parentage or address differ from the police report', /^CC$/],
      ['name', 'Certificate details do not match the application'], ['inc', 'Income in the certificate differs from the reports', /INC|EWS|IDC|DEP|IAC/], ['name', 'Name or parentage in the certificate to be corrected'], ['', 'Documents not checked'], ['', 'Wrong purpose or certificate type'], ['copy', 'Remark copied from the earlier stage']],
    rej: [['ntrej', 'Rejection recommended in the report of the Naib Tehsildar'], ['phrej', 'Rejection recommended in the report of the Patwari'], ['sho', 'Adverse report of the police (SHO concerned)', /^CC$/], ['r:elig', 'Applicant not found eligible on verification'], ['r:res', 'Applicant is not a resident of this tehsil'], ['inc', 'Income above the limit for this certificate', /EWS|IAC/], ['r:doc', 'Required documents not produced'], ['r:dup', 'Duplicate application'], ['', 'The claim is not supported by the reports']]
  };
  /* 29.9.4 what the NT's or the Patwari's report gives as the reason ("this one applied twice by the applicant, hence recommended for rejection")
   * ticks the same reason in his list; he checks the ticks before Daftr writes the remark */
  var RWHY = [['r:dup', /\btwice\b|\bduplicate\b|already\s+(?:been\s+)?(?:applied|issued|recommended|rejected)|second\s+(?:time|application)|applied\s+(?:again|earlier)/i],
    ['r:res', /not\s+(?:a\s+)?(?:permanent\s+)?resident|does\s+not\s+(?:reside|live)|not\s+residing|outside\s+(?:the\s+|this\s+)?tehsil|resides?\s+(?:in|at)\s+another/i],
    ['inc', /income\s+(?:is\s+)?(?:above|more\s+than|exceeds?|beyond)|exceeds?\s+the\s+(?:income\s+)?limit/i],
    ['r:doc', /documents?\s+(?:are\s+|were\s+)?(?:not\s+(?:produced|attached|submitted|provided|available)|missing|incomplete)|failed\s+to\s+produce/i],
    ['r:elig', /not\s+(?:found\s+)?eligible|ineligible|not\s+entitled/i]];
  var RTO = { revert: 'the Patwari', ntv: 'the Naib Tehsildar', back: 'the Dealing Assistant', rej: '' };
  function rsList(kind) { var code = String(APP).split('/')[0].split('-').pop(), fk = {}; (F.flags || []).forEach(function (f) { fk[f.kind] = 1; }); if (LOCAL.copy) fk.copy = 1;
    if (kind === 'rej') try { pbReps().forEach(function (r) { if (r.say !== 'Not recommended') return; fk[r.k + 'rej'] = 1; RWHY.forEach(function (w) { if (w[1].test(r.text || '')) fk[w[0]] = 1; }); }); } catch (e) {}
    return (RSN[kind] || []).filter(function (r) { return !r[2] || !/^[A-Z]{2,4}$/.test(code) || r[2].test(code); }).map(function (r) { return { t: r[1], on: !!(r[0] && fk[r[0]]) }; }); }
  function rsText(kind, R) { var n = R.map(function (r, i) { return (i + 1) + '. ' + r; }).join('; ');
    return kind === 'revert' ? 'Scrutinised. Reverted to the Patwari for the following: ' + n + '. Report afresh after correcting these.'
      : kind === 'ntv' ? 'Scrutinised. Sent to the Naib Tehsildar for verification of the following: ' + n + '. Report after verification.'
      : kind === 'back' ? 'Scrutinised. Sent back to the Dealing Assistant for the following: ' + n + '. Put up again after correcting these.'
      : 'Scrutinised. Rejected for the following reasons: ' + n + '.'; }
  function decPart() { OPTS = options(); if (!OPTS.length) return '';
    var red = { rej: 1, not: 1 }, D0 = LOCAL.dec && LOCAL.dec.ask ? LOCAL.dec : null;
    if (D0) { var o = OPTS[D0.i] || {}, L = rsList(D0.kind);
      return '<div class="sec"><h4>' + esc(o.label || 'Reasons') + ': why?</h4><div class="hi">Tick the reasons. Daftr writes them in the remark' + (RTO[D0.kind] ? ' and, after you Submit, sends them to ' + RTO[D0.kind] + ' in Daftr' : '') + '.</div>' +
        L.map(function (r, i) { return '<label class="rs"><input type="checkbox" data-rs="' + i + '"' + (r.on ? ' checked' : '') + '> ' + esc(r.t) + '</label>'; }).join('') +
        '<label class="rs">Other: <input type="text" id="rso" placeholder="your own reason"></label><button class="s" id="rsgo">Tick on the form and write the remark</button><button id="rsx">Back</button></div>'; }
    return '<div class="sec"><h4>Your decision</h4><div class="hi">As on this JanSugam form. A tap ticks it on the form and writes the remark' + ((F.drafts || []).length ? ' from ' + (F.drafts.some(function (d) { return d.usual; }) ? 'your usual remarks and ' : '') + 'the approved drafts' : '') + '. You check, then press Submit' + (F.me.part === 'teh' ? ' and sign' : '') + ' yourself.</div>' +
      OPTS.map(function (o, i) { return '<button class="' + (/^(issue|putup|rec|mark|up)$/.test(o.kind) ? 's' : red[o.kind] ? 'rj' : '') + ' dc" data-dc="' + i + '">' + esc(o.label) + (F.me.part === 'teh' && RSN[o.kind] ? ' …' : '') + '</button>'; }).join('') + '</div>'; }
  function tick(el) { if (!el) return false; if (!el.checked) el.click(); if (!el.checked) { el.checked = true; ['click', 'change'].forEach(function (t) { el.dispatchEvent(new Event(t, { bubbles: true })); }); } return el.checked; }
  async function decide(o, text, rs) {
    var did = [], you = []; if (!tick(o.a)) throw new Error('Daftr could not tick "' + lab(o.a) + '". Tick it on the form.'); did.push(lab(o.a)); await sleep(350);
    if (o.t) { if (!tick(o.t)) throw new Error('Daftr could not tick "' + lab(o.t) + '". Tick it on the form.'); did.push(lab(o.t)); await sleep(350);
      var U = [].slice.call(document.querySelectorAll('input[data-type=user][of-task="' + o.t.value + '"]')).filter(function (u) { return !u.disabled; });
      if (U.length === 1) { tick(U[0]); did.push(lab(U[0]).replace(/\s*\(.*$/, '')); } else if (U.length > 1) { you.push('who it goes to (' + U.length + ' names)'); U.forEach(function (u) { mark(u.closest('label,div,td') || u, AMBER); }); } }
    /* 29.9.0 a character file is decided on the SHO's report: the form's "Verification Report By" says so (it showed NAIB TEHSILDAR CONCERNED) */
    if (F.pb && F.pb.ext && F.pb.ext.vrb && /^(putup|issue|rec)$/.test(o.kind)) { var vs = vrbSel(), vo = vs && [].filter.call(vs.options, function (x) { return /\bS\.?H\.?O\b/i.test(txt(x)); })[0];
      if (vo && vs.value !== vo.value) { if (!vs.disabled) { setVal(vs, vo.value); mark(vs, GREEN); did.push('Verification Report By: ' + txt(vo)); } else you.push('Verification Report By: choose ' + txt(vo)); }
      try { if (F._rd) { var rr = await T.srv('rmk', Object.assign(chkBody(APP, F._rd, certNow()), { list: 1 })); F.flags = rr.flags || F.flags; } } catch (e) {} }
    var nf = did.length; caFill(did, you); if (KIND === 'form' && /issue/.test(o.kind)) fyFill(did); var fil = did.slice(nf);   // 29.9.4 the boxes Daftr filled are named in the bar
    /* 29.9.4 the flags were read with these boxes empty: read them again with what Daftr filled (a stale "left empty" made his Issue an "Issue anyway") */
    if (fil.length && F._rd) { try { var rf = await T.srv('rmk', Object.assign(chkBody(APP, F._rd, certNow()), { list: 1 })); F.flags = rf.flags || F.flags; render(); } catch (e) {} }
    var bl = KIND === 'form' ? certBlank() : []; if (bl.length) you.push('fill on the certificate details: ' + bl.join(', '));
    /* 29.9.0 (his question 21 Dec 2026, 2:21 PM: "while issuing files as bulk issuance, what remarks should be there. As this remark will be there
     * for all the files"): on the bulk form, one remark that is true of every file, and only when Daftr cleared all of them */
    var bf = KIND === 'bform', B0 = LOCAL.bulk || {}, bk = bf && /issue/.test(o.kind);
    var d = text ? null : bf ? (bk ? (B0.ok ? drafts().filter(function (x) { return x.kind === 'bulk'; })[0] || null : null) : o.kind === 'mark' ? drafts().filter(function (x) { return x.kind === 'mark'; })[0] || null : null) : (F.drafts || []).find(function (x) { return x.kind === o.kind; }), el = remarkBox(F.me.part);
    if (text && el) { putIn(el, text); keepFill(null); did.push('the remark from your reasons'); }
    else if (d && el) { var ft = fillDraft(d.text, F); putIn(el, ft); keepFill(el, d.text); boxCheck(el); did.push('the remark: ' + d.title + (d.ok ? '' : ' (draft not approved yet)')); if (/\[/.test(ft)) you.push('the blanks in [ ] in the remark'); }
    else if (el) you.push(bf ? (bk && B0.bad ? 'the remark, after you take off the ' + B0.bad + ' file' + (B0.bad > 1 ? 's' : '') + ' not cleared in Daftr' : 'one remark that fits all ' + (B0.n || BAPPS.length) + ' files') : 'the remark (no approved draft for this choice)');
    LOCAL.dec = { kind: o.kind, i: OPTS.indexOf(o), rs: rs || null };
    if (F.me.part === 'teh' && KIND === 'form' && o.kind !== 'mark') { try { var ok = /issue/.test(o.kind) ? ((F.flags || []).length ? 'X' : 'Y') : 'N'; var r = await T.srv('scr', { app_no: APP, ok: ok, note: ok === 'X' ? 'Issue anyway' : o.label }); F.scr = { ok: r.ok, at: new Date().toISOString().slice(0, 16).replace('T', ' ') }; } catch (e) {} }
    var sb = document.getElementById('SubmitButton'); if (sb) { mark(sb, GREEN); }
    tog(false); bar(o.label + ': filled', 'Ticked ' + did.slice(0, o.t ? 2 : 1).join(', ') + (el && (text || d) ? ' and wrote the remark' : '') + '. ' + (fil.length ? 'Filled ' + fil.join('; ') + '. ' : '') + (you.length ? 'Yours to do: ' + you.join('; ') + '. ' : '') + 'Check, then press Submit' + (F.me.part === 'teh' ? ' and sign.' : '.'), [chip('Not submitted yet', 'a')]);
    try { (el && you.length ? el : sb || el).scrollIntoView({ block: 'center' }); } catch (e) {}
  }
  function wireDec() {
    on('[data-dc]', function (b) { var i = Number(b.getAttribute('data-dc')), o = OPTS[i]; if (!o) return;
      if (F.me.part === 'teh' && RSN[o.kind]) { LOCAL.dec = { kind: o.kind, i: i, ask: 1 }; render(); var sh = R.getElementById('sh'), x = R.querySelector('[data-rs]'); try { (x || sh).scrollIntoView({ block: 'center' }); } catch (e) {} return; }
      busy(b, 'Filling', function () { return decide(o); }); });
    on('#rsx', function () { LOCAL.dec = null; render(); });
    on('#rsgo', function (b) { var D0 = LOCAL.dec, o = D0 && OPTS[D0.i]; if (!o) return; var L = rsList(D0.kind), pickd = [].filter.call(R.querySelectorAll('[data-rs]'), function (c) { return c.checked; }).map(function (c) { return L[Number(c.getAttribute('data-rs'))].t; }), other = String((R.getElementById('rso') || {}).value || '').trim();
      if (other) pickd.push(other); if (!pickd.length) return note('a', 'Tick at least one reason, or write your own.');
      busy(b, 'Filling', async function () { await decide(o, rsText(o.kind, pickd), pickd); LOCAL.dec.ask = 0; render(); }); });
  }
  /* drafts (boards 19, 26): approved by the Tehsildar, typed into the portal's own box */
  var DR = 0;
  function drafts() { var L = F.drafts || []; if (KIND === 'bform') { var bk = marking() ? 'mark' : 'bulk'; return L.filter(function (d) { return !d.kind || d.kind === bk; }); }   // 29.9.0 the bulk form: only remarks true of every file
    L = L.filter(function (d) { return d.kind !== 'bulk'; }); if (F.me.part === 'ph') return L; var O = options(); if (!O.length) return L; var K = {}; O.forEach(function (o) { K[o.kind] = 1; });
    return L.filter(function (d) { return !d.kind || K[d.kind]; }); }
  function drPart() { var L = drafts(); if (!L.length) return '<div class="sec"><h4>Daftr drafts</h4><div class="n b">No approved draft for your post yet. Write your own in the box' + (F.me.teh ? '. Approve drafts in Daftr: Me, Daftr on the portals, Remark drafts.' : '.') + '</div></div>';
    if (DR >= L.length) DR = 0;
    return '<div class="sec"><h4>Daftr drafts for the ' + esc(F.me.post || 'post') + '</h4>' + L.map(function (d, i) { return '<div class="dr' + (i === DR ? ' on' : '') + '" data-dr="' + i + '"><b>' + esc(d.title) + (d.ok ? '' : ' (not approved yet)') + '</b>' + (i === DR ? '<div>' + esc(fillDraft(d.text, F)) + '</div>' : '') + '</div>'; }).join('') +
      '<button class="s" id="dp">Put in ' + (F.me.part === 'ph' ? 'the report box' : 'Remarks box') + '</button><button id="dw">Write my own</button>' +
      '<div class="hi">Blanks in [ ] are yours to fill. No second remark in Daftr: Daftr reads it back after Submit.</div></div>'; }
  function wireDr() { on('[data-dr]', function (el) { DR = Number(el.getAttribute('data-dr')); render(); });
    on('#dp', function () { var d = drafts()[DR]; if (!d) return; var el = remarkBox(F.me.part); if (!el) return note('a', 'No remark box found on this page.'); var had = String(el.value || '').trim(); putIn(el, fillDraft(d.text, F)); keepFill(el, d.text); boxCheck(el); if (had) note('b', 'What was typed there before was replaced.'); tog(false); });
    on('#dw', function () { var el = remarkBox(F.me.part); if (el) { try { el.scrollIntoView({ block: 'center' }); el.focus(); } catch (e) {} } tog(false); }); }

  /* after Submit (board 21): where the file went, and the next file. The Tehsildar's Issue goes to signing first: after he signs,
   * that service's Inbox opens for the next application (his idea 2, 19 Dec 3:10 PM) */
  var svcShort = function (n) { return String(n || 'this service').replace(/^\s*application\s+for\s+(the\s+)?issu(ance|e)\s+of\s+(an?\s+)?/i, '').replace(/\s+by\s+tehsildar.*$/i, '').replace(/\s*-\s*[A-Z]{2,4}\s+certificate$/i, '').trim(); };
  async function afterSubmit() {
    var P = SS.get('daftrSub'); if (!P || Date.now() - P.t > 180000) { SS.del('daftrSub'); return false; } SS.del('daftrSub');
    if (KIND === 'form' && appOnPage() === P.app) return false;   // the portal showed the same form again (a check failed): nothing was submitted
    /* 29.9.4 (his words 21 Dec 2026, 10:18 PM: "for rejection, while submitting, daftr app shows options to go to inbox even before I tap on
     * submit button"): his Reject, like his Issue, stops on JanSugam's "Consent Authentication Form" (the rejection letter or the certificate,
     * with its own Submit); the file is done only when the next page says "Successfully Submitted" */
    var cons = consentPage(), sign = cons || (P.part === 'teh' && /issue certificate/i.test(P.act || ''));
    if (sign) SS.set('daftrSign', { t: Date.now(), app: P.app, n: (P.apps || []).length, svc: P.svc, name: P.svcName, task: P.taskId, kind: P.kind || '', teh: P.part === 'teh' ? 1 : 0 });
    bar(P.app, (sign ? 'Not finished yet. ' : 'Submitted at ' + hm() + '. ') + (sign ? 'Finish it on this page.' : 'Daftr is checking JanSugam.')); var hist = [];
    try { if (P.chk) await T.srv('rmk', P.chk); } catch (e) {}
    if (!sign) { try { if (P.src) { var h = await history({ appId: P.src.appId, flag: 'Y', task: P.src.task }); hist = h.hist; if (!hist.length) { h = await history(P.src); hist = h.hist; } } } catch (e) {} }
    var r = null; try { r = await T.srv('done', { app_no: P.app, apps: P.apps || [], portal: 'js', task: P.task, text: P.text, copy: P.copy, kind: P.kind || '', act: P.act || '', to: P.to || '', rev: P.rev || null, hist: hist.map(function (x) { return { t: x.t, u: x.u, r: x.r, p: x.p, a: x.a }; }) }); }
    catch (e) { if (!sign) { bar(P.app, 'Submitted at ' + hm() + '. ' + e.message); return true; } }
    if (sign) { var bk = KIND === 'bulk'; if (bk) await bulk(); finishBar(SS.get('daftrSign') || {}, bk); return true; }
    var s = r && r.strip, where = s ? (s.done ? 'it is finished on JanSugam' : s.st === 'APPL' ? 'it is with the applicant' : 'the file is now with ' + (s.holder || s.who || 'the next stage')) : '';
    bar(P.app, 'Submitted at ' + hm() + (hist.length && where ? '. ' + where.charAt(0).toUpperCase() + where.slice(1) + '.' : '.'), P.copy ? [chip('Remark copied: flagged', 'a')] : []);
    var ib = P.part === 'teh' && (P.svc || P.svcName);
    sheet('<div class="sec"><div class="n g">Submitted at ' + hm() + '.' + (hist.length && where ? ' Daftr checked JanSugam: ' + esc(where) + '.' : ' Daftr will see where it went at the next reading.') + '</div>' + (P.copy ? '<div class="n a">The remark was the ' + esc(short(P.copy)) + '\'s text: flagged to the BCG and the Tehsildar.</div>' : '') +
      (r && r.told ? '<div class="n b">Daftr sent your reasons to ' + esc(r.told) + ' as an order in Daftr, due ' + esc(r.due || 'tomorrow') + '.</div>' : '') +
      (ib ? '<button class="s" id="ib">Inbox: ' + esc(svcShort(P.svcName)) + '</button>' : '') + '<button id="ml">Back to list</button><button class="' + (ib ? '' : 's') + '" id="nx">Next file</button></div>');
    on('#ib', function () { openInbox({ svc: P.svc, name: P.svcName, task: P.taskId }); });
    on('#ml', function () { T.open ? T.open('pnl27', { tab: 'mine' }) : inbox(); });
    on('#nx', function (b) { busy(b, 'Finding', async function () { var n = await T.srv('next', { app_no: P.app }); if (!n.next) { note('g', 'No more files with you in Daftr\'s last reading.'); return; } goNext(n.next); }); });
    tog(true); return true;
  }
  /** 29.9.4 JanSugam's consent page after his Submit: the certificate or the rejection letter, with its own Submit ("Submit3"), Edit Form and
   * View Form, and the forms that sign (eSigndoc) and save (saveAfterDocumentBulk); its page also carries a hidden "Successfully Submitted" */
  function consentPage() { if (PORTAL !== 'js') return false;
    if (document.querySelector('form[name=certificateForm],form#certificateForm,form[action*="saveAfterDocument"],form[name=signDocFormId],form#signDocFormId')) return true;
    var b = document.querySelector('[name=Submit3],#Submit3'); if (b && shown(b)) return true;
    return [].some.call(document.querySelectorAll('h1,h2,h3,h4,h5,.shaded_div,legend'), function (h) { return !(host && host.contains(h)) && shown(h) && /consent\s+authentication/i.test(txt(h)); }); }
  /** what is left on the consent page: his Submit there (and the signature, if JanSugam asks) */
  function finishBar(S, keep) { var nm = svcShort(S.name), many = (S.n || 0) > 1, rej = S.kind === 'rej' || S.kind === 'not', x = String(S.app || '').split('/').pop();
    bar(rej ? 'Finish the rejection' + (many ? 's' : ' of ' + x) + ': tap Submit on this page' : many ? 'Sign the ' + S.n + ' applications' : 'Sign ' + x,
      rej ? 'JanSugam shows the rejection letter. Check it, then tap Submit here' + (S.teh ? ' (and sign if it asks)' : '') + '. It is done only when JanSugam says "Successfully Submitted"' + (S.teh ? ': then Daftr opens your Inbox for ' + nm : '') + '.'
        : 'After you sign, Daftr opens your Inbox for ' + nm + '.', [chip('Not finished yet', 'a')]);
    if (!keep) { sheet(''); tog(false); } }
  /* the page after signing: JanSugam's own word decides; only "successfully" opens the Inbox by itself */
  function afterSign() { var S = SS.get('daftrSign'); if (!S || KIND === 'login') return false; if (Date.now() - S.t > 1200000 || (S.n2 || 0) >= 3) { SS.del('daftrSign'); return false; }
    if (KIND === 'form' || KIND === 'bform') return false;
    if (consentPage()) { finishBar(S); return true; }   // 29.9.4 the consent page again (back from the signature, or a reload): not done yet
    var body = txt(document.body), seen = String((document.body && document.body.innerText) || body), ok = /successfully/i.test(seen) && !/fail|error|not\s+signed/i.test(seen.slice(0, 3000)), nm = svcShort(S.name), rej = S.kind === 'rej' || S.kind === 'not';
    if (!ok && body.indexOf(S.app) >= 0 && /sign|dsc|esign|generat/i.test(body.slice(0, 8000))) return false;   // still the signing page
    if (ok) SS.del('daftrSign'); else { S.n2 = (S.n2 || 0) + 1; SS.set('daftrSign', S); }
    var auto = ok && S.teh !== 0;   // his own Inbox opens by itself (his idea 2); anyone else chooses
    bar(ok ? (rej ? 'Rejected. ' : 'Signed. ') + (auto ? 'Opening your Inbox: ' + nm : 'Done on JanSugam') : (rej ? 'After the rejection: ' : 'After signing: ') + nm, ok ? (auto ? 'Daftr opens the list of ' + nm + ' for your next application.' : 'JanSugam says it is submitted.') : 'Daftr did not see JanSugam say it was ' + (rej ? 'submitted' : 'signed') + '. Read the page, then open the Inbox.', [chip(ok ? (rej ? 'Submitted' : 'Signed') : 'Check the page', ok ? 'g' : 'a')]);
    sheet('<div class="sec"><button class="s" id="ib">Open the Inbox: ' + esc(nm) + '</button><button id="hd">Stay here</button></div>');
    on('#ib', function () { SS.del('daftrSign'); openInbox(S); }); on('#hd', function () { SS.del('daftrSign'); SS.set('daftrStay', 1); tog(false); });
    if (auto) setTimeout(function () { if (!SS.get('daftrStay')) openInbox(S); SS.del('daftrStay'); }, 1500); else tog(true);
    return true; }
  function openInbox(S) { SS.set('daftrInbox', { svc: S.svc || '', name: S.name || '', task: S.task || '', tname: S.tname || '', app: S.app || '', wide: S.wide || 0, pool: S.pool || 0, pile: S.pile || 0, t: Date.now() }); var sl = svcSel(document); if (sl && byIN(document, 'taskIdBox') && !SENT()) return inboxPick(); inbox(); }
  /** on the Inbox page: the service, then the task he came from, chosen as he would; JanSugam then shows the list */
  async function inboxPick() { if (SENT()) return false; var I = SS.get('daftrInbox'), sl = svcSel(document), tb = byIN(document, 'taskIdBox'); if (!I || !sl || !tb) return false; SS.del('daftrInbox'); if (Date.now() - I.t > 180000) return false;
    var o = [].find.call(sl.options, function (x) { return I.svc && String(x.value).split('-')[0] === String(I.svc); }) || [].find.call(sl.options, function (x) { return I.name && norm(txt(x)).indexOf(norm(svcShort(I.name))) >= 0; });
    if (!o) { if (I.pile) return pileGo(1); if (I.app) return notHere(SS.get('daftrNext') || { app: I.app }); bar('Inbox', svcShort(I.name) + ' is not in your Inbox list now. Choose a service.'); return true; }
    bar('Opening your Inbox: ' + svcShort(I.name), 'Daftr is choosing the service and your task.');
    if (sl.value !== o.value) setVal(sl, o.value); else sl.dispatchEvent(new Event('change', { bubbles: true }));
    var opts = function () { return [].filter.call(tb.options, function (x) { return x.value && x.value !== '-1'; }); };
    for (var w = 0; w < 40 && !opts().length; w++) await sleep(250);
    var L = opts(), POOL = /issuing|pool|bulk/i, t0 = I.tname && (L.find(function (x) { return norm(txt(x)) === norm(I.tname); }) || L.find(function (x) { return norm(txt(x)).indexOf(norm(I.tname)) >= 0; })) || null;
    if (I.pool) { t0 = L.find(function (x) { return POOL.test(txt(x)) && norm(txt(x)) !== norm(I.tname); }) || null; if (!t0) return pileGo(1); }   // 30.0 the pile: this service has no second list
    var t = L.find(function (x) { return I.task && String(x.value).split('-')[0] === String(I.task); }) || t0 || L.find(function (x) { return /issuing/i.test(txt(x)); }) || L.find(function (x) { return /^\s*tehsildar\s*$/i.test(txt(x)); }) || (L.length === 1 ? L[0] : null);
    if (!t) { bar('Inbox: ' + svcShort(I.name), L.length ? 'Choose your task in the list.' : 'JanSugam gave no task for this service now.'); try { tb.scrollIntoView({ block: 'center' }); } catch (e) {} mark(tb, SAFF); return true; }
    bar('Opening your Inbox: ' + svcShort(I.name), txt(t)); setVal(tb, t.value);
    /* 30.0 the file asked for in Daftr is not in the first list: its number in JanSugam's own box, or every date */
    if (I.wide) { var rn = byIN(document, 'refNo'), fd = byIN(document, 'fromDate'); if (rn) setVal(rn, I.wide === 1 ? I.app || '' : ''); if (fd) setVal(fd, '01/01/2017'); }
    /* 27.1.7: then press Get Data, as he would (his ask 20 Dec 11:49 AM) */
    if (I.pile) { var P3 = SS.get('daftrPile30'); if (P3) { P3.g = 1; SS.set('daftrPile30', P3); } }
    await sleep(500); var gd = [].find.call(document.querySelectorAll('button,input[type=button],input[type=submit],a'), function (x) { return /get\s*data/i.test(txt(x) || x.value || ''); });
    if (gd) { bar('Opening your Inbox: ' + svcShort(I.name), txt(t) + ' · Get Data'); gd.click(); } else bar('Inbox: ' + svcShort(I.name), 'Press Get Data.');
    return true; }
  function goNext(n) { SS.set('daftrNext', { app: n.app, t: Date.now(), svc: n.svc, village: n.village });
    if (n.portal === 'js' && PORTAL === 'js') return inbox(); note('b', 'Next: ' + n.app + ' (' + n.svc + (n.village ? ', ' + n.village : '') + ') on ' + (n.portal === 'rp' ? 'Revenue Plus' : 'JanSugam') + '. Open it there.'); }
  function inbox() { var a = [].filter.call(document.querySelectorAll('a'), function (x) { return /^\s*inbox\s*$/i.test(txt(x)); })[0]; if (a) { a.click(); return; }
    var f = document.createElement('form'); f.method = 'POST'; f.action = 'approvalServiceList.do'; var h = document.createElement('input'); h.type = 'hidden'; h.name = 'OWASP_CSRFTOKEN'; h.value = tok(); f.appendChild(h); document.body.appendChild(f); f.submit(); }
  /* on a list: the next file, or the file the person was on before logging in again, is marked */
  var hasApp = function (t, app) { for (var i = t.indexOf(app); i >= 0; i = t.indexOf(app, i + 1)) if (!/\d/.test(t.charAt(i + app.length))) return true; return false; };   // 30.0 the whole number: .../2068 is not .../20680
  /** the smallest element on the page that shows this application number (its row if it is in a table) */
  function findApp(app) { var hit = null, bl = 1e9; [].forEach.call(document.querySelectorAll('a,td,span,label,li'), function (el) { if (host && host.contains(el)) return; var t = txt(el); if (t.length < bl && hasApp(t, app)) { hit = el; bl = t.length; } }); return hit && (hit.closest('tr') || hit); }
  function markNext() { var N = SS.get('daftrNext'); if (!N || Date.now() - N.t > 1800000) return false; var want = N.app, hit = findApp(want);
    bar('Next: ' + want, hit ? 'Marked in the list below. Tap it to open.' : PORTAL === 'js' ? 'Not on this page. Open its service and task in the Inbox.' : 'Not on this page. Open the list it is in.'); if (hit) { mark(hit, SAFF); try { hit.scrollIntoView({ block: 'center' }); } catch (e) {} SS.del('daftrNext'); }
    sheet('<div class="sec"><div class="n b">' + esc(want) + (N.svc ? ' · ' + esc(N.svc) : '') + (N.village ? ' · ' + esc(N.village) : '') + '</div><button id="mf">My files</button><button id="hd">Hide</button></div>');
    on('#mf', function () { T.open && T.open('pnl27', { tab: 'mine' }); }); on('#hd', function () { SS.del('daftrNext'); tog(false); host && (host.style.display = 'none'); }); return true; }
  /* ---------- 30.0 the very file asked for in Daftr (Pushpak, 24 Dec 2026: "are you thorough with ... interlinkages of every application") ----------
   * A tap in Daftr opens the Inbox at the file's service and task and presses that file's own "Take Action"; on the form the remark made
   * ready in Daftr is filled. A file waiting in the common pool needs Pull first: the official presses that. Submit is always theirs. */
  function dtAll() { [].forEach.call(document.querySelectorAll('.dt-length select,.dataTables_length select'), function (s) { var o = [].slice.call(s.options), b = o.find(function (x) { return x.value === '-1'; }) || o.sort(function (x, y) { return Number(y.value) - Number(x.value); })[0]; if (b && s.value !== b.value) setVal(s, b.value); }); }
  function rowOf30(app) { var tr = findApp(app); if (!tr || tr.tagName !== 'TR') return tr ? { tr: tr } : null;
    var A = [].slice.call(tr.querySelectorAll('a,button,input[type=button]')), nm = function (x) { return txt(x) || x.value || ''; };
    return { tr: tr, open: A.find(function (x) { return /take\s*action/i.test(nm(x)); }) || null, pull: A.find(function (x) { return /^\s*pull\s*$/i.test(nm(x)); }) || null }; }
  async function find30(app) { dtAll(); await sleep(150); var X = rowOf30(app); if (X) return X;
    var q = document.querySelector('.dt-search input,.dataTables_filter input'); if (!q) return null;   // the list's own search box: rows on its other pages
    setVal(q, app.split('/').pop()); q.dispatchEvent(new Event('keyup', { bubbles: true })); await sleep(350); X = rowOf30(app); if (!X) { setVal(q, ''); q.dispatchEvent(new Event('keyup', { bubbles: true })); } return X; }
  /* 30.1 (his words 1 Jan 2027: "exploring pending files or older files inside daftr, jumping to them on the actual portals"): a file that is not
   * in the Inbox (issued, rejected, with someone else) is opened from JanSugam's own Sent Applications, to read: its service, each task there,
   * its day of application and its number. Nothing can be submitted from that page. */
  var SENT = function () { return /wfpapproved/i.test(location.pathname); };
  function sentGo(N) { SS.del('daftrNext'); SS.set('daftrSent', { app: N.app, svc: N.sv || '', name: N.sn || '', ap: N.ap || '', who: N.who || '', st: N.st || '', tn: N.tn || '', done: N.done || 0, n: 0, t: Date.now() }); bar('Opening ' + N.app, 'Not in your Inbox. Daftr is looking in Sent Applications.'); if (SENT() && svcSel(document)) return sentPick(); sentOpen(); return true; }
  function sentOpen() { var a = [].filter.call(document.querySelectorAll('a'), function (x) { return /^\s*sent\s+applications?\s*$/i.test(txt(x)); })[0]; if (a) { a.click(); return; }
    var f = document.createElement('form'); f.method = 'POST'; f.action = 'wfpapprovedServiceList.do'; var h = document.createElement('input'); h.type = 'hidden'; h.name = 'OWASP_CSRFTOKEN'; h.value = tok(); f.appendChild(h); document.body.appendChild(f); f.submit(); }
  var viewOf = function (tr) { return tr && tr.querySelector('a[onclick*="viewDetail"],button[onclick*="viewDetail"]'); };
  async function sentPick() { var I = SS.get('daftrSent'); if (!I) return false; if (Date.now() - I.t > 180000) { SS.del('daftrSent'); return false; } if (!SENT()) return false;
    dtAll(); await sleep(150); var hit = findApp(I.app), v = viewOf(hit); if (v) { SS.del('daftrSent'); bar('Opening ' + I.app, 'From Sent Applications, to read.'); mark(hit, SAFF); v.click(); return true; }
    if (hit && hit.tagName === 'TR') { SS.del('daftrSent'); mark(hit, SAFF); try { hit.scrollIntoView({ block: 'center' }); } catch (e) {} bar(I.app, 'Found in Sent Applications. Tap it to open.'); return true; }
    var sl = svcSel(document), tb = byIN(document, 'taskIdBox'); if (!sl || !tb) { if ((I.b = (I.b || 0) + 1) > 2) return notHere(I); SS.set('daftrSent', I); sentOpen(); return true; }
    var o = [].find.call(sl.options, function (x) { return I.svc && String(x.value).split('-')[0] === String(I.svc); }) || [].find.call(sl.options, function (x) { return I.name && norm(txt(x)).indexOf(norm(svcShort(I.name))) >= 0; }); if (!o) return notHere(I);
    if (sl.value !== o.value) setVal(sl, o.value); else sl.dispatchEvent(new Event('change', { bubbles: true }));
    var opts = function () { return [].filter.call(tb.options, function (x) { return x.value && x.value !== '-1'; }); }; for (var w = 0; w < 40 && !opts().length; w++) await sleep(250); if (w < 40) await sleep(200);
    var L = opts(), rank = function (x) { var t = txt(x); return /issuing/i.test(t) ? 0 : /pool|bulk/i.test(t) ? 1 : /reject/i.test(t) ? 2 : 3; }; L.sort(function (a, b) { return rank(a) - rank(b); }); if (I.n >= L.length || I.n > 5) return notHere(I);
    var t = L[I.n]; I.n++; I.t = Date.now(); SS.set('daftrSent', I); bar('Opening ' + I.app, 'Sent Applications: ' + svcShort(I.name) + ', ' + txt(t)); setVal(tb, t.value);
    var by = [].find.call(document.querySelectorAll('input[type=radio]'), function (x) { return x.id === 'actionTakenas1' || /submission\s*date/i.test(lab(x) || ''); }); if (by && !by.checked) by.click();
    var dd = function (d, n) { var x = new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString(); return x.slice(8, 10) + '/' + x.slice(5, 7) + '/' + x.slice(0, 4); }, fd = byIN(document, 'fromDate'), td = byIN(document, 'toDate'), rn = byIN(document, 'refNo'), day = /^\d{4}-\d\d-\d\d$/.test(I.ap) ? I.ap : '';
    if (fd) setVal(fd, day ? dd(day, -1) : '01/01/2017'); if (td && day) { var nw = new Date(Date.now() + 19800000).toISOString().slice(0, 10); setVal(td, day >= nw ? dd(nw, 0) : dd(day, 1)); } if (rn) setVal(rn, I.app);
    await sleep(400); var gd = [].find.call(document.querySelectorAll('button,input[type=button],input[type=submit],a'), function (x) { return !(host && host.contains(x)) && /get\s*data/i.test(txt(x) || x.value || ''); }); if (!gd) return notHere(I); gd.click();
    for (var k = 0; k < 24; k++) { await sleep(500); var h2 = findApp(I.app); if (h2 && viewOf(h2)) return sentPick(); } return sentPick(); }   // the list can come without a new page
  function notHere(N) { SS.del('daftrNext'); SS.del('daftrSent'); var w = N.done ? 'It is finished: its way and remarks are in Daftr.' : N.st === 'APPL' ? 'It is with the applicant for correction.' : N.who ? 'At Daftr\'s last reading it was with ' + N.who + (N.tn ? ' (' + short(N.tn) + ')' : '') + '.' : '';
    bar('Not on this login: ' + N.app, w || 'JanSugam does not show it to this login now.');
    sheet('<div class="sec"><div class="n a">JanSugam does not show ' + esc(N.app) + ' in the Inbox or the Sent Applications of this login. ' + esc(w) + '</div><button class="s" id="ag">Look again</button>' + (T.open ? '<button id="od">Open in Daftr</button>' : '') + '<button id="hd">Hide</button></div>');
    on('#od', function () { T.open('c25f', { app: N.app }); }); on('#ag', function () { SS.set('daftrNext', { app: N.app, t: Date.now() }); nextGo(); }); on('#hd', function () { tog(false); host && (host.style.display = 'none'); }); tog(true); return true; }
  var NG = 0;
  async function nextGo() { if (NG) return true; NG = 1; try { return await nextGo1(); } finally { NG = 0; } }
  async function nextGo1() { var N = SS.get('daftrNext'); if (!N || Date.now() - N.t > 1800000) return false; if (PORTAL === 'rp') return rpGo(N); if (PORTAL !== 'js') return markNext(); if (N.app === 'PILE') return pileGo();
    var X = await find30(N.app);
    if (X && X.open) { SS.del('daftrNext'); bar('Opening ' + N.app, 'JanSugam is opening this file.'); mark(X.tr, SAFF); X.open.click(); return true; }
    if (X && X.pull) { N.t = Date.now(); SS.set('daftrNext', N); bar('Press Pull on this file', N.app + ' is in the common list. After Pull, Daftr opens it.'); mark(X.tr, SAFF); try { X.pull.scrollIntoView({ block: 'center' }); } catch (e) {} return true; }
    if (X && SENT() && viewOf(X.tr)) { SS.del('daftrNext'); mark(X.tr, SAFF); viewOf(X.tr).click(); return true; }
    if (X) return markNext();
    if (!N.sv) { try { var q = await T.srv('find30', { app_no: N.app }); N.sv = q.svc; N.sn = q.name; N.tn = q.task; N.who = q.who; N.st = q.st; N.ap = q.ap; N.done = q.done; } catch (e) { return markNext(); } }
    if (N.done || (N.tr = (N.tr || 0) + 1) > 3) return sentGo(N);
    SS.set('daftrNext', N); bar('Opening ' + N.app, 'Daftr is going to it in your Inbox.'); openInbox({ svc: N.sv, name: N.sn, tname: N.tn, app: N.app, wide: N.tr - 1 }); return true; }
  /** a file asked for while another file's form is open: the official says so first, their typing is not lost by itself */
  function other30(app) { var one = KIND === 'form' || KIND === 'fard'; if (!one || !APP) { bar('Finish or leave this page first', app === 'PILE' ? 'The certificates to issue wait.' : app + ' waits.'); sheet('<div class="sec"><div class="n a">You asked for ' + (app === 'PILE' ? 'the certificates to issue' : esc(app)) + '. This page is for several applications and is not submitted yet.</div><button class="s" id="oo">Leave it, open ' + (app === 'PILE' ? 'them' : esc(app.split('/').pop())) + '</button><button id="ox">Stay on this page</button></div>');
      on('#oo', function () { SS.set('daftrNext', { app: app, t: Date.now() }); nextGo(); }); on('#ox', function () { SS.del('daftrNext'); tog(false); boot(); }); tog(true); return; }
    bar('Another file is open here: ' + APP, app === 'PILE' ? 'The certificates to issue wait.' : app + ' waits.'); sheet('<div class="sec"><div class="n a">You asked for ' + (app === 'PILE' ? 'the certificates to issue' : esc(app)) + '. The form of ' + esc(APP) + ' is open; what you typed in it is not saved.</div><button class="s" id="oo">Leave this one, open ' + (app === 'PILE' ? 'them' : esc(app.split('/').pop())) + '</button><button id="ox">Stay on this file</button></div>');
    on('#oo', function () { SS.set('daftrNext', { app: app, t: Date.now() }); nextGo(); }); on('#ox', function () { SS.del('daftrNext'); if (PORTAL === 'rp') { tog(false); return boot(); } drawBar(); render(); tog(false); }); tog(true); }
  /* 30.1 the same on Revenue Plus: from the page after the login to the Dashboard, the list the file is in (Pending, Disposed, Reverted) and its
   * service, View, and the file's own Process, which only opens it */
  var RPW = { P: 'Pending', D: 'Disposed', R: 'Reverted' };
  async function rpGo(N) { SS.set('daftrNext', N); var R1 = [].filter.call(document.querySelectorAll('input[type=radio][name*="rblResultType"]'), vis), keepN = function () { N.t = Date.now(); SS.set('daftrNext', N); };
    var take = function () { var hit = findApp(N.app); if (!hit || hit.tagName !== 'TR') return false; var b = [].find.call(hit.querySelectorAll('input[type=submit],input[type=button],button,a'), function (x) { return /^\s*(process|open|view)\s*$/i.test(txt(x) || x.value || ''); });
      SS.del('daftrNext'); mark(hit, SAFF); if (b) { bar('Opening ' + N.app, 'Revenue Plus is opening this file.'); b.click(); } else { bar(N.app, 'Marked in the list below.'); try { hit.scrollIntoView({ block: 'center' }); } catch (e) {} } return true; };
    if (R1.length && take()) return true;
    if (!R1.length) { if ((N.d = (N.d || 0) + 1) > 2) return rpNot(N); var a = [].filter.call(document.querySelectorAll('a'), function (x) { return /^\s*dashboard\s*$/i.test(txt(x)); }).sort(function (x, y) { return /__doPostBack/.test(y.getAttribute('href') || '') - /__doPostBack/.test(x.getAttribute('href') || ''); })[0]; if (!a) { bar('Next: ' + N.app, 'Open the Dashboard of Revenue Plus. Daftr then opens the file.'); keepN(); return true; } keepN(); bar('Opening ' + N.app, 'Daftr is opening the Dashboard.'); a.click(); return true; }
    if (!N.rs) { try { var q = await T.srv('find30', { app_no: N.app }); N.sv = q.svc; N.sn = q.name; N.rs = q.rs || 'P'; } catch (e) { return rpNot(N); } }
    if (N.v) return rpNot(N); var wd = RPW[N.rs] || 'Disposed';
    var rd = R1.find(function (x) { return String(x.value).toLowerCase() === wd.charAt(0).toLowerCase() || new RegExp(wd, 'i').test(lab(x) || ''); }); bar('Opening ' + N.app, wd + ' · ' + svcShort(N.sn || ''));
    if (rd && !rd.checked && (N.r = (N.r || 0) + 1) < 3) { keepN(); rd.click(); await sleep(1200); }
    var sl = [].find.call(document.querySelectorAll('select[name*="ddlServiceType"]'), vis), o = sl && ([].find.call(sl.options, function (x) { return String(x.value) === String(N.sv); }) || [].find.call(sl.options, function (x) { return N.sn && norm(txt(x)) === norm(N.sn); }));
    if (sl && o && sl.value !== o.value && (N.s = (N.s || 0) + 1) < 3) { keepN(); setVal(sl, o.value); await sleep(1200); }
    var vb = [].find.call(document.querySelectorAll('input[name*="btnResultType"],button[name*="btnResultType"]'), vis); if (!vb) return rpNot(N); N.v = 1; keepN(); vb.click();
    for (var k = 0; k < 30; k++) { await sleep(500); if (take()) return true; } return rpNot(N); }   // the list can come without a new page
  function rpNot(N) { SS.del('daftrNext'); var w = N.rs === 'X' ? 'It was no longer in your list at Daftr\'s last reading.' : 'Revenue Plus does not show it in ' + (RPW[N.rs] || 'the list') + ' now.'; bar('Not found here: ' + N.app, w);
    sheet('<div class="sec"><div class="n a">' + esc(w) + ' It may have moved since Daftr last read the portal.</div><button class="s" id="ag">Look again</button>' + (T.open ? '<button id="od">Open in Daftr</button>' : '') + '<button id="hd">Hide</button></div>');
    on('#ag', function () { SS.set('daftrNext', { app: N.app, t: Date.now() }); nextGo(); }); on('#od', function () { T.open('c25f', { app: N.app }); }); on('#hd', function () { tog(false); host && (host.style.display = 'none'); }); tog(true); return true; }
  /** a file asked for in the moment this page was opening: never forgotten in silence */
  function askNext() { var N = SS.get('daftrNext'); if (!N) return; if (Date.now() - N.t > 15000 || norm(N.app) === norm(APP)) { if (norm(N.app) === norm(APP)) SS.del('daftrNext'); return; } other30(N.app); }
  /** the remark and the choice made in Daftr, on the form: only while the remark box is empty, once a page */
  function want30(act) { var K = [/reject/i, /\bedit\b/i, /issue\s*certificate|\bpool\b/i, /patwari/i, /girdawar|kanungo/i, /naib/i, /dealing/i, /issuing|tehsildar/i], a = norm(act), L = options(), k = K.findIndex(function (x) { return x.test(act); });
    return L.find(function (o) { return norm(o.label) === a || norm(lab(o.t || o.a)) === a; }) || L.find(function (o) { return k >= 0 && K.findIndex(function (x) { return x.test(o.label); }) === k; }) || null; }
  async function ready30() { var Q = F && F.z30, P = SS.get('daftrPile30'); if (!Q && F && F.me.part === 'teh' && P && P.G.some(function (g) { return g.refs.indexOf(APP) >= 0; })) Q = { text: PILE30, act: 'Issue Certificate', at: 'pile' };   // one file of its service in the pile
    if (!Q || !Q.text || LOCAL.z30 === Q.at + Q.text) return; var el = remarkBox(F.me.part), cur = el ? String(el.value || '').trim() : ''; if (cur && cur !== LOCAL.z30t) return; LOCAL.z30 = Q.at + Q.text; LOCAL.z30t = Q.text.trim();
    var o = Q.act ? want30(Q.act) : null; if (o) { try { return await decide(o, Q.text); } catch (e) { note('a', e.message); } }
    if (!el) return; putIn(el, Q.text); keepFill(null); boxCheck(el); tog(false); bar('Your remark from Daftr is filled', 'Yours to do: choose where it goes' + (Q.act ? ' (' + Q.act + ')' : '') + '. Check, then press Submit.', [chip('Not submitted yet', 'a')]); }
  /* the certificates to issue together (part 4): service by service, only the files made ready in Daftr are ticked */
  var PILE30 = 'Scrutinised. Reports on record seen and certificate details checked with each application. Approved for issuance.';
  async function pileGo(skip) { var N = SS.get('daftrNext'), P = SS.get('daftrPile30');
    if (N && N.app === 'PILE') { SS.del('daftrNext'); var q = await T.srv('pile30', {}); P = { t: Date.now(), G: q.groups || [], i: 0, ps: 0, seen: {}, on: 0, nw: 1 }; }
    if (!P) return false; if (Date.now() - P.t > 3600000 || !P.G.length) { SS.del('daftrPile30'); return false; }
    var save = function () { P.t = Date.now(); SS.set('daftrPile30', P); }, G = P.G[P.i], all = P.G.reduce(function (a, g) { return a + g.refs.length; }, 0);
    if (P.nw) delete P.nw; else if (!skip) { var sl = svcSel(document), sv = sl ? String(sl.value || '').split('-')[0] : ''; if (!sl || !byIN(document, 'taskIdBox')) return false;   // signing and done pages: the pile waits
      if (sv && String(sl.value) !== '-1' && G.svc && sv !== String(G.svc)) { SS.del('daftrPile30'); return false; }   // the official chose another service: Daftr stops driving
      if ((!sv || String(sl.value) === '-1') && !P.g) { leave(); return true; }
      P.g = 0;
      dtAll(); await sleep(150); var L = lstRows(), W = L.filter(function (x) { return G.refs.indexOf(x.app) >= 0; });
      if (W.length) { L.forEach(function (x) { var w = W.indexOf(x) >= 0; if (x.cb.checked !== w) x.cb.click(); if (x.cb.checked !== w) { x.cb.checked = w; x.cb.dispatchEvent(new Event('change', { bubbles: true })); } if (w) { mark(x.tr, GREEN); P.seen[x.app] = 1; } }); save();
        var bt = document.getElementById('bulkDsc') || [].find.call(document.querySelectorAll('button,input[type=button]'), function (b) { return !(host && host.contains(b)) && /process|bulk|selected/i.test(b.textContent || b.value || ''); }); if (bt) { mark(bt, GREEN); try { bt.scrollIntoView({ block: 'center' }); } catch (e) {} }
        bar('Ticked ' + W.length + ' of ' + G.refs.length + ': ' + svcShort(G.name), 'Press ' + ((bt && (txt(bt) || bt.value)) || 'Process') + ' on this page. Nothing else is ticked.', [chip(W.length + ' ticked', 'g')].concat(P.G.length > 1 ? [chip('Service ' + (P.i + 1) + ' of ' + P.G.length, 'b')] : []));
        sheet('<div class="sec"><div class="n g">' + W.length + ' ticked: ' + esc(W.map(function (x) { return x.app.split('/').pop(); }).join(', ')) + '</div>' + (P.i + 1 < P.G.length ? '<button id="pn">Next service: ' + esc(svcShort(P.G[P.i + 1].name)) + '</button>' : '') + '<button id="ps">Stop</button></div>');
        on('#pn', function () { P.i++; P.ps = 0; save(); leave(); }); on('#ps', function () { SS.del('daftrPile30'); tog(false); host && (host.style.display = 'none'); }); tog(false); return true; } }
    if (P.on) { if (P.ps < 1) P.ps++; else { P.i++; P.ps = 0; } }
    function leave() { var g = P.G[P.i]; P.on = 1; P.g = 0; save(); openInbox({ svc: g.svc, name: g.name, tname: g.task, pool: P.ps, pile: 1, wide: 2 }); }
    if (P.i < P.G.length) { bar('Certificates to issue: ' + svcShort(P.G[P.i].name), 'Daftr is opening the list and will tick only yours.'); leave(); return true; }
    SS.del('daftrPile30'); var no = []; P.G.forEach(function (g) { g.refs.forEach(function (x) { if (!P.seen[x]) no.push(x); }); });
    bar(no.length === all ? 'None of the ' + all + ' is in your Inbox now' : 'No more of these certificates in your Inbox', no.length ? no.length + ' of ' + all + ' not seen here: ' + no.map(function (x) { return x.split('/').pop(); }).join(', ') : 'All ' + all + ' were ticked and gone through.', [chip(no.length ? 'Check' : 'Done', no.length ? 'a' : 'g')]); sheet('<div class="sec"><button id="hd">Hide</button></div>'); on('#hd', function () { tog(false); host && (host.style.display = 'none'); }); tog(false); return true; }
  /* logged out midway (board 16): after logging in again, Daftr offers the file the person was on */
  function relogin() { var L = LS.get('daftrLast'); if (!L || L.p !== PORTAL || Date.now() - L.t > 3 * 3600000 || !SS.get('daftrRelog')) return false; SS.del('daftrRelog');
    bar('You were on ' + L.app, 'Before the login ended. Tap to go back to it.'); sheet('<div class="sec"><div class="n b">Your ' + PNAME + ' login ended while you were on ' + esc(L.app) + '.</div><button class="s" id="bk">Back to ' + esc(L.app.split('/').pop()) + '</button><button id="hd">Not now</button></div>');
    on('#bk', function () { SS.set('daftrNext', { app: L.app, t: Date.now() }); if (PORTAL === 'js') inbox(); else if (PORTAL === 'rp') nextGo(); else note('b', 'Open ' + L.app + ' from the list.'); }); on('#hd', function () { host.style.display = 'none'; }); tog(true); return true; }

  /* ---------- the Tehsildar's Inbox list (his idea 3): every file checked, the ones with no flags ticked for one bulk action ----------
   * Daftr reads each listed file's stage remarks (as on the form), marks the rows, and ticks the clean ones on JanSugam's own
   * check boxes. He presses JanSugam's bulk button, chooses the action in the panel there, and presses Submit and signs. */
  var LST = null;
  function lstRows() { return [].map.call(document.querySelectorAll('input[name=approvedApplication]'), function (cb) { var tr = cb.closest('tr'), m = tr && txt(tr).match(REF); return m ? { cb: cb, tr: tr, app: m[0], id: String(cb.value).split('_')[0] } : null; }).filter(Boolean); }
  async function listPage() {
    var rows = lstRows(); if (!rows.length) return false; var tb = byIN(document, 'taskIdBox'), tsel = tb && tb.options && tb.options[tb.selectedIndex], task = tsel ? txt(tsel) : '', tid = tb ? String(tb.value || '').split('-')[0] : '';
    var r; try { r = await T.srv('lst', { apps: rows.map(function (x) { return x.app; }).slice(0, 100), task: task }); } catch (e) { return false; }
    if (!r || r.part !== 'teh') return false;
    LST = { rows: rows, st: r.apps || {}, task: task, tid: tid, pool: /pool|bulk/i.test(task), stop: 0 }; lstDraw(); return true; }
  function lstDraw() { var L = LST, ok = [], fl = [], un = [];
    L.rows.forEach(function (x) { var s = L.st[x.app] || {}; if (s.f && s.f.length) { fl.push(x); mark(x.tr, RED); } else if (s.read) { ok.push(x); mark(x.tr, GREEN); } else { un.push(x); mark(x.tr, '#94A3B8'); } });
    bar((L.pool ? 'Pool: ' : 'Your list: ') + L.rows.length + ' applications', ok.length + ' with no flags · ' + fl.length + ' with flags · ' + un.length + ' not checked yet', [chip(ok.length + ' clean', 'g')].concat(fl.length ? [chip(fl.length + ' flagged')] : []));
    sheet('<div class="sec"><h4>' + esc(L.task || 'This list') + '</h4>' +
      (un.length ? '<div class="n a">' + un.length + ' not checked by Daftr yet. Daftr reads their stage remarks and the application, as on the form.</div><button class="s" id="lc">Check the ' + un.length + '</button>' : '') +
      (ok.length ? '<div class="n g">' + ok.length + ' with no flags (green).</div><button class="s" id="lt">Tick the ' + ok.length + ' with no flags</button>' : '<div class="n b">No file on this list is checked and clean yet.</div>') +
      (fl.length ? '<div class="n r">' + fl.length + ' with flags (red): open each and decide.</div><ul>' + fl.slice(0, 30).map(function (x) { var s = L.st[x.app]; return '<li><b>' + esc(x.app.split('/').pop()) + '</b>: ' + esc((s.f || []).join(', ')) + ' <button data-go="' + esc(x.app) + '">Show</button></li>'; }).join('') + '</ul>' : '') +
      '<div class="hi">' + (L.pool ? 'Then press JanSugam\'s bulk sign button yourself. Daftr checks the signing page against your scrutiny.' : 'Then press JanSugam\'s button for the selected files. On the form that opens, the Daftr panel ticks Forward to Pool (or Issue) and writes your remark. You press Submit and sign.') + '</div></div>');
    on('#lc', function (b) { busy(b, 'Checking', lstCheck); });
    on('#lt', function () { lstTick(ok); });
    on('[data-go]', function (b) { var el = findApp(b.getAttribute('data-go')); if (el) { try { el.scrollIntoView({ block: 'center' }); } catch (e) {} } tog(false); });
    tog(true); }
  async function lstCheck() { var L = LST, todo = L.rows.filter(function (x) { var s = L.st[x.app] || {}; return !s.read && !(s.f && s.f.length); }), n = 0;
    for (var i = 0; i < todo.length && !L.stop; i++) { var x = todo[i]; bar('Checking ' + (i + 1) + ' of ' + todo.length, x.app);
      try { var D = await readFile(x.app, { appId: x.id, flag: 'N', task: L.tid }), q = await T.srv('rmk', Object.assign(chkBody(x.app, D, {}), { list: 1 })); L.st[x.app] = { f: (q.flags || []).map(function (f) { return (F && F.flagw && F.flagw[f.kind]) || q.flagw && q.flagw[f.kind] || f.kind; }), read: D.dg && D.dg.rows ? 1 : 0 }; n++; } catch (e) { L.st[x.app] = { f: ['Not read: ' + (e && e.message || e)], read: 0 }; }
      await sleep(150); }
    lstDraw(); note('b', 'Checked ' + n + ' of ' + todo.length + '.'); }
  function lstTick(ok) { var want = {}, n = 0; ok.forEach(function (x) { want[x.app] = 1; });
    LST.rows.forEach(function (x) { var on = !!want[x.app]; if (x.cb.checked !== on) x.cb.click(); if (x.cb.checked !== on) { x.cb.checked = on; x.cb.dispatchEvent(new Event('change', { bubbles: true })); } if (on) n++; });
    var bt = document.getElementById('bulkDsc') || [].find.call(document.querySelectorAll('button,input[type=button]'), function (b) { return vis(b) && /bulk|proceed|selected/i.test(b.textContent || b.value || ''); });
    if (bt) { mark(bt, GREEN); try { bt.scrollIntoView({ block: 'center' }); } catch (e) {} }
    tog(false); bar('Ticked ' + n + ' with no flags', 'Flagged and unchecked files are left unticked. Press JanSugam\'s ' + (LST.pool ? 'bulk sign' : 'bulk') + ' button yourself.', [chip(n + ' ticked', 'g')]); }

  /* ---------- the form for several applications at once (JanSugam's bulk action): the same decision, one remark for all ---------- */
  var BAPPS = [];
  async function bulkForm() { BAPPS = (txt(document.body).match(REF) || []).filter(function (x, i, A) { return A.indexOf(x) === i; }); if (!BAPPS.length) return; APP = BAPPS[0];
    var task = txt(document.querySelector('h4.shaded_div')).replace(/^Action to be Taken by\s*/i, ''); bar(BAPPS.length + ' applications', 'Daftr is checking them against your scrutiny');
    try { F = await T.srv('file', { portal: 'js', app_no: APP, task: task, log: 0 }); } catch (e) { bar(BAPPS.length + ' applications', e.message); return; }
    /* 29.9.1 (his bulk domicile form, 21 Dec 2026 4:34 PM: only "Forward to Dealing Assistant"): new files marked to the BCG are not
     * checked against his scrutiny; they have not been scrutinised yet */
    var mk = F.me.teh && marking(), c = null; if (F.me.teh && !mk) { try { c = await T.srv('bulk', { apps: BAPPS }); } catch (e) {} }
    var bad = c ? c.apps.filter(function (x) { return !x.ok; }) : []; LOCAL.bulk = { n: BAPPS.length, bad: bad.length, ok: !!c && !bad.length, mark: mk };
    bar(BAPPS.length + ' applications on one form', c ? (bad.length ? bad.length + ' not cleared in Daftr: take them off before you Submit' : 'All ' + BAPPS.length + ' cleared in Daftr') : mk ? 'New files to the Dealing Assistant: one remark for all of them' : 'One remark for all of them', c ? [chip(bad.length ? bad.length + ' not cleared' : 'All clear', bad.length ? '' : 'g')] : []);
    bad.forEach(function (x) { var el = findApp(x.app); if (el) mark(el, RED); });
    var H = [(c ? (bad.length ? '<div class="n r">' + bad.length + ' of ' + BAPPS.length + ' not cleared:</div><ul>' + bad.map(function (x) { return '<li><b>' + esc(x.app) + '</b>: ' + esc(x.why) + '</li>'; }).join('') + '</ul>' : '<div class="n g">All ' + BAPPS.length + ' are clean in Daftr: checked by the BCG or cleared by you.</div>') : ''), decPart(), drPart()];
    sheet(H.join('')); wireDec(); wireDr(); tog(true);
    /* 30.0 the pile made ready in Daftr: the same remark on all, the choice ticked */
    var P = SS.get('daftrPile30'), mine = {}; if (P && !bad.length && F.me.part === 'teh') { P.G.forEach(function (g) { g.refs.forEach(function (x) { mine[x] = 1; }); }); var el = remarkBox('teh'); if (BAPPS.every(function (x) { return mine[x]; }) && !(el && String(el.value || '').trim())) { var o = OPTS.find(function (x) { return x.kind === 'issue'; }); if (o) { try { await decide(o, PILE30); } catch (e) { note('a', e.message); } } } } }
  /* ---------- the bulk signing page (board 23): every application on it against the files he cleared ---------- */
  async function bulk() {
    var refs = (txt(document.body).match(REF) || []).filter(function (x, i, A) { return A.indexOf(x) === i; }); if (!refs.length) return;
    bar('Bulk signing: ' + refs.length + ' applications', 'Daftr is checking them against your scrutiny');
    var r; try { r = await T.srv('bulk', { apps: refs }); } catch (e) { bar('Bulk signing', e.message); return; }
    var bad = r.apps.filter(function (x) { return !x.ok; }), all = r.apps.length;
    bar(bad.length ? r.ok + ' of ' + all + ' match your scrutinised list' : all + ' of ' + all + ' scrutinised. Sign.', bad.length ? bad.length + ' not cleared in Daftr: take ' + (bad.length === 1 ? 'it' : 'them') + ' out of the pool before you sign' : 'Nothing is signed until you tap Sign on JanSugam.', [chip(bad.length ? bad.length + ' not cleared' : 'All match', bad.length ? '' : 'g')]);
    bad.forEach(function (x) { var el = findApp(x.app); if (el) mark(el, RED); });
    sheet('<div class="sec">' + (bad.length ? '<div class="n r">' + bad.length + ' of ' + all + ' not cleared:</div><ul>' + bad.map(function (x) { return '<li><b>' + esc(x.app) + '</b>: ' + esc(x.why) + ' <button data-go="' + esc(x.app) + '">Show</button></li>'; }).join('') + '</ul>' : '<div class="n g">All ' + all + ' are clean in Daftr: checked by the BCG or cleared by you.</div>') +
      '<div class="hi">Bulk signing signs every file on this page in one go. Daftr checks the page against the files you cleared, one by one, before you sign.</div></div>');
    on('[data-go]', function (b) { var el = findApp(b.getAttribute('data-go')); if (el) { try { el.scrollIntoView({ block: 'center' }); } catch (e) {} } tog(false); });
    if (bad.length) tog(true);
  }

  /* ---------- Revenue Plus, Auto Appeals, RCCMS: the same strip and drafts; forms Daftr has not seen are learnt ---------- */
  function fmap() { var path = location.pathname, F2 = [], seen = {};
    [].forEach.call(document.querySelectorAll('input,select,textarea,button'), function (el) { if (!vis(el) || /^(hidden|password)$/.test(el.type)) return; var l = el.id && document.querySelector('label[for="' + el.id + '"]');
      var k = el.tagName.toLowerCase() + (el.type ? ':' + el.type : ''), n = el.name || el.id || '', lb = el.tagName === 'BUTTON' || /^(submit|button)$/.test(el.type) ? (el.value || txt(el)) : txt(l);
      var key = k + n; if (seen[key]) return; seen[key] = 1; F2.push({ k: k.slice(0, 12), n: n.slice(0, 80), l: String(lb || '').slice(0, 80), t: el.tagName === 'SELECT' ? 'select' : el.type || '' }); });
    if (F2.length < 2) return; var sig = path + '|' + F2.map(function (f) { return f.n; }).join(','); if (SS.get('daftrFm:' + sig)) return; SS.set('daftrFm:' + sig, 1);
    T.srv('fmap', { portal: PORTAL, path: path, title: document.title, fields: F2 }).catch(function () {}); }
  /* 30.0, point 32: a file on Revenue Plus. Who holds it, what does not agree in it, and the decision made in Daftr put in the portal's own
   * boxes. A fard's return has no box for words: a reason from the menu and ticks; the portal loads a part of the page again after each, so
   * Daftr goes step by step and looks each time at what stands there. It never presses Send Back, Submit or Process. */
  var V46 = null, PID = function (k) { return document.querySelector('[id$="_' + k + '"]'); }, HOLD = { mark: 'New, not sent on yet', app: 'With the applicant', ph: 'With the Patwari', gq: 'With the Girdawar', nt: 'With the Naib Tehsildar', teh: 'Reports are in, with the Tehsildar' };
  /** the line on who holds it: the Tehsildar's page allows a decision once the Patwari has reported, though the others have not written */
  function hold46() { var w = { gq: 'the Girdawar', nt: 'the Naib Tehsildar' }[V46.at]; return w && V46.fard && PID('btnProcessApplication') ? 'Patwari has reported, ' + w + ' has not written yet' : HOLD[V46.at] || ''; }
  function rpDo(w) { SS.set('daftrFr46', Object.assign({ app: APP, t: Date.now(), n: 0 }, w)); tog(false); rpStep(); }
  var rpT = 0; function rpStep() { clearTimeout(rpT); var w = SS.get('daftrFr46'); if (!w || w.app !== appOnPage() || Date.now() - w.t > 90000) { SS.del('daftrFr46'); return; } var K = RPF46, again = function (ms) { SS.set('daftrFr46', w); rpT = setTimeout(rpStep, ms || 1300); }, end = function (k, t) { SS.del('daftrFr46'); note(k, t); if (k === 'g') { tog(false); bar(k === 'g' ? 'Ready' : APP, t); } };
    if (++w.n > 30) return end('a', 'The portal did not take it all. Check the boxes yourself.');
    if (w.k === 'ret') { var d = PID('ddlRevertRemarks'); if (!d) return end('a', 'This page has no Send Back to User. Open the file from your pending list.'); if (d.value !== w.why) { if (w.tr > 4) return end('a', 'Choose the reason yourself: the portal did not take it.'); w.tr = (w.tr || 0) + 1; bar('Daftr is setting the return', 'Reason'); setVal(d, w.why); return again(1800); }
      var box46 = [].slice.call(document.querySelectorAll('input[type=checkbox][id*="chkDeficiencies"]')), want = (w.tick || []).map(function (t) { return (K.TICK.filter(function (x) { return x[0] === t; })[0] || [])[1]; }), N = function (x) { return String(x || '').toLowerCase().replace(/[^a-z]/g, ''); }, off = w.why === '13' && box46.length ? box46.filter(function (c) { var l = document.querySelector('label[for="' + c.id + '"]'), on1 = want.some(function (x) { return N(x) === N(txt(l)); }); return c.checked !== on1; })[0] : null;
      if (w.why === '13' && !box46.length) return again(900); if (off) { if ((w.ck = (w.ck || 0) + 1) > 14) return end('a', 'Tick the boxes yourself: the portal did not take them.'); bar('Daftr is setting the return', 'Tick marks'); off.click(); return again(1800); }
      var rb = PID('txtRevertBackRemarks'); if (rb && !rb.disabled && !rb.readOnly && w.text && rb.value !== w.text) { setVal(rb, w.text); mark(rb, GREEN); } mark(d, GREEN); mark(PID('btnRevertBack'), SAFF); try { PID('btnRevertBack').scrollIntoView({ block: 'center' }); } catch (e) {} return end('g', 'The return is set. Look at it, then press Send Back to User yourself.'); }
    if (w.k === 'pat') { var m = PID('txtMemberRemarks'); if (!m) return end('a', 'This page has no box for remarks. Open the file from your pending list.'); setVal(m, w.text); mark(m, GREEN); mark(PID('btnSendtoPt'), SAFF); try { m.scrollIntoView({ block: 'center' }); } catch (e) {} return end('g', 'The remark is in the box. Press Send Back to Patwari yourself.'); }
    var rd = PID('rblActionType_' + (w.k === 'rej' ? 1 : 0)), fr = PID('txtTehsildarFinalRemarks'); if (!rd && !fr) return end('a', 'This page has no final action. Open the file from your pending list.'); if (rd && !rd.checked) { if (w.tr > 4) return end('a', 'Choose ' + (w.k === 'rej' ? 'Reject' : 'Approve') + ' yourself: the portal did not take it.'); w.tr = (w.tr || 0) + 1; bar('Daftr is setting your decision', w.k === 'rej' ? 'Reject' : 'Approve'); rd.click(); return again(1800); }
    if (!fr) return again(900); setVal(fr, w.text); mark(fr, GREEN); mark(PID('btnProcessApplication'), SAFF); try { fr.scrollIntoView({ block: 'center' }); } catch (e) {} end('g', (w.k === 'rej' ? 'Reject' : 'Approve') + ' and the remark are set. Read it, then press the button yourself.'); }
  function rpTeh() { var C = V46.C.filter(function (c) { return c.r; }), con = C.some(function (c) { return c.k === 'con'; }), bef = V46.rets.some(function (r) { return r.con; }), ph = C.filter(function (c) { return c.w === 'ph' && c.k !== 'con'; }).map(function (c) { return c.r; }), ap = C.filter(function (c) { return c.w === 'app' && c.k !== 'con'; }).map(function (c) { return c.r; }), last = V46.rets.slice(-1)[0], A = [];
    if (con && !bef && V46.g.n < V46.g.max) A.push(['ret', 'Return: consent of co-sharers missing', { why: '13', tick: ['con'] }]); if (con && bef) A.push(['rej', 'Reject: consent still missing', { text: RPF46.teh('rej', { con: 1, ret: last.d }) }]); if (ph.length) A.push(['pat', 'Back to the Patwari: ' + ph.length + (ph.length > 1 ? ' corrections' : ' correction'), { text: RPF46.teh('pat', { pts: ph }) }]); if (!con && ap.length) A.push(['rej', 'Reject, with the reason', { text: RPF46.teh('rej', { pts: ap, ret: last && last.d }) }]); if (!con && !ph.length && !ap.length) A.push(['ok', 'Approve', { text: RPF46.teh('ok') }]); return A; }
  function rpSee() { if (!V46) return ''; var H = '', n = V46.rets.length, C = V46.C, B = C.filter(function (c) { return c.b; }).length, tl = [hold46() || '', n ? 'Returned ' + (n === 1 ? 'once' : n + ' times') + ', last on ' + RPF46.D(V46.rets[n - 1].d) : V46.at === 'teh' ? 'Never returned' : '', V46.due ? 'Last date ' + RPF46.D(V46.due) : ''].filter(Boolean).join('. '), li = function (c) { return '<li><b>' + esc(c.t) + '</b>' + (c.s ? '<br>' + esc(c.s) : '') + '</li>'; };
    H += B ? vdt('!', 'r', B + ' to be corrected', tl) : C.length ? vdt('!', 'a', C.length + (C.length > 1 ? ' things' : ' thing') + ' to know', tl) : V46.fard && V46.at !== 'ph' && V46.at !== 'mark' ? vdt('✓', 'g', 'Nothing found that does not agree', tl) : tl ? vdt('i', '', hold46() || 'Revenue Plus file', tl) : '';
    if (C.length) H += '<div class="sec"><ul>' + C.slice(0, 4).map(li).join('') + '</ul>' + (C.length > 4 ? '<div id="c46" hidden><ul>' + C.slice(4).map(li).join('') + '</ul></div><button id="m46">' + (C.length - 4) + ' more</button>' : '') + '</div>';
    var me = V46.mine, d = (me && me.d) || {}; if (me && (me.t || d.k === 'ret')) H += '<div class="sec"><h4>Made ready in Daftr</h4><div class="rm1">' + esc(me.t || 'Return: ' + ((RPF46.WHY.filter(function (x) { return x[0] === d.why; })[0] || [])[1] || '')) + '</div><button class="s big" id="f46">Put it on this page</button></div>';
    else if (V46.part === 'teh' && V46.fard && PID('btnProcessApplication')) H += '<div class="sec"><h4>Your decision</h4>' + rpTeh().map(function (a, i) { return (a[2].text && !i ? '<div class="rm1">' + esc(a[2].text) + '</div>' : '') + '<button class="' + (i ? 'dc' : 's big') + '" data-d46="' + i + '">' + esc(a[1]) + '</button>'; }).join('') + '<button class="dc" id="w46">Decide in Daftr, in your own words</button><div class="hi">Daftr only fills. You press the button of the portal.</div></div>';
    else if (V46.part) H += '<div class="sec"><button class="s big" id="w46">' + (V46.part === 'teh' ? 'Decide in Daftr' : 'Write the remark in Daftr') + '</button></div>'; return H; }
  function rpWire() { on('#m46', function (b) { R.getElementById('c46').hidden = false; b.remove(); place(); }); on('#w46', function () { if (T.open) T.open('rw46', { app: APP }); }); on('[data-d46]', function (b) { var a = rpTeh()[Number(b.getAttribute('data-d46'))]; rpDo(Object.assign({ k: a[0] }, a[2])); });
    on('#f46', function () { var me = V46.mine, d = me.d || {}; if (V46.part === 'teh') return rpDo({ k: d.k, why: d.why, tick: d.tick, text: me.t }); var el = remarkBox(V46.part); if (!el) return note('a', 'No remark box found on this page.'); setVal(el, me.t); mark(el, GREEN); tog(false); bar('Ready', 'Your remark is in the box. Read it, then press Submit yourself.'); }); }
  /* ---- the whole file in one PDF, on both portals ---- */
  var whBtn = function () { return typeof window.__daftrWhole === 'function' && T.open && APP ? '<div class="sec"><h4>Whole file in one PDF</h4><button id="wh1">To share: without Aadhaar and bank papers</button><button id="wh2">Everything</button></div>' : ''; };
  /* 30.2.1 (an agriculture file, 2 Jan 2027, 3:11 PM: one page, "Documents in this PDF: None."): JanSugam gave nothing for the file and the PDF was
   * made all the same. Now it is asked once more; when nothing comes, no PDF is made and the reason is said; a page that does not open is named in the PDF. */
  var WHOUT = /type=["']?password/i;
  async function whHist(src, pages, no) { var h = null, c = '', w = '', NP = ' No PDF was made.', lg = function (o) { T.srv('pv', { why: 'whole file, no documents: ' + APP + ' ' + o + ' rows=' + (h ? h.hist.length : '-') + ' n=' + (h ? h.n : 0) + ' form=' + c.length }).catch(function () {}); };
    for (var k = 0; k < 2 && !c; k++) { if (k) { bar(APP, 'JanSugam did not answer fully. Asking once more'); await sleep(1500); }
      try { h = await history(src); } catch (e) { w = 'net'; continue; } if (h.out) { w = 'out'; break; } if (!h.hist.length && !h.cit) { w = 'none'; continue; } if (!h.cit) { w = 'nolink'; continue; }
      try { c = await post(h.cit.u, h.cit.p); } catch (e) { c = ''; } w = ''; if (c && WHOUT.test(c)) { c = ''; w = 'out'; break; } if (!/class=["'][^"']*\b(tdata|trow)\b|<table/i.test(c)) c = ''; }
    if (w === 'out') { lg(w); drawBar(); throw new Error('Your login on JanSugam has ended. Log in, open the file and tap it again.' + NP); } if (!h || (!h.hist.length && !h.cit)) { lg(w); drawBar(); throw new Error('JanSugam did not give this file, asked twice. Open the file again and tap it once more.' + NP); }
    if (c) { pages.push({ who: '', html: c }); if (!window.__daftrWholeHas || !window.__daftrWholeHas(c)) { lg('nodoc'); no.push(['Documents of the applicant', 'Daftr found none on the application page. Look at it on JanSugam']); } } else { lg(w || 'form'); no.push(['Documents of the applicant', 'JanSugam did not open the application page, asked twice']); } return h; }
  function whWire() { var run = function (all) { return function (b) { busy(b, 'Gathering', async function () { var sum = null, pages = [], no = []; try { sum = await T.srv('whole', { portal: PORTAL, app_no: APP }); } catch (e) { sum = { t: txt(document.querySelector('h1,h2,h3')) || PNAME, rows: [], way: [], look: [e.message] }; }
        if (PORTAL === 'js') { var src = histSrc(); if (!src) throw new Error('Open the application itself, then tap it again.'); bar(APP, 'Opening the application'); var h = await whHist(src, pages, no); for (var i = 0; i < h.hist.length && i < 30; i++) { var x = h.hist[i]; if (!x.go || !x.p) continue; bar(APP, 'Stage ' + (i + 1) + ' of ' + h.hist.length); try { var sh = await post(x.go.u, x.go.p); if (WHOUT.test(sh)) throw new Error('login'); pages.push({ who: short(x.t), html: sh }); } catch (e) { no.push([short(x.t) + ', ' + String(x.p).slice(0, 10), 'the page of this step did not open']); } } }
        var r = await window.__daftrWhole({ portal: PORTAL, app: APP, all: all, sum: sum, pages: pages, no: no, tok: PORTAL === 'js' ? tok() : '', say: function (t) { bar(APP, t); }, open: function (a) { return T.open('paper29', a); } }); drawBar(); note(r.n ? 'g' : 'a', r.n + (r.n === 1 ? ' document' : ' documents') + ' given to Daftr.' + (r.no.length ? ' Not joined: ' + r.no.map(function (z) { return z[0]; }).join(', ') + '.' : '')); }); }; }; on('#wh1', run(0)); on('#wh2', run(1)); }
  async function rpForm(fard) {
    APP = appOnPage(); fmap(); if (!APP) { bar('Daftr on Revenue Plus', 'Open an application to see its strip.'); return; } LS.set('daftrLast', { app: APP, t: Date.now(), p: PORTAL });
    try { F = await T.srv('file', { portal: 'rp', app_no: APP, task: document.title, log: 1 }); } catch (e) { bar(APP, e.message); return; } V46 = null; FO = { pb: 1, fd: !!fard }; drawBar(); var H = [];
    if (typeof RPF46 === 'object') { try { V46 = await T.srv('rpsee', { app_no: APP, page: RPF46.read(document) }); } catch (e) { H.push('<div class="n a">' + esc(e.message) + '</div>'); } } H.push(rpSee());
    if (fard && typeof window.__daftrFillRP === 'function') H.push(fold('fd', 'Numbers from the Fard', 'Copied, not typed', '<div class="sec"><div class="hi">Khewat, khata and khasra, copied from the application, never typed again. Fard ke number apne aap.</div><button class="s" id="fd">Copy the numbers</button></div>'));
    if (!V46 || !V46.fard) { H.push(fold('pb', 'What to check', '', rpPbPart())); H.push(fold('dr', 'Ready remarks', drafts().length ? String(drafts().length) : 'None', drPart())); } H.push(fold('wh', 'Whole file in one PDF', 'To share or save', whBtn())); H.push(fold('ps', 'Bring back a decision', 'Paste a remark', psPart())); H.push('<div class="sec"><button id="mf">My files</button>' + (T.open ? '<button id="od">Open in Daftr</button>' : '') + '<button id="hd">Hide</button></div>'); sheet(H.join('')); wireRp(); rpWire(); whWire(); wireFo(); wirePs(); if (V46) { bar((F.strip && F.strip.svc_name || V46.kind || 'File') + ' · ' + APP.slice(-6), hold46() || stripLine(F.strip), V46.C.some(function (c) { return c.b; }) ? [chip(V46.C.filter(function (c) { return c.b; }).length + ' to correct', 'r')] : V46.mine ? [chip('Ready', 'g')] : []); } on('#od', function () { T.open('c25f', { app: APP }); });
    on('#fd', function () { if (typeof window.__daftrFillRP !== 'function') return note('a', 'Update the Daftr app.'); var r = window.__daftrFillRP(); note(r.ok ? 'g' : 'a', r.ok ? r.did.join('. ') + '.' + (r.you.length ? ' Yours to choose: ' + r.you.join(', ') + '.' : '') : r.why); });
    on('#mf', function () { T.open && T.open('pnl27', { tab: 'mine' }); }); on('#hd', function () { tog(false); }); wireDr(); if (SS.get('daftrFr46')) rpStep();
  }
  /* 29.5 the reply goes only into the form of its own appeal. On 19 Dec 2026 two approved replies went to other appeals:
   * the page showed several appeal nos. and the first draft found was offered. Now the appeal is the one named by the
   * box around the reply field; when Daftr cannot tell, it asks; a reply with a fault is never filled. */
  /* 29.10.2 AAS's own appeal page (Home_DO.aspx; his photos of 22 Dec 2026). An appeal opens inside the page (no new page) and
   * its Reply Details table has one row per direction, each with a one-line reply box and a date box. AAS's Submit sends every
   * open row and needs both in each; it sends them as JSON inside a quoted string, so a straight quote, an apostrophe or a
   * backslash breaks it ("Something went wrong"). Daftr fills the same reply, in AAS's characters, in every open row, and
   * today's date where the date is empty. The open appeal is the one named after "Appeal Ref Id". */
  var aasSafe = function (s) { return String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000E-\u001F\u007F]/g, '').replace(/[\u2013\u2014]/g, '-').replace(/\s+/g, ' ').trim()
    .replace(/"([^"]*)"/g, '\u201C$1\u201D').replace(/"/g, '\u201D').replace(/'/g, '\u2019').replace(/\\/g, '/'); };
  var today = function () { var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };
  function aasRows() { var T = document.getElementById('tblReplyDetails'); if (!T) return [];
    var L = [].slice.call(T.querySelectorAll('tr.savedata')); if (!L.length) L = [].slice.call(T.querySelectorAll('tr')).filter(function (tr) { return tr.querySelector('td input[type=date]'); });
    return L.map(function (tr) { var t = [].find.call(tr.querySelectorAll('td input'), function (i) { return (!i.getAttribute('type') || i.type === 'text') && !i.disabled && !i.readOnly; }); return { t: t, d: tr.querySelector('input[type=date]') }; }).filter(function (x) { return !!x.t; }); }
  function aasOpenNo() { var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) { if (!/Appeal\s*Ref\.?\s*Id/i.test(n.nodeValue)) continue;
      for (var el = n.parentNode, i = 0; el && el !== document.body && i < 6; el = el.parentNode, i++) { var m = txt(el).match(/Appeal\s*Ref\.?\s*Id\s*:?\s*(AAS\d*\s*\/\s*\d{3,})/i); if (m) return m[1].replace(/\s+/g, '').toUpperCase(); } }
    return ''; }
  var AASW = { sig: '', mo: null, t: 0, look: null };
  /* 29.12.0 Auto Appeals to and fro (his FREEZE 22 Dec 2026, 12:28 PM: "a to and from button that will paste the reply in the
   * concerned section on auto appeal and BCG or me just has to press the submit button"). "Open this appeal on AAS" in Daftr:
   * after the login Daftr goes to the Designated Officer's page, opens that appeal and fills its reply rows; you press Submit.
   * Then Daftr reads that appeal's own Action History on AAS and marks the reply sent in Daftr at once. Back to Daftr returns. */
  var AGO = { no: '', role: 'DO', busy: 0, auto: '', filled: '', text: '', key: '', sent: '', chk: 0, again: 0, warned: '', tm: 0 };
  var aasN = function (s) { return String(s || '').toUpperCase().replace(/\s+/g, ''); };
  async function aasWant() {
    var N = SS.get('daftrNext'); if (N && /^AAS/i.test(String(N.app || '')) && Date.now() - N.t < 1800000) return { no: aasN(N.app), key: N.key || '', role: N.role === 'FGRA' ? 'FGRA' : 'DO' };
    var r; try { r = await T.srv('aasgo', { app: T.app ? 1 : 0 }); } catch (e) { return null; } if (!r || !r.no) return null;
    SS.set('daftrNext', { app: r.no, key: r.key || '', role: r.role || 'DO', t: Date.now() }); return { no: aasN(r.no), key: r.key || '', role: r.role === 'FGRA' ? 'FGRA' : 'DO' }; }
  function aasTook(no) { SS.del('daftrNext'); T.srv('aasgo', { took: no }).catch(function () {}); }
  function aasBack() { if (T.open) T.open(AGO.key ? 'd3-aasv' : 'd3-aas', AGO.key ? { key: AGO.key } : {}); }
  async function aasGo() { if (AGO.busy || PORTAL !== 'aas' || KIND === 'login') return; AGO.busy = 1;
    try { var W = await aasWant(); if (!W) return; AGO.no = W.no; AGO.role = W.role; if (W.key) AGO.key = W.key;
      if (aasOpenNo() === W.no) { AGO.auto = W.no; AASW.sig = ''; aasTook(W.no); if (AASW.look) await AASW.look(); return; }
      /* the page "Click to Proceed As": the role the appeal is under */
      var roles = [].slice.call(document.querySelectorAll('li[onclick*="SetSession"] a[href*="/Home"]'));
      if (roles.length) { var R2 = W.role === 'FGRA' ? 'First Grievance' : 'Designated Officer', want = roles.filter(function (a) { return /Home_DO/i.test(a.getAttribute('href') || '') === (W.role !== 'FGRA'); });
        want.forEach(function (a) { mark(a, SAFF); });
        if (want.length === 1) { var a0 = want[0]; bar('Opening Appeal ' + W.no, 'Daftr goes to the ' + R2 + ' page, then opens the appeal.', [chip('From Daftr', 'b')]); setTimeout(function () { a0.click(); }, 500); return; }
        bar('Appeal ' + W.no, 'Tap the ' + R2 + ' role. Daftr then opens the appeal and fills its reply.', [chip('From Daftr', 'b')]); return; }
      if (document.getElementById('tblappealslist') || /\/Home(_DO)?\.aspx$/i.test(location.pathname)) await aasPick(W);
    } finally { AGO.busy = 0; } }
  /* the appeals list on the Designated Officer's page: that appeal's row, as a person taps it (AAS opens it in the page) */
  async function aasPick(W) {
    var find = function () { return [].find.call(document.querySelectorAll('#tblappealslist tr[appealnumber]'), function (tr) { return aasN(tr.getAttribute('appealnumber')) === W.no; }); }, tr = null, searched = 0;
    bar('Opening Appeal ' + W.no, 'Daftr is finding it in the list.', [chip('From Daftr', 'b')]);
    for (var i = 0; i < 40 && !(tr = find()); i++) {
      if (i >= 6 && !searched) { var s = document.querySelector('#tblappealslist_filter input, .dataTables_filter input'); if (s) { searched = 1; setVal(s, W.no); } }
      await sleep(500); if (aasOpenNo() === W.no) { AGO.auto = W.no; aasTook(W.no); return; } }
    if (!tr) { AGO.auto = W.no; bar('Appeal ' + W.no + ' is not in this list', 'On AAS choose All in the appeal filter, or open the appeal yourself: Daftr fills it once it opens.', [chip('Not found', 'a')]); return; }
    mark(tr, SAFF); try { tr.scrollIntoView({ block: 'center' }); } catch (e) {}
    AGO.auto = W.no; aasTook(W.no); tr.click();
    bar('Opening Appeal ' + W.no, 'Daftr fills its reply as soon as it opens.', [chip('From Daftr', 'b')]); }
  /* after Submit: AAS's own record of this appeal (its Action History and replies), read as the reading reads it */
  var aasDate = function (s) { var t = String(s || ''), m = t.match(/(\d{4})-(\d{1,2})-(\d{1,2})/), M = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
    if (m) return [+m[1], +m[2], +m[3]]; m = t.match(/(\d{1,2})[\/\-. ]([A-Za-z]{3}|\d{1,2})[A-Za-z]*[\/\-. ](\d{4})/); if (!m) return null; var mo = /\d/.test(m[2]) ? +m[2] : M[m[2].toLowerCase()]; return mo ? [+m[3], mo, +m[1]] : null; };
  var aasToday = function (s) { var d = aasDate(s), n = new Date(); return !!d && d[0] === n.getFullYear() && d[1] === n.getMonth() + 1 && d[2] === n.getDate(); };
  var aasSame = function (a, b) { var f = function (s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }, x = f(a), y = f(b); return !!x && !!y && (x === y || x.indexOf(y.slice(0, 60)) === 0 || y.indexOf(x.slice(0, 60)) === 0); };
  async function aasOwn(no) {
    var j = async function (u) { var r = await fetch(u, { credentials: 'include', headers: { Accept: 'application/json' } }); if (!r.ok) throw new Error('AAS answered ' + r.status); var o; try { o = JSON.parse(await r.text()); } catch (e) { throw new Error('AAS did not send data'); } return Array.isArray(o) ? o : o && Array.isArray(o.Data) ? o.Data : []; };
    var fk = function (o, re, nre) { var ks = Object.keys(o || {}); for (var i = 0; i < ks.length; i++) if (re.test(ks[i]) && !(nre && nre.test(ks[i]))) return o[ks[i]] == null ? '' : String(o[ks[i]]); return ''; };
    var AR = [], RP = []; try { AR = await j(location.origin + '/api/v1/Appeal/GetAppeal_Action_Report?AppealNo=' + encodeURIComponent(no)); } catch (e) {}
    try { RP = await j(location.origin + '/api/v1/Appeal/GetRespondentReplyDetails?AppealRefID=' + encodeURIComponent(no)); } catch (e) {}
    return { acts: AR.map(function (y) { return { d: fk(y, /action_?date/i), a: fk(y, /^action$/i), by: fk(y, /action_?by/i), s: fk(y, /status|hearing/i), o: fk(y, /order|remarks/i) }; }),
      reps: RP.map(function (y) { return { order: fk(y, /order|direction/i, /date|id$/i), od: fk(y, /order.*date|orderdt|createdate/i), due: fk(y, /due/i), reply: fk(y, /^reply$|replyremark|replytext|reply_?details|^remarks$/i, /date|due|id$/i), rd: fk(y, /reply.*date|replydt/i, /due/i), by: fk(y, /designation|name|^authority$/i) }; }) }; }
  var aasAlert = function () { var A = [].filter.call(document.querySelectorAll('.sweet-alert,.swal2-popup,.swal-modal'), function (el) { var r = el.getClientRects(); return r.length && getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility !== 'hidden'; }); return A.length ? txt(A[A.length - 1]) : ''; };
  async function aasSentCheck() { var no = AGO.filled; if (!no || AGO.sent === no) return; AGO.chk = Date.now();
    var al = aasAlert(); if (/something went wrong|try again later/i.test(al) && AGO.warned !== no) { AGO.warned = no; note('a', 'AAS answered: Something went wrong. Daftr\'s reply has no quotes and is ' + AGO.text.length + ' characters. Press Submit once more; if AAS refuses again, tell Daftr.');
      T.srv('pv', { why: 'AAS refused a reply filled by Daftr: ' + AGO.text.length + ' characters, ' + aasRows().length + ' rows' }).catch(function () {}); tog(true); }
    var D; try { D = await aasOwn(no); } catch (e) { return; }
    var hit = D.acts.some(function (a) { return /reply\s*submitted|replied/i.test(a.a) && (aasSame(a.o, AGO.text) || aasToday(a.d)); }) || D.reps.some(function (y) { return y.reply && aasSame(y.reply, AGO.text); });
    if (!hit) { if (AGO.again++ < 4) setTimeout(function () { aasSentCheck().catch(function () {}); }, 2500); return; }
    var r; try { r = await T.srv('aassent', { no: no, actions: D.acts, replies: D.reps }); } catch (e) { note('a', 'AAS shows the reply, but Daftr could not note it: ' + e.message + ' The next reading notes it.'); return; }
    if (!r.replied) { if (AGO.again++ < 4) setTimeout(function () { aasSentCheck().catch(function () {}); }, 2500); return; }
    AGO.sent = no; AGO.filled = ''; if (r.key) AGO.key = r.key;
    bar('Sent on AAS: Appeal No. ' + no, 'AAS shows the reply. Daftr has marked it sent.', [chip('Sent', 'g')]);
    sheet('<div class="sec"><div class="n g">Appeal ' + esc(no) + ': AAS shows the reply' + (r.date ? ' of ' + esc(r.date) : '') + '. Daftr has marked it sent.</div>' +
      (r.next ? '<button class="s" id="nx">Next appeal to reply: ' + esc(r.next.no) + '</button>' : '') + '<button' + (r.next ? '' : ' class="s"') + ' id="bd">Back to Daftr</button><button id="hd">Hide</button></div>');
    on('#nx', function () { SS.set('daftrNext', { app: r.next.no, key: r.next.key, t: Date.now() }); AGO.key = r.next.key; aasGo().catch(function () {}); }); on('#bd', aasBack); on('#hd', function () { tog(false); }); tog(true); }
  async function aasPage() {
    var look = async function () { var no = aasOpenNo(), rows = aasRows(), sig = no + '|' + rows.length + '|' + rows.filter(function (x) { return !String(x.t.value || '').trim(); }).length;
      if (AGO.filled && AGO.sent !== AGO.filled) { clearTimeout(AGO.tm); AGO.tm = setTimeout(function () { AGO.again = 0; aasSentCheck().catch(function () {}); }, 1000); }   // the page changed after Daftr filled: Submitted?
      if (sig === AASW.sig) return; AASW.sig = sig;
      if (!no) return;   // no appeal open yet
      var r; try { r = await T.srv('aas', { nos: [no] }); } catch (e) { return; } if (aasOpenNo() !== no) return;
      var x = (r.replies || []).find(function (y) { return norm(y.appeal) === norm(no); }); if (x && x.key) AGO.key = x.key;
      if (!rows.length) { if (AGO.sent === no) return; bar('Appeal ' + no, x && x.replied ? 'AAS shows the reply' + (x.rdate ? ' of ' + x.rdate : '') + '. No reply box is open.' : 'No reply box open on this appeal: replied, or no direction yet.', x ? [chip(x.replied ? 'Replied' : x.ok ? 'Approved in Daftr' : 'Draft in Daftr', x.replied || x.ok ? 'g' : 'a')] : []); return; }
      if (!x) { bar('Appeal ' + no, 'No reply for this appeal in Daftr yet', [chip('No reply', 'a')]); sheet('<div class="sec"><div class="n a">Daftr has no reply for this appeal yet. The BCG drafts it in Daftr (Auto Appeals) and the Tehsildar approves it.</div><button id="hd">Hide</button></div>'); on('#hd', function () { tog(false); }); return; }
      var auto = !!AGO.auto && aasN(AGO.auto) === aasN(no); if (auto) AGO.auto = '';
      aasOne(x, null, rows, auto); };
    AASW.look = look;
    await look();
    if (!AASW.mo && window.MutationObserver) { AASW.mo = new MutationObserver(function (L) { if (host && L.every(function (m) { return host.contains(m.target); })) return; clearTimeout(AASW.t); AASW.t = setTimeout(function () { look().catch(function () {}); }, 700); });
      AASW.mo.observe(document.body, { childList: true, subtree: true }); }
    aasGo().catch(function () {});
  }
  async function aasForm() {
    fmap(); if (document.getElementById('tblReplyDetails') || /\/Home_DO\.aspx$/i.test(location.pathname)) return aasPage();
    var N = function (s) { return String(s || '').toUpperCase().replace(/\s+/g, ''); };
    /* the words of a box, each table cell apart (textContent runs cells together), never a reply box's own text */
    var words = function (n) { if (!n) return ''; var w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT), out = []; while (w.nextNode()) { var p = w.currentNode.parentNode; if (p && /^(TEXTAREA|SCRIPT|STYLE)$/.test(p.nodeName)) continue; out.push(w.currentNode.nodeValue); } return out.join(' ').replace(/\s+/g, ' ').trim(); };
    var apIn = function (el) { return words(el).match(/\bAAS\d*\s*\/\s*\d{3,}\b/gi) || []; }, uniq = function (A) { return A.filter(function (x, i, Z) { return Z.indexOf(x) === i; }); };
    var nos = uniq(words(document.body).match(/\b[A-Z]{2,}[A-Z0-9]*[\/-][A-Z0-9\/-]*\d{3,}\b/g) || []).slice(0, 30); if (!nos.length) return;
    var r; try { r = await T.srv('aas', { nos: nos }); } catch (e) { return; } var L = (r.replies || []); if (!L.length) return;
    var box = remarkBox(''), mine = '', el = box;
    while (el && el !== document.body) { var A = uniq(apIn(el).map(N)); if (A.length === 1) { mine = A[0]; break; } if (A.length > 1) break; el = el.parentElement; }
    if (!mine) { var P = uniq(apIn(document.body).map(N)); if (P.length === 1) mine = P[0]; }
    if (mine) { var x = L.find(function (y) { return N(y.appeal) === mine; });
      if (!x) { bar('Appeal ' + mine, 'No reply for this appeal in Daftr yet', [chip('No reply', 'a')]); sheet('<div class="sec"><div class="n a">Daftr has no reply for this appeal yet. The BCG drafts it in Daftr (Auto Appeals) and the Tehsildar approves it.</div><button id="hd">Hide</button></div>'); on('#hd', function () { tog(false); }); return; }
      return aasOne(x, box); }
    /* the form does not say which appeal: ask, showing each appeal no. to match with the form */
    bar('Reply to an auto appeal', 'Which appeal is this form for?', [chip(L.length + ' in Daftr', 'a')]);
    sheet('<div class="sec"><h4>Which appeal is this form for?</h4><div class="hi">Match the appeal no. shown on the form. Daftr fills only that appeal\'s reply.</div>' +
      L.map(function (y, i) { return '<button data-ap="' + i + '">' + esc(y.appeal + (y.ref ? ' · ' + y.ref : '')) + '</button>'; }).join('') + '<button id="hd">Hide</button></div>');
    on('[data-ap]', function (b) { aasOne(L[Number(b.getAttribute('data-ap'))], box); }); on('#hd', function () { tog(false); });
  }
  function aasOne(x, box, rows, auto) {
    var bad = x.bad || [], ok = x.ok && !bad.length, text = aasSafe(x.text), mx = Number(x.max) || 900; if (x.key) AGO.key = x.key;
    bar('Reply to appeal ' + x.appeal, ok ? 'Drafted by ' + (x.by || 'the BCG') + ', approved by the Tehsildar' : bad.length ? 'This reply has a fault: not filled' : 'Draft not approved yet', [chip(ok ? 'Approved' : bad.length ? 'Fault' : 'Not approved', ok ? 'g' : 'a')]);
    sheet('<div class="sec"><h4>Reply for Appeal No. ' + esc(x.appeal) + '</h4><div class="hi">Application ' + esc(x.ref || '') + '. Check the form shows the same appeal no.</div><div class="dr on"><div>' + esc(text) + '</div></div>' +
      (text.length > mx ? '<div class="n a">' + text.length + ' characters: longer than ' + mx + '. AAS may refuse it: shorten it in Daftr (Auto Appeals) first.</div>' : '<div class="hi">' + text.length + ' characters.' + (rows && rows.length > 1 ? ' Goes into all ' + rows.length + ' reply rows of this appeal, with today\'s date.' : '') + '</div>') +
      (bad.length ? '<div class="n r">' + esc(bad.join(' ')) + ' Correct it in Daftr (Auto Appeals) and approve it again.</div>' : ok ? '<button class="s" id="fr">Fill from Daftr</button>' : '<div class="n a">The Tehsildar approves the reply in Daftr first: Auto Appeals.</div>') +
      (x.key ? '<button id="bd">Back to Daftr</button>' : '') + '<button id="hd">Hide</button><div class="hi">Daftr types it into the reply box. You press Submit. Daftr then marks it sent.</div></div>');
    var fill = function () {
      if (rows && rows.length) { var L = aasRows(); if (!L.length) L = rows; var had = 0, dt = 0;
        L.forEach(function (r) { var v = String(r.t.value || '').trim(); if (v && v !== text) had++; setVal(r.t, text); mark(r.t, text.length > mx ? AMBER : GREEN); if (r.d && !r.d.value) { setVal(r.d, today()); mark(r.d, GREEN); dt++; } });
        try { L[0].t.scrollIntoView({ block: 'center' }); } catch (e) {}
        AGO.filled = aasN(x.appeal); AGO.text = text; AGO.sent = ''; AGO.again = 0; AGO.chk = Date.now();
        bar('Filled: Appeal No. ' + x.appeal, (L.length > 1 ? 'All ' + L.length + ' reply rows' : 'The reply row') + (dt ? ', with today\'s date' : '') + '. Check, then press Submit.', [chip('Filled', 'g')]);
        if (had) note('b', 'What was typed in ' + (had > 1 ? had + ' rows' : 'a row') + ' before was replaced.'); else tog(false); return; }
      var el = box || remarkBox(''); if (!putIn(el, text)) note('a', 'No reply box found on this page.'); else { AGO.filled = aasN(x.appeal); AGO.text = text; AGO.sent = ''; AGO.again = 0; AGO.chk = Date.now(); bar('Filled: Appeal No. ' + x.appeal, 'Check the appeal no. on the form, then press Submit.', [chip('Filled', 'g')]); tog(false); } };
    on('#fr', fill); on('#bd', aasBack); on('#hd', function () { tog(false); });
    if (auto && ok && rows && rows.length) fill(); else if (auto) tog(true);
  }
  async function rcForm() {
    fmap(); var nos = (txt(document.body).match(/\b(?:[A-Z]{2,5}\/\d{1,6}\/\d{4}|RD\d{8,})\b/g) || []).filter(function (x, i, A) { return A.indexOf(x) === i; }).slice(0, 30); if (!nos.length) return;
    var r; try { r = await T.srv('rc', { nos: nos }); } catch (e) { return; } var L = r.diary || []; if (!L.length) return; var x = L[0];
    bar('Case diary: ' + (x.case_id || x.ack), 'From your order sheet in Daftr' + (x.date ? ' for the hearing of ' + x.date : ''));
    sheet('<div class="sec"><h4>Proceedings from Daftr</h4><div class="dr on"><div>' + esc(x.text) + '</div></div><table>' + (x.next ? '<tr><td>Next date</td><td>' + esc(x.next) + '</td></tr>' : '') + (x.stage ? '<tr><td>Stage</td><td>' + esc(x.stage) + '</td></tr>' : '') + '</table>' +
      '<button class="s" id="fr">Fill from Daftr</button><button id="hd">Hide</button><div class="hi">The Court JA checks and presses Save on RCCMS. Hearing dates on Home update after the next reading.</div></div>');
    on('#fr', function () { var el = remarkBox(''), did = []; if (putIn(el, x.text)) did.push('Proceedings');
      var nd = byLabel(/next\s*(hearing)?\s*date/i, 'input'); if (nd && x.next && !nd.el.value) { var p = String(x.next).split('-'); setVal(nd.el, p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : x.next); mark(nd.el, GREEN); did.push('Next date'); }
      var st = byLabel(/stage/i, ''); if (st && st.el.tagName === 'SELECT' && x.stage) { var o = [].find.call(st.el.options, function (op) { return norm(op.text).indexOf(norm(x.stage)) >= 0; }); if (o) { setVal(st.el, o.value); mark(st.el, GREEN); did.push('Stage'); } }
      note(did.length ? 'g' : 'a', did.length ? 'Filled: ' + did.join(', ') + '. Check it, then press Save.' : 'No diary box found on this page.'); });
    on('#hd', function () { tog(false); });
  }

  /* ---------- 27.1.13 RCCMS for both court JAs: the task taken in Daftr, its page filled; the JA presses Save ---------- */
  var nm = function (k) { return document.querySelector('[name$="$' + k + '"]') || document.querySelector('[id$="_' + k + '"]'); };
  var ymd = function (d) { var p = String(d || '').split('/'); return p.length === 3 ? p[2] + '-' + p[1] + '-' + p[0] : d; };
  function rcPick(sel, want) { if (!sel || !want) return 0; var W = norm(want), o = [].find.call(sel.options, function (x) { return norm(x.text) === W; }) || [].find.call(sel.options, function (x) { return W && norm(x.text).indexOf(W) >= 0; });
    if (!o) return -1; mark(sel, GREEN); if (sel.value === o.value) return 1; setVal(sel, o.value); return 2; }
  function put(el, v, date) { if (!el || !v) return 0; if (el.type === 'date') v = ymd(v); if (el.value === v) { mark(el, GREEN); return 1; } if (el.readOnly && !date) return 0; setVal(el, v); mark(el, GREEN); return 1; }
  function once(k, fn) { var K = 'daftrRcOnce', M = SS.get(K) || {}; if (M[k] && Date.now() - M[k] < 60000) return false; M[k] = Date.now(); SS.set(K, M); fn(); return true; }
  function caseRow(no) { if (!no) return null; var N = norm(no), R = [].find.call(document.querySelectorAll('tr'), function (tr) { return tr.querySelector('td') && norm(txt(tr)).indexOf(N) >= 0 && !tr.querySelector('tr'); });
    if (R) { R.style.outline = '3px solid ' + SAFF; R.style.outlineOffset = '-2px'; try { R.scrollIntoView({ block: 'center' }); } catch (e) {} } return R; }
  function rcFill(t) { var f = t.f || {}, did = [], you = [], k = t.kind, r;
    if (k === 'REGISTER') return rcReg(t); if (k === 'DISPOSE') return rcDispose(t);
    if (k === 'DIARY' || k === 'POSTPONE') { r = rcPick(nm('DDL_HDate'), k === 'DIARY' ? f.date : f.old); if (r === 2) { SS.set('daftrRcGo', { tk: t.tk, t: Date.now() }); return { wait: 1 }; } if (r === -1) you.push('date ' + (k === 'DIARY' ? f.date : f.old) + ' is not in the list'); else if (r) did.push('Date');
      if (caseRow(f.case)) you.push('tap Select on the row of ' + f.case + ' if the form is not open yet');
      if (k === 'DIARY') { var el = remarkBox('') || nm('remarks') || document.querySelector('textarea:not([readonly])'); if (el && t.text && el.value !== t.text) { putIn(el, t.text); did.push('Proceedings'); } else if (!t.text) you.push('write the proceedings, the next hearing date and the stage from the signed order sheet');
        var nd = byLabel(/next\s*(hearing)?\s*date/i, 'input'); nd = nd ? nd.el : nm('NHdate') || nm('Next_HDate') || nm('txt_nexthearingdate'); if (put(nd, f.next, 1)) did.push('Next date');
        var st = byLabel(/stage|purpose/i, ''); if (st && st.el.tagName === 'SELECT' && f.stage && rcPick(st.el, f.stage) > 0) did.push('Stage'); }
      else { if (put(nm('NHdate'), f.next, 1)) did.push('New date'); var rm = nm('remarks'); if (rm && f.why && rm.value !== f.why) { putIn(rm, f.why); did.push('Remarks'); } } }
    else if (k === 'FIRST') { var a = nm('txt_ackno_filter'); if (a && t.ack && a.value !== t.ack) { put(a, t.ack); did.push('Ack No'); var b = nm('btn_filter'); if (b) { once('s' + t.tk, function () { b.click(); }); return { wait: 1 }; } }
      if (put(nm('Next_HDate'), f.next, 1)) did.push('First hearing date'); else if (!f.next) you.push('the date: set it in Daftr Court cases first'); caseRow(f.case); }
    else if (k === 'NOTICE') { var c = nm('txt_CaseNo'); if (c && f.case && norm(c.value) !== norm(f.case)) { put(c, f.case); did.push('Case No'); var sh = nm('cmd_display'); if (sh) { once('n' + t.tk, function () { sh.click(); }); return { wait: 1 }; } }
      r = rcPick(nm('DDL_NoticeStatus'), f.status); if (r > 0) did.push('Status ' + f.status); else if (r === -1) you.push('status ' + f.status); caseRow(f.who); if (nm('FileUpload1')) you.push(f.photo ? 'tap Put the served photo in the upload box' : 'upload the served copy if RCCMS asks'); }
    else if (k === 'SMS' || k === 'PSMS') { r = rcPick(nm('DDL_CDate'), f.next); if (r === 2) { SS.set('daftrRcGo', { tk: t.tk, t: Date.now() }); return { wait: 1 }; } if (r > 0) did.push('Date ' + f.next); else if (r === -1) you.push('date ' + f.next + ' is not in the list'); you.push('choose the parties, check the message, then Send SMS'); }
    return { did: did, you: you }; }
  /* ---------- 28.1.1 RCCMS Part 2: Case Registration from the petition, the served notice photo, the order copy ---------- */
  var dmy8 = function (d) { return /^\d{4}-\d\d-\d\d$/.test(String(d || '')) ? d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4) : String(d || ''); };
  var pb = function (el) { return !!el && /__doPostBack|WebForm_DoPostBack/.test((el.getAttribute('onchange') || '') + (el.getAttribute('onclick') || '')); };
  function rad(k, v) { var el = document.querySelector('input[type=radio][name$="$' + k + '"][value="' + v + '"]'); if (!el || el.disabled) return 0; mark(el, GREEN); if (el.checked) return 1; el.click(); return pb(el) ? 2 : 1; }
  function pickX(sel, want) { if (!sel || !want) return 0; var W = norm(want), o = [].find.call(sel.options, function (x) { return norm(x.text) === W; }); if (!o) return -1; mark(sel, GREEN); if (sel.value === o.value) return 1; setVal(sel, o.value); return 2; }
  function pickOne(sel, want) { if (!sel || sel.disabled) return 0; var real = [].filter.call(sel.options, function (x) { return x.value && !/^-*\s*select|please select/i.test(x.text); });
    var r = want ? rcPick(sel, want) : -1; if (r !== -1) return r; if (real.length === 1) { mark(sel, GREEN); if (sel.value === real[0].value) return 1; setVal(sel, real[0].value); return 2; } return -1; }
  function txIn(el, v) { if (!el || !v || el.disabled) return 0; v = String(v); if (el.maxLength > 0) v = v.slice(0, el.maxLength); if (el.value === v) { mark(el, GREEN); return 1; } if (el.readOnly && !/date|dof/i.test(el.name || '')) return 0; setVal(el, v); mark(el, GREEN); return pb(el) ? 2 : 1; }
  function rcReg(t) { var g = (t.f || {}).reg || {}, did = [], you = [], r, W = { wait: 1 };
    var S = [['ddl_service', g.svc, 'Service', 'p'], ['rbl_islegacy', 'N', 'Not a legacy case', 'r'], ['rbl_casetype', g.lrc ? 'R' : 'N', g.lrc ? 'LRC' : 'Non-LRC', 'r'], ['DDL_Provision', g.act, 'Act', 'p'], ['DDL_Rules', g.sec, 'Section', 'x'],
      ['txt_dof', dmy8(g.filed), 'Date of filing', 't'], ['Impugned_No', g.io_no, 'Impugned order No.', 't'], ['IO_Date', dmy8(g.io_date), 'Its date', 't'], ['IO_Authority', g.io_auth, 'Lower authority', 't'],
      ['RBL_Stay', g.stay ? 'Y' : 'N', 'Stay', 'r'], ['RBL_Caveat', g.caveat ? 'Y' : 'N', 'Caveat', 'r'], ['RBL_Condonation', g.condone ? 'Y' : 'N', 'Condonation', 'r']];
    if (g.lrc) S = S.concat([['ddl_dist', g.dist || 'Doda', 'District', 'o'], ['ddl_sd', '', 'Sub-division', 'o'], ['ddl_taluk', g.teh, 'Tehsil', 'o'], ['ddl_hobli', g.halqa, 'Patwar halqa', 'o'], ['ddl_patwar', g.halqa, 'Patwar', 'o'], ['ddl_village', g.village, 'Village', 'o'],
      ['lbl_khasra_No', g.khasra, 'Khasra', 't'], ['lbl_khewat_No', g.khewat, 'Khewat', 't'], ['Kanal', g.kanal, 'Kanal', 't'], ['Marla', g.marla, 'Marla', 't']]);
    for (var i = 0; i < S.length; i++) { var k = S[i][0], v = S[i][1], l = S[i][2], how = S[i][3], el = how === 'r' ? document.querySelector('input[type=radio][name$="$' + k + '"]') : nm(k);
      if (!el || !vis(el) && how !== 'r') continue; if (!v && how !== 'o') { if (k === 'txt_dof' || k === 'ddl_service' || k === 'DDL_Provision') you.push(l.toLowerCase()); continue; }
      r = how === 'r' ? rad(k, v) : how === 'p' ? rcPick(el, v) : how === 'x' ? pickX(el, v) : how === 'o' ? pickOne(el, v) : txIn(el, v);
      if (r === 2) { if (how === 't' && !pb(el)) { did.push(l); continue; } return W; } if (r > 0) did.push(l); else if (r === -1) you.push(l.toLowerCase() + (v ? ' (' + v + ' is not in the list)' : '')); }
    if (nm('Petitioner_Name') && vis(nm('Petitioner_Name'))) you.push('tap a petitioner below to fill, then Add'); else if (nm('Respondent_Name') && vis(nm('Respondent_Name'))) you.push('tap a respondent below to fill, then Add');
    if (nm('FileUpload2') && vis(nm('FileUpload2'))) you.push('upload the petition here'); if (nm('CheckBox1') && vis(nm('CheckBox1'))) you.push('read, tick the declaration and press Final Submit yourself');
    return { did: did, you: you }; }
  function rcParty(t, w, i) { var g = (t.f || {}).reg || {}, p = (g[w] || [])[i]; if (!p) return []; var P = w === 'pet' ? 'Petitioner_' : 'Respondent_', A = w === 'pet' ? 'PAdvocate_Name' : 'RAdvocate_Name', did = [];
    if (txIn(nm(P + 'Name'), p.name + (p.par ? ' S/o ' + p.par : ''))) did.push('Name'); if (txIn(nm(P + 'Address'), p.addr)) did.push('Address'); if (p.adv && txIn(nm(A), p.adv)) did.push('Advocate');
    var D = SS.get('daftrRcParty') || {}; D[t.tk + w + i] = 1; SS.set('daftrRcParty', D); try { nm(P + 'Name').scrollIntoView({ block: 'center' }); } catch (e) {} return did; }
  function rcDispose(t) { var f = t.f || {}, did = [], you = [];
    var c = byLabel(/case\s*(no|number|id)/i, 'input'); if (c && f.case && !c.el.value) { txIn(c.el, f.case); did.push('Case No'); }
    var d = byLabel(/pronounc|dispos|decision|date of order|order date|judg/i, 'input'); if (d && f.date && txIn(d.el, f.date)) did.push('Date ' + f.date);
    var rm = byLabel(/remark|description|order/i, 'area'); if (rm && t.text) { var v = t.text.slice(0, rm.el.maxLength > 0 ? rm.el.maxLength : 2000); if (rm.el.value !== v) { putIn(rm.el, v); did.push('Remarks'); } }
    caseRow(f.case); if (document.querySelector('input[type=file]')) you.push('tap Put the order in the upload box, or upload the signed scan'); you.push('choose the nature of disposal yourself'); return { did: did, you: you }; }
  /* a PDF made on the phone: photo pages, or the order text */
  function pdfOf(P) { var parts = [], offs = [], len = 0, add = function (x) { var b = typeof x === 'string' ? new TextEncoder().encode(x) : x; parts.push(b); len += b.length; },
      obj = function (n, body) { offs[n] = len; add(n + ' 0 obj\n'); [].concat(body).forEach(add); add('\nendobj\n'); }, kids = P.map(function (_, i) { return (4 + i * 3) + ' 0 R'; }).join(' ');
    add('%PDF-1.4\n'); obj(1, '<< /Type /Catalog /Pages 2 0 R >>'); obj(2, '<< /Type /Pages /Kids [' + kids + '] /Count ' + P.length + ' >>'); obj(3, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
    P.forEach(function (p, i) { var n = 4 + i * 3, cs;
      if (p.bytes) { var k = Math.min(555 / p.w, 802 / p.h), w = Math.round(p.w * k), h = Math.round(p.h * k); cs = 'q ' + w + ' 0 0 ' + h + ' ' + Math.round((595 - w) / 2) + ' ' + Math.round((842 - h) / 2) + ' cm /Im0 Do Q';
        obj(n, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 ' + (n + 1) + ' 0 R >> >> /Contents ' + (n + 2) + ' 0 R >>');
        obj(n + 1, ['<< /Type /XObject /Subtype /Image /Width ' + p.w + ' /Height ' + p.h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + p.bytes.length + ' >>\nstream\n', p.bytes, '\nendstream']); }
      else { cs = 'BT /F1 11 Tf 14 TL 56 790 Td ' + p.lines.map(function (l) { return '(' + l.replace(/[^\x20-\x7e]/g, '?').replace(/([\\()])/g, '\\$1') + ") '"; }).join(' ') + ' ET';
        obj(n, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ' + (n + 2) + ' 0 R >>'); obj(n + 1, '<< >>'); }
      obj(n + 2, '<< /Length ' + cs.length + ' >>\nstream\n' + cs + '\nendstream'); });
    var N = 4 + P.length * 3, xr = len, x = 'xref\n0 ' + N + '\n0000000000 65535 f \n'; for (var i = 1; i < N; i++) x += String(offs[i]).padStart(10, '0') + ' 00000 n \n';
    add(x + 'trailer\n<< /Size ' + N + ' /Root 1 0 R >>\nstartxref\n' + xr + '\n%%EOF'); var out = new Uint8Array(len), o = 0; parts.forEach(function (b) { out.set(b, o); o += b.length; }); return out; }
  function wrap(t, n) { var L = []; String(t || '').replace(/[–—]/g, '-').split('\n').forEach(function (p) { var w = p.split(/\s+/), l = ''; w.forEach(function (x) { if ((l + ' ' + x).trim().length > n) { L.push(l); l = x; } else l = (l + ' ' + x).trim(); }); L.push(l); }); return L; }
  function jpgPage(src) { return new Promise(function (res, rej) { var im = new Image(); im.onload = function () { var k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    var s = atob(c.toDataURL('image/jpeg', 0.75).split(',')[1]), b = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); res({ bytes: b, w: c.width, h: c.height }); }; im.onerror = function () { rej(new Error('The photo could not be read.')); }; im.src = src; }); }
  function putFile(inp, u8, name) { var dt = new DataTransfer(); dt.items.add(new File([u8], name, { type: 'application/pdf' })); inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true })); mark(inp, GREEN); try { inp.scrollIntoView({ block: 'center' }); } catch (e) {} }
  async function rcPaper(t) { var inp = nm('FileUpload1') || [].find.call(document.querySelectorAll('input[type=file]'), vis) || document.querySelector('input[type=file]'); if (!inp) throw new Error('No upload box on this page.');
    var r = await T.srv('rcfile', { tk: t.tk }), P;
    if (r.img) P = [await jpgPage(r.img)];
    else { var L = ['IN THE COURT OF TEHSILDAR ' + String(r.teh || '').toUpperCase() + ' (ASSISTANT COLLECTOR 1ST CLASS)', 'Case: ' + (r.case || ''), 'Order dated: ' + (r.date || ''), ''].concat(wrap(r.text, 92)).concat(['', 'Sd/- Tehsildar ' + (r.teh || '') + ' (signed in Daftr)']); P = []; for (var i = 0; i < L.length; i += 54) P.push({ lines: L.slice(i, i + 54) }); }
    putFile(inp, pdfOf(P), r.name || 'paper.pdf'); return r.img ? 'served notice photo' : 'order copy'; }
  async function rcTake(t, force) { try { var r = await T.srv('rctake', { tk: t.tk, force: force ? 1 : 0 }); return r; } catch (e) { return { ok: 0, why: e.message }; } }
  var saved = 0;
  var G0 = function () { var g = SS.get('daftrRcGo'); return g && Date.now() - g.t < 600000; };
  async function rcBoot() {
    var path = location.pathname, r; try { r = await T.srv('rcme', { path: path }); } catch (e) { if (KIND === 'form') return rcForm(); return; }
    var L = r.list || [], mine = r.task, here = function (x) { return x && (x.page || '').toLowerCase() === path.toLowerCase(); }, body = norm(txt(document.body)).slice(0, 400000);
    if (/saved successfully|updated successfully|successfully (saved|updated|submitted|sent)|record (has been )?(saved|updated)|sms sent/i.test(txt(document.body)) && G0()) { SS.set('daftrRcGo', null); saved = 1; }
    var t = here(mine) ? mine : L.find(function (x) { return x.f && x.f.case && body.indexOf(norm(x.f.case)) >= 0; }) || null, G = SS.get('daftrRcGo');
    if (!t && G && Date.now() - G.t < 600000) t = L.find(function (x) { return x.tk === G.tk; }) || null;
    if (!t && mine && !mine.page && KIND !== 'login') t = mine;   // 28.1.1 Dispose: its RCCMS pages are not mapped yet
    if (!t && mine && mine.page) { bar('Your RCCMS task: ' + mine.title, 'Daftr opens its page; you were on another page', [chip(mine.late ? mine.late + ' days late' : 'due ' + mine.due, mine.late ? 'r' : 'a')]);
      sheet('<div class="sec"><button class="s" id="gp">Open the page for this task</button>' + (L.length ? '<div class="hi">' + L.length + ' other task' + (L.length > 1 ? 's' : '') + ' belong to this page.</div>' : '') + '<button id="hd">Hide</button></div>');
      on('#gp', function () { location.href = mine.page; }); on('#hd', function () { tog(false); }); if (!L.length) return; }
    if (!t && L.length === 1) t = L[0];
    if (!t && !L.length) { if (KIND === 'form') return rcForm(); return; }
    var draw = function (t) {
      var who = t.on && t.on_id !== (r.me || '') && !(mine && mine.tk === t.tk) ? t.on : '';
      bar('RCCMS: ' + t.title, saved ? 'Saved on RCCMS. The next read ticks it' + (t.self ? ', or tap Done.' : '.') : who ? who + ' is on it' : 'Daftr fills this page. You check and press Save.', [chip(t.late ? t.late + (t.late === 1 ? ' day late' : ' days late') : 'due ' + t.due, t.late ? 'r' : 'a')]);
      var f = t.f || {}, rows = [['Case', f.case], ['Date', f.date], ['Old date', f.old], ['New / next date', f.next], ['Stage', f.stage], ['Reason', f.why], ['Notice status', f.status], ['Party', f.who], ['Cases', (f.cases || []).join(', ')]].filter(function (x) { return x[1]; }), g = f.reg;
      if (g) rows = rows.concat([['Service', g.svc], ['Act', g.act], ['Section', g.sec], ['Filed', dmy8(g.filed)], ['Village', g.village], ['Khasra', g.khasra]].filter(function (x) { return x[1]; }));
      var PD = SS.get('daftrRcParty') || {}, pbtn = g ? ['pet', 'res'].map(function (w) { return (g[w] || []).map(function (p, i) { return '<button data-pt="' + w + ':' + i + '"' + (PD[t.tk + w + i] ? ' class="dn"' : '') + '>' + (PD[t.tk + w + i] ? '\u2713 ' : '') + 'Fill ' + (w === 'pet' ? 'petitioner ' : 'respondent ') + (i + 1) + ': ' + esc(p.name) + '</button>'; }).join(''); }).join('') : '';
      sheet('<div class="sec"><table>' + rows.map(function (x) { return '<tr><td>' + esc(x[0]) + '</td><td><b>' + esc(x[1]) + '</b></td></tr>'; }).join('') + '</table>' + (t.text ? '<div class="dr on"><div>' + esc(t.text) + '</div></div>' : '') +
        (who ? '<div class="n a">' + esc(who) + ' took this task. Take it only if they asked you.</div><button id="tk">Take it over</button>' : '<button class="s" id="fl">Fill this page</button>') +
        (!who && pbtn ? '<h4>Parties: fill one, press Add on RCCMS, then the next</h4>' + pbtn : '') + (!who && (f.photo || f.order) && document.querySelector('input[type=file]') ? '<button id="pf">Put the ' + (f.photo ? 'served photo' : 'order copy') + ' in the upload box (as PDF)</button>' : '') +
        (t.self ? '<button id="dn">Done on RCCMS</button>' : '<div class="hi">The next RCCMS read ticks it.</div>') +
        (L.length > 1 ? '<h4>Other tasks on this page</h4>' + L.filter(function (x) { return x.tk !== t.tk; }).map(function (x) { return '<button data-tk="' + esc(x.tk) + '">' + esc(x.title) + (x.on ? ' · ' + esc(x.on) : '') + '</button>'; }).join('') : '') +
        '<button id="hd">Hide</button><ol class="hi">' + (t.steps || []).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol></div>');
      var go = async function () { if (!(mine && mine.tk === t.tk)) { var c = await rcTake(t, 0); if (c && c.ok === 0 && c.on) { t.on = c.on; return draw(t); } mine = t; }
        var x = rcFill(t); if (x.wait) { SS.set('daftrRcGo', { tk: t.tk, t: Date.now() }); if ((go.n = (go.n || 0) + 1) < 25) setTimeout(function () { if (G0()) go(); }, 3500); return note('g', 'Wait: RCCMS is loading the page. Daftr goes on by itself.'); } go.n = 0;
        note(x.did.length ? 'g' : 'a', (x.did.length ? 'Filled: ' + x.did.join(', ') + '. ' : 'Nothing to fill yet. ') + (x.you.length ? 'Yours: ' + x.you.join('; ') + '. ' : '') + 'Check, then press Save.'); };
      on('#fl', go);
      on('[data-pt]', function (b) { var q = b.getAttribute('data-pt').split(':'), d = rcParty(t, q[0], Number(q[1])); note(d.length ? 'g' : 'a', d.length ? 'Filled: ' + d.join(', ') + '. Check, then press Add on RCCMS.' : 'Open the ' + (q[0] === 'pet' ? 'Petitioner' : 'Respondent') + ' tab on RCCMS first.'); if (d.length && !b.className) { b.className = 'dn'; b.textContent = '\u2713 ' + b.textContent; } });
      on('#pf', async function () { try { var w = await rcPaper(t); note('g', 'The ' + w + ' is in the upload box as a PDF. Check it, then press Upload or Save on RCCMS.'); } catch (e) { note('a', e.message); } }); on('#tk', async function () { await rcTake(t, 1); mine = t; t.on = ''; draw(t); go(); });
      on('#dn', async function () { try { await T.srv('rcdone', { tk: t.tk }); note('g', 'Ticked as done. Thank you.'); SS.set('daftrRcGo', null); } catch (e) { note('a', e.message); } });
      on('[data-tk]', function (b) { var y = L.find(function (x) { return x.tk === b.getAttribute('data-tk'); }); if (y) draw(y); }); on('#hd', function () { tog(false); });
      if (G && G.tk === t.tk && Date.now() - G.t < 600000) go(); else if (here(mine) && mine.tk === t.tk) { tog(true); }
    };
    draw(t);
  }

  /* ---------- papers downloaded on the portal go with the file in Daftr ---------- */
  document.addEventListener('click', function (e) { var a = e.target && e.target.closest && e.target.closest('a[href^="blob:"],a[href^="data:"]'); if (!a || !APP) return; var app = APP;
    fetch(a.href).then(function (r) { return r.blob(); }).then(function (b) { if (!b.size || b.size > 2000000) return; return new Promise(function (res) { var fr = new FileReader(); fr.onload = function () { res(String(fr.result).replace(/^data:[^,]*,/, '')); }; fr.readAsDataURL(b); })
      .then(function (x) { return T.srv('dl', { app_no: app, name: a.download || 'portal-paper', type: b.type, b64: x }); }).then(function () { note('g', 'The paper is kept with ' + app + ' in Daftr.'); }); }).catch(function () {}); }, true);

  /* ---------- start ---------- */
  async function boot() {
    KIND = kind();
    if (KIND === 'login') { SS.set('daftrRelog', 1); return; }
    if (window.__daftrRpGo) return;   // portal.js is leaving this page for the Dashboard
    if (PORTAL === 'js') { if (await afterSubmit()) return; if (afterSign()) return; if (KIND === 'form') { await jsForm(); return askNext(); } if (KIND === 'bform') { await bulkForm(); return askNext(); } if (KIND === 'bulk') { await bulk(); return askNext(); } if (await sentPick()) return; if (await inboxPick()) return; if (await nextGo()) return; if (await pileGo()) return; if (relogin()) return;
      if (KIND === 'ilist' && await listPage()) return;
      if (KIND === 'view') { APP = appOnPage(); if (!APP) return; try { F = await T.srv('file', { portal: 'js', app_no: APP }); drawBar(); sheet('<div class="sec">' + (T.open ? '<button class="s" id="od">Open in Daftr</button>' : '') + '<button id="hd">Hide</button></div>'); on('#od', function () { T.open('c25f', { app: APP }); }); on('#hd', function () { tog(false); }); } catch (e) {} } return; }
    if (PORTAL === 'rp') { var N1 = SS.get('daftrNext'); if (N1 && KIND !== 'fard' && KIND !== 'form') { if (await nextGo()) return; } else if (N1 && norm(appOnPage()) === norm(N1.app)) SS.del('daftrNext'); }
    if (relogin()) return;
    if (PORTAL === 'rp' && (KIND === 'fard' || KIND === 'form' || appOnPage())) { await rpForm(KIND === 'fard'); if (KIND !== 'other') askNext(); return; }
    if (PORTAL === 'aas') { if (KIND === 'form') return aasForm(); return aasGo(); }   // 29.12.0 any AAS page: the appeal Daftr asked to open
    if (PORTAL === 'rc') return rcBoot();
  }
  var go = function () { setTimeout(function () { boot().catch(function (e) { try { console.warn('Daftr panel: ' + (e && e.message)); } catch (x) {} }); }, 400); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  window.__daftrPanelToggle = function () { box(); if (host && !T.bar) host.style.display = ''; tog(); };
  window.__daftrPanelNext = function (app) { if (PORTAL === 'aas') { if (app) SS.set('daftrNext', { app: String(app), t: Date.now() }); aasGo().catch(function () {}); return true; }   // 29.12.0 the appeal opened from Daftr
    if (app) SS.set('daftrNext', { app: String(app), t: Date.now() }); if (PORTAL === 'js' && KIND === 'form' && app && app !== APP && APP) { other30(String(app)); return true; }
    if (PORTAL === 'js' && KIND === 'form' && app && app === APP && F) { SS.del('daftrNext'); T.srv('file', { portal: 'js', app_no: APP }).then(function (q) { if (q && q.z30) { F.z30 = q.z30; return ready30(); } }).catch(function () {}); return true; }   // the remark was changed in Daftr
    if (app && KIND === 'login') { bar('Log in first', app === 'PILE' ? 'Then Daftr opens the certificates to issue.' : 'Then Daftr opens ' + app + '.'); return true; }   // 30.1 never silent
    if (PORTAL === 'rp') { if (app && (KIND === 'form' || KIND === 'fard') && norm(APP) === norm(app)) { SS.del('daftrNext'); return true; } if (app && APP && (KIND === 'form' || KIND === 'fard')) { other30(String(app)); return true; } if (KIND) nextGo().catch(function () {}); return true; }
    if (app && (KIND === 'bform' || KIND === 'bulk')) { other30(String(app)); return true; }
    if (['form', 'bform', 'bulk', 'login', 'fard'].indexOf(KIND) >= 0) return false; if (PORTAL !== 'js') return markNext(); if (KIND) nextGo().catch(function () {}); return true; };   // My files opened this portal for one file
  window.__daftrPanelWake = function () { if (PORTAL === 'aas') aasGo().catch(function () {}); };   // 29.12.0 the app's portal shown again: another appeal asked from Daftr
  window.__daftrPanelState = function () { return { portal: PORTAL, kind: KIND, app: APP, file: F, local: LOCAL, open: open }; };
}

/* 27.1.0 Map this portal (his FREEZE 19 Dec 2026, 2:40 PM IST). Runs on the portal page in the Daftr app (with the panel)
 * and in the Daftr extension (the four portals, and any site he allowed from the Daftr icon). While mapping is on for the
 * Tehsildar or his site delegate (30 minutes), every page's LAYOUT goes to Daftr: page name, headings, menu links, box
 * labels and names, dropdown choices, buttons, table headings and how he got there. Never a typed value: inputs are read
 * for their names only; long numbers in any text are blanked here and again on Daftr's server.
 * daftrMap(T): T.srv(op, body) asks Daftr with the panel's own key (ops pmapq, pmapOn, pmapOff, pmap). */
function daftrMap(T) {
  if (window !== window.top || window.__daftrMap || !T || typeof T.srv !== 'function' || !/^https:$/.test(location.protocol)) return;
  window.__daftrMap = 1;
  var Q = 'daftrMapQ', LS = { get: function () { try { return JSON.parse(localStorage.getItem(Q) || 'null'); } catch (e) { return null; } }, set: function (v) { try { localStorage.setItem(Q, JSON.stringify(v)); } catch (e) {} } };
  var SS = { get: function (k) { try { return JSON.parse(sessionStorage.getItem(k) || 'null'); } catch (e) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  var scrub = function (s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().replace(/\d(?:[\s-]?\d){9,}/g, '#').slice(0, 160); };
  var txt = function (n) { return n ? scrub(n.innerText != null && n.offsetParent !== undefined ? n.innerText : n.textContent) : ''; };
  var vis = function (el) { if (!el || el.type === 'hidden') return false; var r = el.getClientRects(); if (!r.length) return false; var s = getComputedStyle(el); return s.visibility !== 'hidden' && s.display !== 'none'; };
  var keys = function (u) { try { var x = new URL(u, location.href); var K = []; x.searchParams.forEach(function (v, k) { if (K.indexOf(k) < 0) K.push(k); }); return { host: x.host === location.host ? '' : x.host, path: x.pathname, q: K }; } catch (e) { return { path: '' }; } };
  var hash = function (s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };

  /* the label of a box: <label for>, aria-label, the cell before it (ASP.NET tables), or the text just before it */
  function labelOf(el, D) {
    if (el.id) { var l = D.querySelector('label[for="' + (window.CSS && CSS.escape ? CSS.escape(el.id) : el.id) + '"]'); if (l && txt(l)) return txt(l); }
    var w = el.closest && el.closest('label'); if (w) { var t = scrub(w.textContent); if (t) return t; }
    if (el.getAttribute('aria-label')) return scrub(el.getAttribute('aria-label'));
    var td = el.closest && el.closest('td,th'); if (td) { var p = td.previousElementSibling; while (p && !scrub(p.textContent)) p = p.previousElementSibling; if (p) return scrub(p.textContent).slice(0, 100); }
    var s = el.previousElementSibling; for (var i = 0; s && i < 3; i++, s = s.previousElementSibling) { var x = scrub(s.textContent); if (x && x.length < 100) return x; }
    var pr = el.parentElement; if (pr) { var c = [].filter.call(pr.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); }); if (c.length) return scrub(c[0].textContent); }
    return scrub(el.placeholder || el.title || '');
  }
  /* one document's layout (the page, or a frame of the same site) */
  function snap(D) {
    var M = { headings: [], links: [], fields: [], buttons: [], tables: [], frames: [] }, seen = {};
    [].forEach.call(D.querySelectorAll('h1,h2,h3,h4,legend,.card-title,.panel-heading,.page-header,caption'), function (h) { var t = txt(h); if (t && M.headings.length < 30 && M.headings.indexOf(t) < 0) M.headings.push(t); });
    /* 29.9.0 mapping while staff work (his pick, 21 Dec 2026): in a list's rows, a link text repeated in the rows (View, Take Action)
     * is kept; a row's own text (an application number, a name) is kept only as its shape (digits #, letters a), once */
    var rowOf = function (a) { var tr = a.closest && a.closest('tr'), tb = tr && tr.closest('table'); return tr && tb && tb.rows.length > 2 && tr.rowIndex > 0 && !tr.querySelector('th') ? tb : null; }, RC = [];
    [].forEach.call(D.querySelectorAll('table'), function (tb) { if (tb.rows.length < 3) return; var c = {}; [].forEach.call(tb.querySelectorAll('a[href],[onclick]'), function (a) { var t = scrub(a.textContent || ''); c[t] = (c[t] || 0) + 1; }); RC.push([tb, c]); });
    var rcount = function (tb, t) { for (var i = 0; i < RC.length; i++) if (RC[i][0] === tb) return RC[i][1][t] || 0; return 0; };
    [].forEach.call(D.querySelectorAll('a[href],[onclick]'), function (a) {
      if (M.links.length >= 300 || a.tagName === 'INPUT' || a.tagName === 'BUTTON') return; var t = scrub(a.textContent || a.title || a.getAttribute('aria-label') || ''); if (!t || t.length > 90) return;
      var rt = rowOf(a); if (rt && rcount(rt, t) < 2) t = '[row] ' + t.replace(/\d/g, '#').replace(/[^\s#\/\-.:()\[\]]/g, 'a');
      var h = a.getAttribute('href') || '', o = { t: t };
      var pb = (h + ' ' + (a.getAttribute('onclick') || '')).match(/__doPostBack\(\s*['"]([^'"]+)['"]|PostBackOptions\(\s*["']([^"']+)["']/);
      if (pb) o.pb = pb[1] || pb[2]; else if (/^javascript:/i.test(h) || (!h && a.getAttribute('onclick'))) o.js = scrub((h.replace(/^javascript:/i, '') || a.getAttribute('onclick') || '').replace(/'[^']{20,}'/g, "'…'")).slice(0, 120);
      else if (h && h.charAt(0) !== '#') { var k = keys(h); o.to = (k.host ? k.host : '') + k.path; if (k.q && k.q.length) o.q = k.q; }
      else if (h) o.to = h.slice(0, 40);
      var sig = t + '|' + (o.to || o.pb || o.js || ''); if (seen[sig]) return; seen[sig] = 1;
      if (!vis(a)) o.hid = 1; M.links.push(o);
    });
    [].forEach.call(D.querySelectorAll('input,select,textarea'), function (el) {
      var ty = el.tagName === 'INPUT' ? (el.type || 'text').toLowerCase() : el.tagName.toLowerCase();       if (/^(submit|button|image|reset)$/.test(ty)) { if (M.buttons.length < 80) M.buttons.push({ t: scrub(el.value || el.title || el.alt || ''), n: el.name || el.id || '', hid: vis(el) ? 0 : 1 }); return; }
      if (ty === 'hidden') { if (/^__|OWASP|csrf|token/i.test(el.name || '')) return; if (M.fields.length < 200) M.fields.push({ k: 'hidden', n: el.name || el.id || '' }); return; }
      if (M.fields.length >= 200) return;
      var f = { k: ty, n: el.name || '', id: el.id && el.id !== el.name ? el.id : undefined, l: labelOf(el, D) };
      if (el.required || el.getAttribute('aria-required') === 'true' || /\*/.test(f.l)) f.req = 1;
      if (el.maxLength > 0 && el.maxLength < 5000) f.max = el.maxLength; if (el.placeholder) f.ph = scrub(el.placeholder);
      if (el.readOnly) f.ro = 1; if (el.disabled) f.off = 1; if (!vis(el)) f.hid = 1;
      if (/^(radio|checkbox)$/.test(ty)) f.v = scrub(el.value).slice(0, 40);
      if (el.tagName === 'SELECT') { var O = [].slice.call(el.options, 0, 80).map(function (o) { return scrub(o.text).slice(0, 80); }); f.o = O; if (el.options.length > 80) f.more = el.options.length - 80;
        if (/__doPostBack|submit\(/.test(el.getAttribute('onchange') || '')) f.post = 1; }
      if (el.getAttribute('onchange') && !f.post) f.chg = 1;
      if (ty === 'file') f.acc = scrub(el.accept || '');
      M.fields.push(f);
    });
    [].forEach.call(D.querySelectorAll('button,[role=button],a.btn'), function (b) { if (M.buttons.length >= 80) return; var t = scrub(b.textContent || b.value || b.title || ''); if (!t || t.length > 60) return; var k = t + '|' + (b.name || b.id || ''); if (seen['b' + k]) return; seen['b' + k] = 1; M.buttons.push({ t: t, n: b.name || b.id || '', hid: vis(b) ? 0 : 1 }); });
    [].forEach.call(D.querySelectorAll('table'), function (tb) { if (M.tables.length >= 30) return; var hr = tb.tHead && tb.tHead.rows[0] || tb.querySelector('tr'); if (!hr) return;
      var H = [].map.call(hr.cells, function (c) { return scrub(c.textContent).slice(0, 60); }).filter(Boolean); if (H.length < 2 || H.join('').length > 900) return;
      if (tb.querySelector('table')) return;   // a layout table holding others
      M.tables.push({ id: tb.id || '', h: H, rows: Math.max(0, tb.rows.length - 1), pager: /\b(next|prev|first|last|\d+\s+\d+\s+\d+)\b/i.test(txt(tb.rows[tb.rows.length - 1])) ? 1 : 0 }); });
    [].forEach.call(D.querySelectorAll('iframe,frame'), function (f) { var k = keys(f.getAttribute('src') || ''); M.frames.push({ n: f.name || f.id || '', to: (k.host || '') + (k.path || '') }); });
    var fm = D.querySelectorAll('form'); M.forms = [].map.call(fm, function (f) { var k = keys(f.getAttribute('action') || ''); return { n: f.name || f.id || '', to: (k.host || '') + k.path, m: (f.method || 'get').toLowerCase(), enc: f.enctype || '' }; }).slice(0, 10);
    return M;
  }
  /* ---------- the strip while mapping is on (it follows the screen on wide pages, like the panel) ---------- */
  var host = null, R = null, VV = window.visualViewport, sent = 0, until = 0, timer = 0, stopped = false, DAY = 0;
  function strip() {
    if (host && host.isConnected) return R; host = document.createElement('div'); host.id = 'daftr-map';
    host.setAttribute('style', 'position:fixed;z-index:2147483647;left:auto;right:0;top:55%;margin:0;padding:0;border:0;transform-origin:0 0;pointer-events:none');
    R = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    /* 27.1.8 a small pill on the right edge (his photo 20 Dec: the wide strip at the top covered the portal's own menu); a tap folds it to a dot */
    R.innerHTML = '<style>:host{all:initial}*{box-sizing:border-box;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}' +
      '.m{pointer-events:auto;max-width:264px;margin:0 4px 0 0;padding:4px 4px 4px 9px;background:rgba(2,65,74,.95);color:#fff;border-radius:18px;box-shadow:0 3px 12px rgba(2,65,74,.35);font-size:12.5px;line-height:1.25;cursor:pointer;user-select:none}' +
      '.r{display:flex;align-items:center;gap:6px;white-space:nowrap}.r #s{flex:1}' +
      '.d{width:9px;height:9px;border-radius:50%;background:#ffc93c;flex:none;animation:p 1.6s infinite}@keyframes p{50%{opacity:.35}}' +
      '.g{padding:5px 5px 6px 0;font-size:14px;line-height:1.35;font-weight:600}.g small{display:block;font-size:12px;font-weight:400;opacity:.85}.g .bs{display:flex;gap:6px;margin-top:7px}.g:empty{display:none}' +
      '.m.f{padding:6px 8px}.m.f #s,.m.f button,.m.f .g{display:none}' +
      'button{font:inherit;font-size:12.5px;font-weight:700;border:0;border-radius:14px;background:#ffc93c;color:#02414a;padding:5px 10px;min-height:30px;cursor:pointer;flex:none}button.o{background:transparent;color:#fff;box-shadow:inset 0 0 0 1px rgba(255,255,255,.55)}</style>' +
      '<div class="m" id="m" role="status" title="Daftr is mapping this site. Tap to fold."><div class="r"><i class="d"></i><b id="n">0</b><span id="s"></span><button id="x" type="button">Stop</button></div><div class="g" id="g"></div></div>';
    R.getElementById('x').addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); stop(true); });
    R.getElementById('g').addEventListener('click', function (e) { var b = e.target && e.target.closest && e.target.closest('button'); if (!b) return; e.preventDefault(); e.stopPropagation(); mark(b.id === 'yes'); });
    R.getElementById('m').addEventListener('click', function (e) { if (e.target && e.target.closest && e.target.closest('button')) return; var m = R.getElementById('m'); m.classList.toggle('f'); SS.set('daftrMapFold', m.classList.contains('f') ? 1 : 0); place(); });
    if (SS.get('daftrMapFold')) R.getElementById('m').classList.add('f');
    (document.body || document.documentElement).appendChild(host); place(); return R;
  }
  function place() { if (!host) return; if (!VV || VV.width * (VV.scale || 1) >= 900) {   // a computer: right edge, a little below the middle
      host.style.left = 'auto'; host.style.right = '0'; host.style.top = '55%'; host.style.transform = ''; return; }
    var sc = VV.scale || 1, w = (host.offsetWidth || 160) / sc; host.style.right = 'auto'; host.style.transform = sc !== 1 ? 'scale(' + (1 / sc) + ')' : '';
    host.style.left = Math.round(VV.offsetLeft + VV.width - w) + 'px'; host.style.top = Math.round(VV.offsetTop + VV.height * 0.55) + 'px'; }
  if (VV) { VV.addEventListener('resize', function () { requestAnimationFrame(place); }); VV.addEventListener('scroll', function () { requestAnimationFrame(place); }); }
  function line(t) { var s = strip().getElementById('s'); if (s) s.textContent = t; }
  function tell() { var m = Math.max(0, Math.ceil((until - Date.now()) / 60000)), n = (SS.get('daftrMapN') || 0) + sent, r = strip(), b = r.getElementById('n');
    /* 29.9.0 mapping for the working day: staff work as usual (Submit and Issue pages get mapped too) */
    var hh = function () { var d = new Date(until); try { return d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }); } catch (e) { return d.toLocaleTimeString(); } };
    if (b) b.textContent = n; line((n === 1 ? 'page' : 'pages') + ', ' + (DAY ? 'till ' + hh() : m + ' min'));
    r.getElementById('m').title = DAY ? 'Daftr is mapping the layout of the pages you work on, till ' + hh() + ': ' + n + ' pages on this tab. Work as usual: only box names, buttons and headings are kept, never what you type. Tap to fold.'
      : 'Daftr is mapping this site: ' + n + ' pages on this tab, ' + m + ' min left. Never press Save. Tap to fold.'; place(); }
  /* 30.0.0 the page Daftr needs next, and how to reach it */
  var NX = null, marking = 0, es = function (v) { return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function next(n) { if (n === undefined) return; NX = n; if (stopped || !until) return; var g = strip().getElementById('g'), h = n && n.hing; if (!g) return;
    g.innerHTML = !n ? '' : n.fin ? (h ? 'Sab page mil gaye. Ab Stop dabayein.' : 'Every page is mapped. Tap Stop.') + '<small>' + es(n.name) + ', ' + n.of + (h ? ' page' : ' pages') + '</small>'
      : es(n.say) + '<small>' + (h ? n.of + ' mein se ' + n.done + ' page mil gaye' : n.done + ' of ' + n.of + ' pages done') + '</small><div class="bs">' + (n.isnew ? '<button id="yes" type="button">' + (h ? 'Yahi hai' : 'This is it') + '</button>' : '') + '<button id="no" class="o" type="button">' + (h ? 'Nahi hai' : 'Not there') + '</button></div>'; place(); }
  function mark(yes) { if (marking || !NX || !NX.tag) return; marking = 1; T.srv('pmapmark', { host: location.hostname, tag: NX.tag, yes: yes ? 1 : 0 }).then(function (r) { if (r) next(r.next); }).catch(function () { line('No signal. Try again.'); }).then(function () { marking = 0; }); }
  function stop(ask) {
    stopped = true; clearInterval(timer); LS.set({ t: Date.now(), mgr: 1, on: 0 }); if (host) host.remove(); host = null;
    if (ask) T.srv('pmapOff', {}).catch(function () {});
  }
  /* ---------- 29.8.0 what the automatic reading must know about a portal (first real run, 21 Dec 2026) ----------
   * JanSugam showed its one-tab page to Daftr's hidden page and Auto Appeals a login form, though he was logged in.
   * So each page's map also says, as names and patterns only (never a value): is the page's security code (token) in
   * its address, its links and its hidden boxes, and is it the same on every page (a short hash, not the code); the
   * names of what the page keeps in the tab (sessionStorage), on the phone (localStorage) and in cookies; Logout and
   * password boxes; and the portal's own script lines about tabs, sessions and tokens. */
  var RX = /tabError|tab_error|window\.name|sessionStorage|localStorage|onbeforeunload|beforeunload|BroadcastChannel|OWASP|CSRF|logout\.do|logoutnew|session ?time ?out|session ?expir/i, jsDone = {};
  function grab(code, out) { code = String(code || ''); var re = new RegExp(RX.source, 'ig'), m, n = 0;
    while (out.length < 10 && n++ < 60 && (m = re.exec(code))) { var s = code.slice(Math.max(0, m.index - 130), m.index + 150).replace(/\s+/g, ' ').trim(), core = s.slice(100, 170);
      if (!out.some(function (x) { return x.indexOf(core) >= 0; })) out.push(s.replace(/[A-Z0-9]{4}(?:-[A-Z0-9]{4}){5,}/g, '#').replace(/[A-Za-z0-9_+\/=-]{16,}/g, function (w) { return /\d/.test(w) && /[A-Za-z]/.test(w) ? '#' : w; })); re.lastIndex = m.index + 150; } }
  function diag(done) {
    var o = { js: [] }, tk = function (v) { return v ? hash('t' + v).slice(0, 6) : ''; };
    try { var u = new URL(location.href), t = ''; u.searchParams.forEach(function (v, k) { if (!t && /csrf|token/i.test(k)) t = v; }); if (t) o.tu = tk(t); } catch (e) {}
    var hi = [].filter.call(document.querySelectorAll('input[type=hidden]'), function (i) { return /csrf|token/i.test(i.name || i.id || ''); })[0]; if (hi && hi.value) o.ti = tk(hi.value);
    var A = [].slice.call(document.querySelectorAll('a[href],form[action]'), 0, 500), T1 = A.filter(function (a) { return /csrf|token=/i.test(a.getAttribute('href') || a.getAttribute('action') || ''); });
    o.lt = T1.length + ' of ' + A.length; var lt = T1[0] && (T1[0].getAttribute('href') || T1[0].getAttribute('action') || '').match(/(?:csrf|token)[^=]*=([^&#]+)/i); if (lt) o.tl = tk(decodeURIComponent(lt[1]));
    try { o.ss = Object.keys(sessionStorage).filter(function (k) { return !/^daftr/i.test(k); }).slice(0, 20); } catch (e) {}
    try { o.ls = Object.keys(localStorage).filter(function (k) { return !/^daftr/i.test(k); }).slice(0, 20); } catch (e) {}
    o.wn = String(window.name || '').length; o.ck = String(document.cookie || '').split(';').map(function (c) { return c.split('=')[0].trim(); }).filter(Boolean).slice(0, 20);
    o.lo = [].some.call(document.querySelectorAll('a,button,input[type=submit],input[type=button]'), function (a) { return /log ?out|sign ?out/i.test(a.textContent || a.value || '') || /logout/i.test(a.getAttribute('href') || a.getAttribute('onclick') || ''); }) ? 1 : 0;
    o.pw = document.querySelectorAll('input[type=password]').length; o.ref = scrub(keys(document.referrer).path || '');
    [].forEach.call(document.scripts, function (sc) { if (!sc.src) grab(sc.textContent, o.js); });
    var S = [].map.call(document.querySelectorAll('script[src]'), function (sc) { return sc.src; }).filter(function (u) { try { return new URL(u).host === location.host; } catch (e) { return false; } });
    o.src = S.map(function (u) { return keys(u).path; }).slice(0, 30);
    var todo = S.filter(function (u) { return !jsDone[u] && !/jquery|bootstrap|\.min\.js/i.test(u); }).slice(0, 6), left = todo.length, fin = false, end = function () { if (!fin) { fin = true; done(o); } };
    if (!left) return end(); setTimeout(end, 4000);
    todo.forEach(function (u) { jsDone[u] = 1; fetch(u, { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) { var n0 = o.js.length; grab(String(t).slice(0, 600000), o.js); if (o.js.length > n0) o.js[n0] = keys(u).path.split('/').pop() + ': ' + o.js[n0]; })
      .catch(function () {}).then(function () { if (--left <= 0) end(); }); });
  }
  /* ---------- the pages ---------- */
  var last = '';
  function send() {
    if (stopped || !until) return; if (Date.now() > until) return stop(false);
    var docs = [{ D: document, f: '' }];
    [].forEach.call(document.querySelectorAll('iframe,frame'), function (fr, i) { try { var d = fr.contentDocument; if (d && d.body && d.location.host === location.host && d.body.innerHTML.length > 50) docs.push({ D: d, f: fr.name || fr.id || 'frame' + i, p: d.location.pathname }); } catch (e) {} });
    docs.forEach(function (x) {
      var M; try { M = snap(x.D); } catch (e) { return; }
      /* 29.9.0 what the Daftr panel makes of this page (login, Inbox, form, bulk form ...) and its certificate, for "Still to map" */
      if (x.D === document) { try { M.pk = T.kind ? T.kind() : ''; M.sv = T.code ? T.code() : ''; } catch (e) {} }
      var nod = function (v) { return String(v).replace(/\d+/g, '#'); };   // 29.9.0 the same layout with other numbers is the same page
      var shape = nod(JSON.stringify([M.fields.map(function (f) { return f.k + f.n + (f.o ? f.o.length : ''); }), M.buttons.map(function (b) { return b.t; }), M.links.map(function (l) { return l.t; }), M.tables.map(function (t) { return t.h.join(); }), M.headings, M.pk || '', M.sv || '']));
      var path = x.p || location.pathname, sig = hash(path + '|' + x.f + '|' + shape + '|dx'), done = SS.get('daftrMapSig') || [];
      if (done.indexOf(sig) >= 0) return; done.push(sig); SS.set('daftrMapSig', done.slice(-300));
      var V = SS.get('daftrMapVia'), via = V && Date.now() - V.at < 60000 ? V : null;
      M.from = via ? via.from : scrub(keys(document.referrer).path || ''); if (via) { M.via = via.t; if (via.k) M.vk = via.k; } M.q = keys(location.href).q; M.title = scrub(x.D.title); M.w = window.innerWidth;
      var post = function () { T.srv('pmap', { host: location.hostname, path: path, frame: x.f, title: scrub(x.D.title || ''), sig: sig, map: M }).then(function (r) {
        if (r && r.off) return stop(false); if (r && r.ok) { sent++; tell(); next(r.next); }
      }).catch(function () {}); };
      if (x.D === document) { try { diag(function (dx) { M.dx = dx; post(); }); } catch (e) { post(); } } else post();
    });
  }
  var mo = null, deb = 0;
  function watch() {
    document.addEventListener('click', function (e) { var b = e.target && e.target.closest && e.target.closest('a,button,input[type=submit],input[type=button],input[type=image],[onclick],[role=button]'); if (!b || (host && host.contains(b))) return;
      var k = ''; try { k = T.kind ? T.kind() : ''; } catch (x) {}
      SS.set('daftrMapVia', { t: scrub(b.textContent || b.value || b.title || b.getAttribute('aria-label') || '').slice(0, 80), from: location.pathname, at: Date.now(), k: k }); }, true);
    document.addEventListener('change', function (e) { var el = e.target; if (el && el.tagName === 'SELECT') SS.set('daftrMapVia', { t: 'chose in ' + (labelOf(el, document) || el.name || 'a list'), from: location.pathname, at: Date.now() }); }, true);
    if (window.MutationObserver) { mo = new MutationObserver(function (L) { if (L.every(function (m) { return host && host.contains(m.target); })) return; clearTimeout(deb); deb = setTimeout(send, 1500); }); mo.observe(document.documentElement, { childList: true, subtree: true }); }
    window.addEventListener('pagehide', function () { SS.set('daftrMapN', (SS.get('daftrMapN') || 0) + sent); sent = 0; });
  }
  function start(r) {
    until = Number(r.until) || 0; if (!until || Date.now() > until) return; stopped = false; DAY = r.day ? 1 : 0;
    LS.set({ t: Date.now(), mgr: 1, on: 1, until: until, day: DAY }); tell(); timer = setInterval(function () { if (Date.now() > until) stop(false); else { tell(); if (!host || !host.isConnected) { host = null; tell(); } } }, 20000);
    watch(); setTimeout(send, 900); if (r.next !== undefined) next(r.next); else T.srv('pmapq', { host: location.hostname }).then(function (q) { if (q) next(q.next); }).catch(function () {});
  }
  /* is mapping on? staff (not allowed) are asked again only after 12 hours; him, at most every 20 seconds */
  function check() {
    var c = LS.get(), now = Date.now();
    if (c && c.mgr === 0 && now - c.t < 600000) return;   // 29.9.0 was 12 hours: staff may map now, once the Tehsildar or they switch it on
    if (c && c.on && c.until > now && now - c.t < 120000) return start(c);
    if (c && c.mgr && !c.on && now - c.t < (c.boss === 0 ? 120000 : 20000)) return;   // 29.9.0 staff who may map: asked at most every 2 minutes while off
    T.srv('pmapq', { host: location.hostname }).then(function (r) { if (!r) return; LS.set({ t: Date.now(), mgr: r.can || r.mgr ? 1 : 0, boss: r.mgr ? 1 : 0, on: r.on ? 1 : 0, until: r.until || 0, day: r.day ? 1 : 0 }); if (r.on) start(r); }).catch(function () {});
  }
  window.__daftrMapStart = function () { return T.srv('pmapOn', { host: location.hostname }).then(function (r) { if (r && r.on) { SS.set('daftrMapSig', []); start(r); } return r; }); };
  window.__daftrMapStop = function () { stop(true); };
  window.__daftrMapState = function () { return { on: !!until && !stopped && Date.now() < until, until: until, sent: sent }; };
  var go = function () { setTimeout(check, 600); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
}

/* 27.0.0 the Daftr panel in the Daftr app: its transport. The app keeps the panel's key and asks Daftr (op pnl27K). */
(function () {
  var C = window.__daftrCall; if (!C || typeof daftrPanel !== 'function') return;
  var need = 'Update the Daftr app to 1.1 for the Daftr panel: Me, Daftr app, Update.';
  var T = {
    app: 1,
    bar: parseFloat(String(window.__daftrAppVer || '0').split('.').slice(0, 2).join('.')) >= 1.4 ? function (o) { C('pbar', o); } : null,   // 30.0.0 the app's own Daftr button shows the panel's line
    srv: function (op, b) { return C('pnl', { body: Object.assign({}, b || {}, { op: op }) }).then(function (r) {
      if (!r || (!r.r && !r.err)) throw new Error(need); if (r.err) throw new Error(r.err); if (r.r.ok === false) throw new Error(r.r.error || 'Daftr could not answer.'); return r.r; }); },
    paper: function (app) { return C('paper', { app: app }).then(function (r) { if (!r || (!r.fill && !r.err)) throw new Error(need); if (r.err) throw new Error(r.err); return r.fill; }); },
    open: function (go, args) { C('todaftr', { go: go, args: args || {} }); }
  };
  daftrPanel(T); if (typeof daftrMap === 'function') daftrMap(T);   // 27.1.0 Map this portal
})();
