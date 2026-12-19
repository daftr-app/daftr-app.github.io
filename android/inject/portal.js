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
  if (HOST === 'jansugam.jk.gov.in') {
    var look = 0, scan0 = function () { look = 0; frames(document, 0); };
    try { new MutationObserver(function () { if (!look) look = setTimeout(scan0, 0); }).observe(document, { childList: true, subtree: true }); } catch (e) {}
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan0); else scan0();
  }
})();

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
  if (!PORTAL) return;
  var PNAME = { js: 'JanSugam', rp: 'Revenue Plus', aas: 'Auto Appeals', rc: 'RCCMS' }[PORTAL];
  var NAVY = '#0F2A4A', SAFF = '#E9B872', GREEN = '#15803D', AMBER = '#B45309', RED = '#B91C1C';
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
    '.w{background:#fff;color:#14202E;border:1px solid #DCE2EA;border-radius:14px 14px 0 0;box-shadow:0 -6px 24px rgba(15,42,74,.22);font-size:14px;line-height:1.4;overflow:hidden}' +
    '.wide .w{border-radius:14px;margin:0 12px 12px 0}' +
    '.bar{display:flex;align-items:center;gap:8px;padding:8px 10px;background:' + NAVY + ';color:#fff;cursor:pointer;min-height:48px}' +
    '.d{width:28px;height:28px;border-radius:8px;background:' + SAFF + ';color:' + NAVY + ';font-weight:800;display:flex;align-items:center;justify-content:center;flex:none}' +
    '.bt{flex:1;min-width:0}.bt b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bt span{display:block;font-size:12.5px;color:#C9D4E3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.ar{font-size:18px;padding:0 4px;flex:none}.chips{display:flex;gap:4px;flex-wrap:wrap;margin-top:3px}' +
    '.ch{display:inline-block;font-size:11.5px;font-weight:700;border-radius:10px;padding:1px 8px;background:#FDE8E8;color:' + RED + '}.ch.a{background:#FEF3C7;color:' + AMBER + '}.ch.g{background:#DCFCE7;color:' + GREEN + '}' +
    '.sh{max-height:var(--mh,60vh);overflow:auto;padding:10px 12px 12px}.sec{border-top:1px solid #EEF1F5;padding:10px 0}.sec:first-child{border-top:0;padding-top:2px}' +
    'h4{margin:0 0 6px;font-size:13px;color:#475569;text-transform:uppercase;letter-spacing:.03em}.hi{font-size:12.5px;color:#64748B;font-style:italic;margin-top:2px}' +
    'button{font:inherit;font-size:14px;border-radius:10px;border:1px solid #DCE2EA;background:#fff;color:#14202E;padding:9px 12px;min-height:42px;margin:4px 6px 0 0;cursor:pointer}' +
    'button.p{background:' + NAVY + ';color:#fff;border-color:' + NAVY + '}button.s{background:' + SAFF + ';color:' + NAVY + ';border-color:' + SAFF + ';font-weight:700}button:disabled{opacity:.55}' +
    '.dr{border:1px solid #DCE2EA;border-radius:10px;padding:8px 10px;margin:6px 0;cursor:pointer}.dr.on{border-color:' + NAVY + ';background:#F3F6FA}.dr b{display:block;font-size:13px}.dr div{font-size:13px;color:#334155}' +
    '.n{border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13.5px}.n.r{background:#FDE8E8;color:#7F1D1D}.n.a{background:#FEF3C7;color:#78350F}.n.g{background:#DCFCE7;color:#14532D}.n.b{background:#EEF2F7;color:#1E293B}' +
    'table{border-collapse:collapse;width:100%;font-size:13px}td{padding:4px 6px;border-bottom:1px solid #EEF1F5}td:last-child{text-align:right;font-weight:700}' +
    'ul{margin:4px 0 0;padding-left:18px}li{margin:2px 0}.x{float:right;border:0;background:none;color:#fff;font-size:20px;min-height:0;padding:0 4px;margin:0}';
  function box() {
    if (host && host.isConnected) return R; host = document.createElement('div'); host.id = 'daftr-pnl';
    host.setAttribute('style', 'position:fixed;z-index:2147483646;left:0;bottom:0;width:100%;margin:0;padding:0;border:0;transform-origin:0 0');
    R = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    R.innerHTML = '<style>' + CSS + '</style><div class="' + (WIDE ? 'wide' : '') + '"><div class="w"><div class="bar" id="bar"></div><div class="sh" id="sh" hidden></div></div></div>';
    R.getElementById('bar').addEventListener('click', function (e) { if (e.target && e.target.closest && e.target.closest('button')) return; tog(); });
    (document.body || document.documentElement).appendChild(host); place(); return R;
  }
  function tog(v) { open = v == null ? !open : !!v; var s = R && R.getElementById('sh'); if (s) s.hidden = !open; var a = R && R.getElementById('arw'); if (a) a.textContent = open ? '▾' : '▴'; place(); }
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
    var sh = R && R.getElementById('sh'); if (sh) sh.style.maxHeight = Math.round(VV.height * sc * 0.62) + 'px';
  }
  if (VV && !WIDE) { VV.addEventListener('resize', function () { requestAnimationFrame(place); }); VV.addEventListener('scroll', function () { requestAnimationFrame(place); }); }
  window.addEventListener('scroll', function () { if (!WIDE) requestAnimationFrame(place); }, true);
  window.addEventListener('resize', function () { requestAnimationFrame(place); });
  function bar(title, line, chips) { box(); var b = R.getElementById('bar');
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
      if (document.querySelector('[name=applRefNo]') && (document.getElementById('OfficialForm') || document.querySelector('textarea[data-type=remarks]'))) return 'form';
      var refs = (txt(document.body).match(REF) || []).filter(function (x, i, A) { return A.indexOf(x) === i; });
      if (refs.length > 1 && (/dscList|esign|document generation|bulk/i.test(document.title + ' ' + txt(document.querySelector('h1,h2,h3,h4,.shaded_div')) ) || document.querySelector('[name=clientrequestURL]'))) return 'bulk';
      if (/officialFieldView|viewCitizenApplication/i.test(location.pathname) && refs.length >= 1) return 'view';
      if (document.querySelector('input[type=password]')) return 'login';
      return refs.length ? 'list' : 'other';
    }
    if (document.querySelector('input[type=password]')) return 'login';
    var ta = [].slice.call(document.querySelectorAll('textarea')).filter(vis);
    if (PORTAL === 'rp') return document.getElementById('ContentPlaceHolder1_txtKhewatNoPt') ? 'fard' : ta.length ? 'form' : 'other';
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
  async function history(src) {
    var d = parse(await post('viewApplicationDetailXML.do', [['appId', src.appId], ['sentAppFlag', src.flag || 'N'], ['OWASP_CSRFTOKEN', tok()], ['loggedTaskId', src.task]])), H = [], cit = '';
    var all = d.documentElement ? d.documentElement.innerHTML.replace(/&amp;/g, '&') : ''; cit = (all.match(/viewCitizenApplication\.do\?([^'"<>\s]+)/) || [])[1] || '';
    [].forEach.call(d.querySelectorAll('table'), function (tb) { var hd = txt(tb.querySelector('thead') || tb.rows[0]); if (!/task name/i.test(hd)) return;
      [].forEach.call(tb.querySelectorAll('tbody tr'), function (tr) { var c = tr.querySelectorAll('td'); if (c.length < 5) return; var na = function (s) { return /^na$/i.test(s) ? '' : s; }, html = tr.innerHTML.replace(/&amp;/g, '&');
        H.push({ t: txt(c[0]), u: txt(c[1]), r: na(txt(c[2])), p: na(txt(c[3])), a: txt(c[4]), ofv: (html.match(/officialFieldView\.do\?([^'"<>\s]+)/) || [])[1] || '' }); }); });
    return { hist: H, cit: cit };
  }
  function pairsOf(doc) { var o = {}; [].forEach.call(doc.querySelectorAll('.trow'), function (r) { var l = r.querySelector('label.lbl'), c = r.querySelector('.cont'); if (!l || !c) return; var k = txt(l).replace(/[:*]/g, '').trim(), v = txt(c); if (k && v && !(k in o)) o[k] = v; });
    [].forEach.call(doc.querySelectorAll('tr'), function (tr) { var c = tr.querySelectorAll('td,th'); if (c.length === 2 || c.length === 4) for (var i = 0; i + 1 < c.length; i += 2) { var k = txt(c[i]).replace(/[:*]/g, '').trim(), v = txt(c[i + 1]); if (k && v && !(k in o)) o[k] = v; } }); return o; }
  var pick = function (o, re, no) { var K = Object.keys(o); for (var i = 0; i < K.length; i++) if (re.test(K[i]) && !(no && no.test(K[i]))) return o[K[i]]; return ''; };
  /** every stage's remark (the "Forward" pages), and the application form: read once per file for 10 minutes */
  async function readFile(app) {
    var ck = SS.get('daftrRd:' + app); if (ck && Date.now() - ck.t < 600000) return ck.d;
    var src = histSrc(); if (!src) return null; var h = await history(src), rm = [], app0 = {};
    for (var i = 0; i < h.hist.length && rm.length < 12; i++) { var x = h.hist[i]; if (!x.ofv || !x.p) continue;
      try { var o = pairsOf(parse(await post('officialFieldView.do', linkPairs(x.ofv)))), t = pick(o, /^(remarks?|.*\breport)$/i, /upload|details|additional/i);
        rm.push({ i: i, stage: x.t, who: x.u, at: x.p, text: t, inc: rsOf(t), cname: pick(o, /^name of applicant/i), cfather: pick(o, /^parentage/i), cinc: digits(pick(o, /^annual income\s*\(\s*in\s*(₹|rs)/i)) }); } catch (e) {}
      await sleep(120); }
    if (h.cit) { try { var c = pairsOf(parse(await post('viewCitizenApplication.do', linkPairs(h.cit)))); app0 = { name: pick(c, /name of (the )?applicant/i, /father|parent|spouse/i), father: pick(c, /parentage|father|husband|spouse/i, /mother/i), inc: digits(pick(c, /annual income/i, /words/i)) }; } catch (e) {} }
    var d = { hist: h.hist.map(function (x) { return { t: x.t, u: x.u, r: x.r, p: x.p, a: x.a }; }), rmk: rm, app: app0 }; SS.set('daftrRd:' + app, { t: Date.now(), d: d }); return d;
  }

  /* ---------- the remark box of this form, and the person's part ---------- */
  var BOX = { ph: [/^Patwari Report$/i, /Patwari.*Report/i], gq: [/Girdawar.*Report/i, /^Remarks?$/i], nt: [/Naib Tehsildar Report/i, /^Remarks?$/i], da: [/^Remarks?$/i], teh: [/^Remarks?$/i] };
  function remarkBox(part) { var L = BOX[part] || [/^Remarks?$/i, /Report$/i]; for (var i = 0; i < L.length; i++) { var m = byLabel(L[i], 'area'); if (m && vis(m.el)) return m.el; }
    var ta = document.querySelector('textarea[data-type=remarks]'); if (ta && vis(ta)) return ta; return [].slice.call(document.querySelectorAll('textarea')).filter(vis).sort(function (a, b) { return (b.offsetWidth * b.offsetHeight) - (a.offsetWidth * a.offsetHeight); })[0] || null; }
  function fillDraft(text, F) {
    var o = { service: (F.strip && F.strip.svc_name || 'certificate').replace(/^\s*(apply|application)\s+for\s+/i, ''), village: (F.strip && F.strip.village) || (F.cert && F.cert.village) || '[village]', tehsil: String(F.tehsil || '').replace(/^Tehsil\s+/i, '') || '[tehsil]', income: F._inc ? Number(F._inc).toLocaleString('en-IN') : '[amount]', khasra: (F.strip && F.strip.khasra) || '[khasra]' };
    return String(text).replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }
  function putIn(el, text) { if (!el) return false; setVal(el, text); mark(el, GREEN); try { el.scrollIntoView({ block: 'center' }); el.focus(); var i = text.indexOf('['), j = text.indexOf(']', i); if (i >= 0 && j > i) el.setSelectionRange(i, j + 1); } catch (e) {} return true; }

  /* ---------- the strip ---------- */
  var F = null, APP = '', KIND = '', LOCAL = { copy: '', det: [] };
  function stripLine(s) { if (!s) return 'Not in Daftr\'s last reading yet.';
    var a = s.st === 'APPL' ? 'with the applicant' : s.who ? 'with ' + (s.mine ? 'you' : s.holder || s.who) + (s.held != null && s.since ? ' for ' + s.held + (s.held === 1 ? ' day' : ' days') : '') : (s.stage || '');
    var b = s.day ? 'Day ' + s.day + (s.total ? ' of ' + s.total : '') + ' (PSGA)' : '', c = s.lim ? (s.late ? 'step ' + (s.held - s.lim) + ' day' + (s.held - s.lim === 1 ? '' : 's') + ' over' : 'step: ' + s.lim + (s.lim === 1 ? ' day' : ' days')) : '';
    return [a, b, c].filter(Boolean).join(' · '); }
  function chipsOf(F) { var C = (F.flags || []).map(function (f) { return chip((F.flagw && F.flagw[f.kind]) || f.kind, f.kind === 'copy' || f.kind === 'docs' ? 'a' : ''); });
    if (LOCAL.copy) C.unshift(chip('Remark copied', 'a')); if (F.strip && F.strip.past) C.unshift(chip('Past PSGA due date')); else if (F.strip && F.strip.late) C.unshift(chip('Step over', 'a'));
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
    try { var D = await readFile(APP); if (D) { F._rd = D; var c = certNow(); var r = await T.srv('rmk', { app_no: APP, rmk: D.rmk.map(function (x) { return { i: x.i, stage: x.stage, who: x.who, at: x.at, text: x.text, inc: x.inc }; }), claimed: D.app.inc || '', app_name: D.app.name || '', cert_inc: c.inc || lastCert(D).inc || '', cert_name: c.name || lastCert(D).name || '' });
      F.flags = r.flags || F.flags; F._incs = r.inc || {}; F._inc = (r.inc && (r.inc.N || r.inc.B)) || null; drawBar(); render(); } } catch (e) { F._rderr = e.message; render(); }
    watchBox();
  }
  var lastCert = function (D) { var x = (D.rmk || []).slice().reverse().find(function (y) { return y.cinc || y.cname; }); return x ? { inc: x.cinc, name: x.cname } : {}; };
  function certNow() { var n = byLabel(/^Name of Applicant/i, 'input'), i = byLabel(/^Annual Income\s*\(\s*in\s*(₹|rs)/i, 'input'), f = byLabel(/^Parentage/i, 'input');
    return { name: n ? String(n.el.value || '').trim() : '', inc: i ? digits(i.el.value) : null, father: f ? String(f.el.value || '').trim() : '', elN: n && n.el, elI: i && i.el, elF: f && f.el }; }
  function prevRemarks() { return F && F._rd ? F._rd.rmk.filter(function (x) { return x.text && x.text.length > 30; }) : []; }
  function copyOf(t) { var P = prevRemarks(); for (var i = P.length - 1; i >= 0; i--) if (sim(t, P[i].text) >= 0.6) return P[i].stage; return ''; }
  var watched = null;
  function watchBox() { var el = remarkBox(F.me.part); if (!el || el === watched) return; watched = el; var tm = 0;
    el.addEventListener('input', function () { clearTimeout(tm); tm = setTimeout(function () { var c = copyOf(el.value); if (c !== LOCAL.copy) { LOCAL.copy = c; mark(el, c ? AMBER : GREEN); drawBar(); render(); } }, 700); }); }
  /* Submit: what is in the box goes to Daftr on the next page (the portal leaves this page at once) */
  document.addEventListener('click', function (e) { var b = e.target && e.target.closest && e.target.closest('#SubmitButton,input[type=submit],button[type=submit]'); if (!b || KIND !== 'form' || PORTAL !== 'js' || !F) return;
    var el = remarkBox(F.me.part), t = el ? String(el.value || '').trim() : '', s = histSrc(), c = certNow(), D = F._rd;
    SS.set('daftrSub', { t: Date.now(), app: APP, part: F.me.part, task: txt(document.querySelector('h4.shaded_div')).replace(/^Action to be Taken by\s*/i, ''), text: t, copy: t ? copyOf(t) : '', src: s,
      chk: D ? { app_no: APP, rmk: D.rmk.map(function (x) { return { i: x.i, stage: x.stage, who: x.who, at: x.at, text: x.text, inc: x.inc }; }), claimed: D.app.inc || '', app_name: D.app.name || '', cert_inc: c.inc || '', cert_name: c.name || '' } : null }); }, true);

  function render() {
    if (!F) return; var part = F.me.part, H = [], s = F.strip, D = F._rd;
    if (!part) { sheet('<div class="n b">Your post has no part on this form in Daftr.</div>'); return; }
    /* flags */
    var fl = (F.flags || []).map(function (f) { return '<li><b>' + esc((F.flagw && F.flagw[f.kind]) || f.kind) + ':</b> ' + esc(f.text) + '</li>'; });
    if (LOCAL.copy) fl.unshift('<li><b>Remark copied:</b> this remark is the same as the ' + esc(short(LOCAL.copy)) + '\'s. Write what you checked yourself. If you Submit it as it is, Daftr flags it to the BCG and the Tehsildar.</li>');
    if (fl.length) H.push('<div class="sec"><h4>Flags</h4><ul>' + fl.join('') + '</ul><div class="hi">Flags go to the Patwari, NT, BCG and the Tehsildar.</div></div>');
    if (s && s.mine === false && s.holder && part !== 'teh') H.push('<div class="n b">Daftr\'s last reading shows this file with ' + esc(s.holder) + '.</div>');
    if (part === 'ph') H.push(phPart());
    if (part === 'da' || part === 'teh') H.push(detPart());
    if (part === 'teh') H.push(scrPart());
    if (part !== 'ph' || (F.drafts || []).length) H.push(drPart());
    if (F._rderr) H.push('<div class="n a">The remarks of the earlier stages could not be read now (' + esc(F._rderr) + '). The checks wait for the next opening.</div>');
    else if (!D) H.push('<div class="hi">Reading the remarks of the earlier stages...</div>');
    H.push('<div class="sec"><button id="mf">My files</button>' + (T.open ? '<button id="od">Open in Daftr</button>' : '') + '<button id="hd">Hide</button></div>');
    sheet(H.join(''));
    on('#mf', function () { T.open ? T.open('pnl27', { tab: 'mine' }) : null; });
    on('#od', function () { T.open('c25f', { app: APP }); });
    on('#hd', function () { tog(false); });
    wirePh(); wireDr(); wireScr();
    if (!render.once && (fl.length || part === 'ph')) { render.once = 1; tog(true); }
  }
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

  /* the BCG and the Tehsildar (board 20): the certificate details against the application and the reports */
  function detPart() {
    var c = certNow(), D = F._rd, I = F._incs || {}, A = (D && D.app.inc) || I.A, B = I.B, N = I.N, C = c.inc || I.C, rows = [], bad = [];
    if (!c.elI && !c.elN && !(D && lastCert(D).inc)) return '';
    if (A) rows.push(['Claimed in application', inr(A)]); if (B) rows.push(['Patwari report', inr(B)]); if (N) rows.push(['NT remark', inr(N)]); if (C) rows.push(['Certificate box', inr(C)]);
    if (C && (N || B) && C !== (N || B)) bad.push('The certificate does not match the reports. Correct it to what the reports support, or write why in Remarks.');
    if (A && B && A !== B) bad.push('The Patwari\'s income differs from the claim. See that the reports say why.');
    if (D && D.app.name && c.name && norm(D.app.name) !== norm(c.name)) bad.push('Name here is "' + c.name + '"; in the application "' + D.app.name + '".');
    if (D && D.app.father && c.father && norm(D.app.father) !== norm(c.father)) bad.push('Parentage here is "' + c.father + '"; in the application "' + D.app.father + '".');
    [c.elI, c.elN].forEach(function (el) { if (el) mark(el, bad.length ? AMBER : GREEN); });
    return '<div class="sec"><h4>Daftr check before you ' + (F.me.part === 'teh' ? 'issue' : 'forward') + '</h4>' + (rows.length ? '<table>' + rows.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</table>' : '') +
      (bad.length ? bad.map(function (b) { return '<div class="n a">' + esc(b) + '</div>'; }).join('') : D ? '<div class="n g">Name, parentage and income match the application and the reports.</div>' : '') +
      '<div class="hi">A flag first. Daftr changes nothing in the certificate: you correct it.' + (F.me.part === 'da' ? ' The Tehsildar sees the same check before he issues.' : '') + '</div></div>'; }

  /* the Tehsildar (board 22): scrutiny before issue; only files with no flags count as cleared for the Pool */
  function scrPart() { var n = (F.flags || []).length + (LOCAL.copy ? 1 : 0), sc = F.scr;
    return '<div class="sec"><h4>Daftr scrutiny</h4><div class="hi">Read from the Patwari report, the NT and BCG remarks and the application.</div>' +
      (n ? '<div class="n a">' + n + (n === 1 ? ' flag' : ' flags') + ' above. This file waits in Daftr: only files with no flags go to the Pool for Bulk Issuance.</div>' : '<div class="n g">No flags. Cleared for the Pool for Bulk Issuance once you choose Issue.</div>') +
      (sc ? '<div class="hi">Your last choice: ' + esc({ Y: 'Issue (no flags)', X: 'Issue anyway', N: 'Revert or reject', W: 'Waiting (flags)' }[sc.ok] || sc.ok) + ', ' + esc(String(sc.at).slice(0, 16)) + '.</div>' : '') +
      '<button data-sc="N" data-k="revert">Revert to Patwari</button><button data-sc="N" data-k="rej">Recommend rejection</button><button class="s" data-sc="' + (n ? 'X' : 'Y') + '" data-k="issue">' + (n ? 'Issue anyway' : 'Issue') + '</button>' +
      '<div class="hi">Your choice first. Then Daftr puts a fresh remark of your own scrutiny in the Remarks box. You choose the Action on JanSugam and press Submit or Save Draft.</div></div>'; }
  function wireScr() { on('[data-sc]', function (b) { busy(b, 'Saving', async function () { var r = await T.srv('scr', { app_no: APP, ok: b.getAttribute('data-sc'), note: b.getAttribute('data-sc') === 'X' ? 'Issue anyway' : '' });
    F.scr = { ok: r.ok, at: new Date().toISOString().slice(0, 16).replace('T', ' ') }; var d = (F.drafts || []).find(function (x) { return x.kind === b.getAttribute('data-k'); });
    if (d) putIn(remarkBox('teh'), fillDraft(d.text, F)); drawBar(); render(); note(r.cleared ? 'g' : 'a', r.cleared ? 'Cleared in Daftr for the Pool. Choose the Action on JanSugam.' : 'Kept in Daftr: not cleared for the Pool.'); }); }); }

  /* drafts (boards 19, 26): approved by the Tehsildar, typed into the portal's own box */
  var DR = 0;
  function drPart() { var L = F.drafts || []; if (!L.length) return '<div class="sec"><h4>Daftr drafts</h4><div class="n b">No approved draft for your post yet. Write your own in the box' + (F.me.teh ? '. Approve drafts in Daftr: Me, Daftr on the portals, Remark drafts.' : '.') + '</div></div>';
    if (DR >= L.length) DR = 0;
    return '<div class="sec"><h4>Daftr drafts for the ' + esc(F.me.post || 'post') + '</h4>' + L.map(function (d, i) { return '<div class="dr' + (i === DR ? ' on' : '') + '" data-dr="' + i + '"><b>' + esc(d.title) + (d.ok ? '' : ' (not approved yet)') + '</b>' + (i === DR ? '<div>' + esc(fillDraft(d.text, F)) + '</div>' : '') + '</div>'; }).join('') +
      '<button class="s" id="dp">Put in ' + (F.me.part === 'ph' ? 'the report box' : 'Remarks box') + '</button><button id="dw">Write my own</button>' +
      '<div class="hi">Blanks in [ ] are yours to fill. No second remark in Daftr: Daftr reads it back after Submit.</div></div>'; }
  function wireDr() { on('[data-dr]', function (el) { DR = Number(el.getAttribute('data-dr')); render(); });
    on('#dp', function () { var d = (F.drafts || [])[DR]; if (!d) return; var el = remarkBox(F.me.part); if (!el) return note('a', 'No remark box found on this page.'); var had = String(el.value || '').trim(); putIn(el, fillDraft(d.text, F)); if (had) note('b', 'What was typed there before was replaced.'); tog(false); });
    on('#dw', function () { var el = remarkBox(F.me.part); if (el) { try { el.scrollIntoView({ block: 'center' }); el.focus(); } catch (e) {} } tog(false); }); }

  /* after Submit (board 21): where the file went, and the next file */
  async function afterSubmit() {
    var P = SS.get('daftrSub'); if (!P || Date.now() - P.t > 180000) { SS.del('daftrSub'); return false; } SS.del('daftrSub');
    if (kind() === 'form' && appOnPage() === P.app) return false;   // the portal showed the same form again (a check failed): nothing was submitted
    bar(P.app, 'Submitted at ' + hm() + '. Daftr is checking JanSugam.'); var hist = [];
    try { if (P.chk) await T.srv('rmk', P.chk); } catch (e) {}
    try { if (P.src) { var h = await history({ appId: P.src.appId, flag: 'Y', task: P.src.task }); hist = h.hist; if (!hist.length) { h = await history(P.src); hist = h.hist; } } } catch (e) {}
    var r = null; try { r = await T.srv('done', { app_no: P.app, portal: 'js', task: P.task, text: P.text, copy: P.copy, hist: hist.map(function (x) { return { t: x.t, u: x.u, r: x.r, p: x.p, a: x.a }; }) }); } catch (e) { bar(P.app, 'Submitted at ' + hm() + '. ' + e.message); return true; }
    var s = r && r.strip, where = s ? (s.done ? 'it is finished on JanSugam' : s.st === 'APPL' ? 'it is with the applicant' : 'the file is now with ' + (s.holder || s.who || 'the next stage')) : '';
    bar(P.app, 'Submitted at ' + hm() + (hist.length && where ? '. ' + where.charAt(0).toUpperCase() + where.slice(1) + '.' : '.'), P.copy ? [chip('Remark copied: flagged', 'a')] : []);
    sheet('<div class="sec"><div class="n g">Submitted at ' + hm() + '.' + (hist.length && where ? ' Daftr checked JanSugam: ' + esc(where) + '.' : ' Daftr will see where it went at the next reading.') + '</div>' + (P.copy ? '<div class="n a">The remark was the ' + esc(short(P.copy)) + '\'s text: flagged to the BCG and the Tehsildar.</div>' : '') +
      '<button id="ml">Back to list</button><button class="s" id="nx">Next file</button></div>');
    on('#ml', function () { T.open ? T.open('pnl27', { tab: 'mine' }) : inbox(); });
    on('#nx', function (b) { busy(b, 'Finding', async function () { var n = await T.srv('next', { app_no: P.app }); if (!n.next) { note('g', 'No more files with you in Daftr\'s last reading.'); return; } goNext(n.next); }); });
    tog(true); return true;
  }
  function goNext(n) { SS.set('daftrNext', { app: n.app, t: Date.now(), svc: n.svc, village: n.village });
    if (n.portal === 'js' && PORTAL === 'js') return inbox(); note('b', 'Next: ' + n.app + ' (' + n.svc + (n.village ? ', ' + n.village : '') + ') on ' + (n.portal === 'rp' ? 'Revenue Plus' : 'JanSugam') + '. Open it there.'); }
  function inbox() { var a = [].filter.call(document.querySelectorAll('a'), function (x) { return /^\s*inbox\s*$/i.test(txt(x)); })[0]; if (a) { a.click(); return; }
    var f = document.createElement('form'); f.method = 'POST'; f.action = 'approvalServiceList.do'; var h = document.createElement('input'); h.type = 'hidden'; h.name = 'OWASP_CSRFTOKEN'; h.value = tok(); f.appendChild(h); document.body.appendChild(f); f.submit(); }
  /* on a list: the next file, or the file the person was on before logging in again, is marked */
  /** the smallest element on the page that shows this application number (its row if it is in a table) */
  function findApp(app) { var hit = null, bl = 1e9; [].forEach.call(document.querySelectorAll('a,td,span,label,li'), function (el) { if (host && host.contains(el)) return; var t = txt(el); if (t.length < bl && t.indexOf(app) >= 0) { hit = el; bl = t.length; } }); return hit && (hit.closest('tr') || hit); }
  function markNext() { var N = SS.get('daftrNext'); if (!N || Date.now() - N.t > 1800000) return false; var want = N.app, hit = findApp(want);
    bar('Next: ' + want, hit ? 'Marked in the list below. Tap it to open.' : 'Not on this page. Open its service and task in the Inbox.'); if (hit) { mark(hit, SAFF); try { hit.scrollIntoView({ block: 'center' }); } catch (e) {} SS.del('daftrNext'); }
    sheet('<div class="sec"><div class="n b">' + esc(want) + (N.svc ? ' · ' + esc(N.svc) : '') + (N.village ? ' · ' + esc(N.village) : '') + '</div><button id="mf">My files</button><button id="hd">Hide</button></div>');
    on('#mf', function () { T.open && T.open('pnl27', { tab: 'mine' }); }); on('#hd', function () { SS.del('daftrNext'); tog(false); host && (host.style.display = 'none'); }); return true; }
  /* logged out midway (board 16): after logging in again, Daftr offers the file the person was on */
  function relogin() { var L = LS.get('daftrLast'); if (!L || L.p !== PORTAL || Date.now() - L.t > 3 * 3600000 || !SS.get('daftrRelog')) return false; SS.del('daftrRelog');
    bar('You were on ' + L.app, 'Before the login ended. Tap to go back to it.'); sheet('<div class="sec"><div class="n b">Your ' + PNAME + ' login ended while you were on ' + esc(L.app) + '.</div><button class="s" id="bk">Back to ' + esc(L.app.split('/').pop()) + '</button><button id="hd">Not now</button></div>');
    on('#bk', function () { SS.set('daftrNext', { app: L.app, t: Date.now() }); if (PORTAL === 'js') inbox(); else note('b', 'Open ' + L.app + ' from the list.'); }); on('#hd', function () { host.style.display = 'none'; }); tog(true); return true; }

  /* ---------- the bulk signing page (board 23): every application on it against the files he cleared ---------- */
  async function bulk() {
    var refs = (txt(document.body).match(REF) || []).filter(function (x, i, A) { return A.indexOf(x) === i; }); if (!refs.length) return;
    bar('Bulk signing: ' + refs.length + ' applications', 'Daftr is checking them against your scrutiny');
    var r; try { r = await T.srv('bulk', { apps: refs }); } catch (e) { bar('Bulk signing', e.message); return; }
    var bad = r.apps.filter(function (x) { return !x.ok; }), all = r.apps.length;
    bar(bad.length ? r.ok + ' of ' + all + ' match your scrutinised list' : all + ' of ' + all + ' scrutinised. Sign.', bad.length ? bad.length + ' not cleared in Daftr: take ' + (bad.length === 1 ? 'it' : 'them') + ' out of the pool before you sign' : 'Nothing is signed until you tap Sign on JanSugam.', [chip(bad.length ? bad.length + ' not cleared' : 'All match', bad.length ? '' : 'g')]);
    bad.forEach(function (x) { var el = findApp(x.app); if (el) mark(el, RED); });
    sheet('<div class="sec">' + (bad.length ? '<div class="n r">' + bad.length + ' of ' + all + ' not cleared:</div><ul>' + bad.map(function (x) { return '<li><b>' + esc(x.app) + '</b>: ' + esc(x.why) + ' <button data-go="' + esc(x.app) + '">Show</button></li>'; }).join('') + '</ul>' : '<div class="n g">All ' + all + ' are files you cleared in Daftr.</div>') +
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
  async function rpForm(fard) {
    APP = appOnPage(); fmap(); if (!APP) { bar('Daftr on Revenue Plus', 'Open an application to see its strip.'); return; } LS.set('daftrLast', { app: APP, t: Date.now(), p: PORTAL });
    try { F = await T.srv('file', { portal: 'rp', app_no: APP, task: document.title, log: 1 }); } catch (e) { bar(APP, e.message); return; }
    drawBar(); var H = [];
    if (fard && typeof window.__daftrFillRP === 'function') H.push('<div class="sec"><h4>Numbers from the Fard</h4><div class="hi">Khewat, khata and khasra, copied from the application, never typed again. Fard ke number apne aap.</div><button class="s" id="fd">Copy the numbers</button></div>');
    H.push(drPart()); H.push('<div class="sec"><button id="mf">My files</button><button id="hd">Hide</button></div>'); sheet(H.join(''));
    on('#fd', function () { if (typeof window.__daftrFillRP !== 'function') return note('a', 'Update the Daftr app.'); var r = window.__daftrFillRP(); note(r.ok ? 'g' : 'a', r.ok ? r.did.join('. ') + '.' + (r.you.length ? ' Yours to choose: ' + r.you.join(', ') + '.' : '') : r.why); });
    on('#mf', function () { T.open && T.open('pnl27', { tab: 'mine' }); }); on('#hd', function () { tog(false); }); wireDr();
  }
  async function aasForm() {
    fmap(); var nos = (txt(document.body).match(/\b[A-Z]{2,}[A-Z0-9]*[\/-][A-Z0-9\/-]*\d{3,}\b/g) || []).filter(function (x, i, A) { return A.indexOf(x) === i; }).slice(0, 30); if (!nos.length) return;
    var r; try { r = await T.srv('aas', { nos: nos }); } catch (e) { return; } var L = (r.replies || []); if (!L.length) return;
    var x = L[0]; bar('Reply to appeal ' + x.appeal, x.ok ? 'Drafted by ' + (x.by || 'the BCG') + ', approved by the Tehsildar' : 'Draft not approved yet', [chip(x.ok ? 'Approved' : 'Not approved', x.ok ? 'g' : 'a')]);
    sheet('<div class="sec"><h4>Reply from Daftr</h4><div class="dr on"><div>' + esc(x.text) + '</div></div>' + (x.ok ? '<button class="s" id="fr">Fill from Daftr</button>' : '<div class="n a">The Tehsildar approves the reply in Daftr first: Online certificates, Auto appeals.</div>') +
      '<button id="hd">Hide</button><div class="hi">Daftr types it into the reply box. You press Submit.</div></div>');
    on('#fr', function () { var el = remarkBox(''); if (!putIn(el, x.text)) note('a', 'No reply box found on this page.'); else tog(false); }); on('#hd', function () { tog(false); });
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

  /* ---------- papers downloaded on the portal go with the file in Daftr ---------- */
  document.addEventListener('click', function (e) { var a = e.target && e.target.closest && e.target.closest('a[href^="blob:"],a[href^="data:"]'); if (!a || !APP) return; var app = APP;
    fetch(a.href).then(function (r) { return r.blob(); }).then(function (b) { if (!b.size || b.size > 2000000) return; return new Promise(function (res) { var fr = new FileReader(); fr.onload = function () { res(String(fr.result).replace(/^data:[^,]*,/, '')); }; fr.readAsDataURL(b); })
      .then(function (x) { return T.srv('dl', { app_no: app, name: a.download || 'portal-paper', type: b.type, b64: x }); }).then(function () { note('g', 'The paper is kept with ' + app + ' in Daftr.'); }); }).catch(function () {}); }, true);

  /* ---------- start ---------- */
  async function boot() {
    KIND = kind();
    if (KIND === 'login') { SS.set('daftrRelog', 1); return; }
    if (PORTAL === 'js') { if (await afterSubmit()) return; if (KIND === 'form') return jsForm(); if (KIND === 'bulk') return bulk(); if (markNext()) return; if (relogin()) return;
      if (KIND === 'view') { APP = appOnPage(); if (!APP) return; try { F = await T.srv('file', { portal: 'js', app_no: APP }); drawBar(); sheet('<div class="sec"><button id="hd">Hide</button></div>'); on('#hd', function () { tog(false); }); } catch (e) {} } return; }
    if (relogin()) return;
    if (PORTAL === 'rp' && (KIND === 'fard' || KIND === 'form' || appOnPage())) return rpForm(KIND === 'fard');
    if (PORTAL === 'aas' && KIND === 'form') return aasForm();
    if (PORTAL === 'rc' && KIND === 'form') return rcForm();
  }
  var go = function () { setTimeout(function () { boot().catch(function (e) { try { console.warn('Daftr panel: ' + (e && e.message)); } catch (x) {} }); }, 400); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  window.__daftrPanelToggle = function () { box(); if (host) host.style.display = ''; tog(); };
  window.__daftrPanelNext = function (app) { if (app) SS.set('daftrNext', { app: String(app), t: Date.now() }); return ['form', 'bulk', 'login', 'fard'].indexOf(KIND) < 0 ? markNext() : false; };   // My files opened this portal for one file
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
    [].forEach.call(D.querySelectorAll('a[href],[onclick]'), function (a) {
      if (M.links.length >= 300 || a.tagName === 'INPUT' || a.tagName === 'BUTTON') return; var t = scrub(a.textContent || a.title || a.getAttribute('aria-label') || ''); if (!t || t.length > 90) return;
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
  var host = null, R = null, VV = window.visualViewport, sent = 0, until = 0, timer = 0, stopped = false;
  function strip() {
    if (host && host.isConnected) return R; host = document.createElement('div'); host.id = 'daftr-map';
    host.setAttribute('style', 'position:fixed;z-index:2147483647;left:0;top:0;margin:0;padding:0;border:0;transform-origin:0 0');
    R = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    R.innerHTML = '<style>:host{all:initial}*{box-sizing:border-box;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}' +
      '.m{display:flex;align-items:center;gap:8px;margin:8px;padding:6px 6px 6px 10px;background:#0F2A4A;color:#fff;border-radius:22px;box-shadow:0 4px 16px rgba(15,42,74,.3);font-size:13.5px;line-height:1.3;max-width:440px;width:calc(100% - 16px)}' +
      '.d{width:10px;height:10px;border-radius:50%;background:#FFC83D;flex:none;animation:p 1.6s infinite}@keyframes p{50%{opacity:.35}}' +
      '.t{flex:1;min-width:0}.t b{display:block}.t span{display:block;color:#C9D4E3;font-size:12px}' +
      'button{font:inherit;font-size:13px;font-weight:700;border:0;border-radius:16px;background:#FFC83D;color:#0F2A4A;padding:7px 12px;min-height:34px;cursor:pointer;flex:none}</style>' +
      '<div class="m" role="status"><i class="d"></i><span class="t"><b>Daftr is mapping this site</b><span id="s"></span></span><button id="x" type="button">Stop</button></div>';
    R.getElementById('x').addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); stop(true); });
    (document.body || document.documentElement).appendChild(host); place(); return R;
  }
  function place() { if (!host) return; if (!VV || VV.width * (VV.scale || 1) >= 900) {   // a phone's screen, even on a page wider than the phone
    host.style.left = 'auto'; host.style.right = '0'; host.style.width = '440px'; host.style.transform = ''; return; }
    var sc = VV.scale || 1; host.style.width = Math.round(VV.width * sc) + 'px'; host.style.transform = sc !== 1 ? 'scale(' + (1 / sc) + ')' : ''; host.style.left = VV.offsetLeft + 'px'; host.style.top = VV.offsetTop + 'px'; }
  if (VV) { VV.addEventListener('resize', function () { requestAnimationFrame(place); }); VV.addEventListener('scroll', function () { requestAnimationFrame(place); }); }
  function line(t) { var s = strip().getElementById('s'); if (s) s.textContent = t; }
  function tell() { var m = Math.max(0, Math.ceil((until - Date.now()) / 60000)), n = (SS.get('daftrMapN') || 0) + sent; line(n + (n === 1 ? ' page' : ' pages') + ' mapped on this tab · ' + m + ' min left. Browse every page; never press Save.'); }
  function stop(ask) {
    stopped = true; clearInterval(timer); LS.set({ t: Date.now(), mgr: 1, on: 0 }); if (host) host.remove(); host = null;
    if (ask) T.srv('pmapOff', {}).catch(function () {});
  }
  /* ---------- the pages ---------- */
  var last = '';
  function send() {
    if (stopped || !until) return; if (Date.now() > until) return stop(false);
    var docs = [{ D: document, f: '' }];
    [].forEach.call(document.querySelectorAll('iframe,frame'), function (fr, i) { try { var d = fr.contentDocument; if (d && d.body && d.location.host === location.host && d.body.innerHTML.length > 50) docs.push({ D: d, f: fr.name || fr.id || 'frame' + i, p: d.location.pathname }); } catch (e) {} });
    docs.forEach(function (x) {
      var M; try { M = snap(x.D); } catch (e) { return; }
      var shape = JSON.stringify([M.fields.map(function (f) { return f.k + f.n + (f.o ? f.o.length : ''); }), M.buttons.map(function (b) { return b.t; }), M.links.map(function (l) { return l.t; }), M.tables.map(function (t) { return t.h.join(); }), M.headings]);
      var path = x.p || location.pathname, sig = hash(path + '|' + x.f + '|' + shape), done = SS.get('daftrMapSig') || [];
      if (done.indexOf(sig) >= 0) return; done.push(sig); SS.set('daftrMapSig', done.slice(-300));
      var V = SS.get('daftrMapVia'), via = V && Date.now() - V.at < 60000 ? V : null;
      M.from = via ? via.from : scrub(keys(document.referrer).path || ''); if (via) M.via = via.t; M.q = keys(location.href).q; M.title = scrub(x.D.title); M.w = window.innerWidth;
      T.srv('pmap', { host: location.hostname, path: path, frame: x.f, title: scrub(x.D.title || ''), sig: sig, map: M }).then(function (r) {
        if (r && r.off) return stop(false); if (r && r.ok) { sent++; tell(); }
      }).catch(function () {});
    });
  }
  var mo = null, deb = 0;
  function watch() {
    document.addEventListener('click', function (e) { var b = e.target && e.target.closest && e.target.closest('a,button,input[type=submit],input[type=button],input[type=image],[onclick],[role=button]'); if (!b || (host && host.contains(b))) return;
      SS.set('daftrMapVia', { t: scrub(b.textContent || b.value || b.title || b.getAttribute('aria-label') || '').slice(0, 80), from: location.pathname, at: Date.now() }); }, true);
    document.addEventListener('change', function (e) { var el = e.target; if (el && el.tagName === 'SELECT') SS.set('daftrMapVia', { t: 'chose in ' + (labelOf(el, document) || el.name || 'a list'), from: location.pathname, at: Date.now() }); }, true);
    if (window.MutationObserver) { mo = new MutationObserver(function (L) { if (L.every(function (m) { return host && host.contains(m.target); })) return; clearTimeout(deb); deb = setTimeout(send, 1500); }); mo.observe(document.documentElement, { childList: true, subtree: true }); }
    window.addEventListener('pagehide', function () { SS.set('daftrMapN', (SS.get('daftrMapN') || 0) + sent); sent = 0; });
  }
  function start(r) {
    until = Number(r.until) || 0; if (!until || Date.now() > until) return; stopped = false;
    LS.set({ t: Date.now(), mgr: 1, on: 1, until: until }); tell(); timer = setInterval(function () { if (Date.now() > until) stop(false); else { tell(); if (!host || !host.isConnected) { host = null; tell(); } } }, 20000);
    watch(); setTimeout(send, 900);
  }
  /* is mapping on? staff (not allowed) are asked again only after 12 hours; him, at most every 20 seconds */
  function check() {
    var c = LS.get(), now = Date.now();
    if (c && c.mgr === 0 && now - c.t < 43200000) return;
    if (c && c.on && c.until > now && now - c.t < 120000) return start(c);
    if (c && c.mgr && !c.on && now - c.t < 20000) return;
    T.srv('pmapq', {}).then(function (r) { if (!r) return; LS.set({ t: Date.now(), mgr: r.mgr ? 1 : 0, on: r.on ? 1 : 0, until: r.until || 0 }); if (r.on) start(r); }).catch(function () {});
  }
  window.__daftrMapStart = function () { return T.srv('pmapOn', {}).then(function (r) { if (r && r.on) { SS.set('daftrMapSig', []); start(r); } return r; }); };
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
    srv: function (op, b) { return C('pnl', { body: Object.assign({}, b || {}, { op: op }) }).then(function (r) {
      if (!r || (!r.r && !r.err)) throw new Error(need); if (r.err) throw new Error(r.err); if (r.r.ok === false) throw new Error(r.r.error || 'Daftr could not answer.'); return r.r; }); },
    paper: function (app) { return C('paper', { app: app }).then(function (r) { if (!r || (!r.fill && !r.err)) throw new Error(need); if (r.err) throw new Error(r.err); return r.fill; }); },
    open: function (go, args) { C('todaftr', { go: go, args: args || {} }); }
  };
  daftrPanel(T); if (typeof daftrMap === 'function') daftrMap(T);   // 27.1.0 Map this portal
})();
