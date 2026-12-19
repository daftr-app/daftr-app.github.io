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
    if (d.t === 'daftr-run' && TOP) { call('run'); return; }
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
      if (g.cap) { mark(g.cap, SAFF); try { g.cap.scrollIntoView({ block: 'center' }); g.cap.focus(); } catch (e) {} } });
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
  function attach(input, name, b64) { try { var dt = new DataTransfer(); dt.items.add(new File([blob64(b64)], name, { type: 'application/pdf' })); input.files = dt.files; input.dispatchEvent(new Event('change', { bubbles: true })); return !!(input.files && input.files.length === 1 && input.files[0].name === name); } catch (e) { return false; } }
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

  /* ---------- the page, told to the app ---------- */
  function pageInfo() {
    var h = location.hostname, k = 'other', app = '';
    var pw = [].slice.call(document.querySelectorAll('input[type=password]')).filter(vis);
    if (h === 'jansugam.jk.gov.in' && document.querySelector('[name=applRefNo]') && (document.getElementById('OfficialForm') || document.querySelector('textarea[data-type=remarks]'))) { k = 'js-form'; app = (document.querySelector('[name=applRefNo]') || {}).value || ''; }
    else if (h === 'revenue.jk.gov.in' && document.getElementById('ContentPlaceHolder1_txtKhewatNoPt')) { k = 'rp-fard'; app = (document.getElementById('ContentPlaceHolder1_txtApplicationNo') || {}).value || ''; }
    else if (pw.length) k = 'login';
    return { kind: k, app: String(app).trim() };
  }
  var lastPage = '', lastProg = '', progAt = 0;
  function scan() {
    if (!document.body) return;
    if (TOP) { var p = pageInfo(), key = p.kind + '|' + p.app; if (key !== lastPage) { lastPage = key; call('page', p); } if (p.kind === 'login') autofill(); }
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
  function boot() { scan(); try { new MutationObserver(soon).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class'] }); } catch (e) {} setTimeout(scan, 1500); }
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
    if (ev === 'bg') { bg(!!d.on); return; }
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
  if (HOST === 'jansugam.jk.gov.in') {
    var look = 0, scan0 = function () { look = 0; frames(document, 0); };
    try { new MutationObserver(function () { if (!look) look = setTimeout(scan0, 0); }).observe(document, { childList: true, subtree: true }); } catch (e) {}
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan0); else scan0();
  }
})();
