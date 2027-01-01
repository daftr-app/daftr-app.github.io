/* the Daftr reader, in the Daftr app */
window.__daftrRd = function daftrRd(DA, VER, API, KEY, TID, EXT, OPT) {
  OPT = OPT || {};
  var host = location.hostname, isJS = host === 'jansugam.jk.gov.in', isRP = host === 'revenue.jk.gov.in', isAA = host === 'aas.jk.gov.in', isRC = host === 'rccms.jk.gov.in', PORTAL = isJS ? 'JanSugam' : isAA ? 'Auto Appeal' : isRC ? 'RCCMS' : 'Revenue Plus', KIND = OPT.kind === 'year' ? 'year' : 'daily';
  var BTN = OPT.app ? 'Daftr reader' : EXT ? 'the Daftr reader button' : 'the Daftr reader bookmark';   // 29.10.1 the app's own button
  if (!isJS && !isRP && !isAA && !isRC) { alert('Open JanSugam, Revenue Plus, RCCMS or the Auto Appeal System, log in with the office login, then click ' + BTN + ' again.'); return; }
  if (window.__drd) return; window.__drd = 1;
  var DO = DA.replace(/^(https?:\/\/[^/]+).*$/, '$1'), box = document.createElement('div');
  box.id = 'daftr-rd'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Daftr reader');
  box.style.cssText = 'position:fixed;z-index:2147483647;right:24px;top:72px;width:400px;max-width:calc(100vw - 48px);max-height:calc(100vh - 96px);overflow:auto;background:#fff;color:#14202E;border-radius:12px;box-shadow:0 12px 32px rgba(15,42,74,.28);padding:20px;font:15px/1.45 Inter,system-ui,Segoe UI,sans-serif;text-align:left';
  [['display', 'block'], ['visibility', 'visible'], ['opacity', '1'], ['position', 'fixed'], ['z-index', '2147483647']].forEach(function (p) { box.style.setProperty(p[0], p[1], 'important'); });   // a portal's own style cannot hide it
  document.body.appendChild(box);
  var el = function (tag, css, txt) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
  var stop = false, done = false;
  /* 26.0.5: in the Daftr app the reader tells the app its progress itself (the top line and the phone's notice), and
   * puts its box back if the portal's page takes it away (seen on Revenue Plus on a phone). Why the box went is kept
   * with the reading (box), to see later. */
  var APP = !!(OPT.app && window.__daftrCall), shut = false, gone = 0, pq = null, pt = 0, ptm = 0;
  if (APP) window.__daftrRdDirect = 1;
  /* 29.10.1 (his words 22 Dec 2026, 12:19 AM: "There is a session timing of 30 minutes on jansugam. It automatically logs out
   * after that"): a reading ends with its page. While one runs in the app this tab keeps a mark; the next page of the tab
   * (JanSugam's login after its logout, or any other) finds the mark and tells the app the reading stopped (portal.js),
   * so the app is not left "reading" with the portal shut out. Every end of a reading takes the mark away (bye). */
  if (APP) try { sessionStorage.setItem('daftrRdOn', JSON.stringify({ t: Date.now(), p: PORTAL, k: KIND })); } catch (x) {}
  var keep = function () { if (shut || box.isConnected) return; gone++; try { ((gone > 1 ? null : document.body) || document.documentElement).appendChild(box); } catch (x) {} };
  var kt = setInterval(function () { if (shut) clearInterval(kt); else keep(); }, 1000);
  /* 26.0.6: a portal page wider than the phone (Revenue Plus) makes the page's frame wider than the screen, and a box
   * fixed to its right edge sits off the screen. In the app the box is kept on the part of the page the person sees. */
  var VV = APP && window.visualViewport, pf = 0;
  var place = function () { pf = 0; if (!VV) return; try {
    var sc = VV.scale > 0 && isFinite(VV.scale) ? VV.scale : 1, W = VV.width * sc, H = VV.height * sc, w = Math.max(220, Math.min(400, W - 48)), st = box.style;
    st.boxSizing = 'border-box'; st.width = w + 'px'; st.maxWidth = 'none'; st.maxHeight = Math.max(160, H - 96) + 'px'; st.right = 'auto';
    st.transformOrigin = '0 0'; st.transform = Math.abs(sc - 1) < 0.01 ? 'none' : 'scale(' + (1 / sc) + ')';
    st.left = Math.round(VV.offsetLeft + VV.width - (w + 24) / sc) + 'px'; st.top = Math.round(VV.offsetTop + 72 / sc) + 'px'; } catch (x) {} };
  var soonPlace = function () { if (!pf) pf = window.requestAnimationFrame ? window.requestAnimationFrame(place) : setTimeout(place, 16); };
  if (VV) { VV.addEventListener('resize', soonPlace); VV.addEventListener('scroll', soonPlace); window.addEventListener('scroll', soonPlace, true); place(); }
  var tell = function (t, l, end) { if (!APP) return; pq = { t: String(t || ''), l: String(l || '').slice(0, 300), end: end ? 'end' : '' };
    var go = function () { ptm = 0; if (!pq) return; pt = Date.now(); var m = pq; pq = null; try { window.__daftrCall('progress', m); } catch (x) {} };
    if (end) { if (ptm) clearTimeout(ptm); return go(); } if (!ptm) ptm = setTimeout(go, Math.max(0, 1000 - (Date.now() - pt))); };
  var boxNow = function () { try { var r = box.getBoundingClientRect(), cs = getComputedStyle(box), c = box.isConnected, x = Math.max(0, Math.min(innerWidth - 1, r.left + r.width / 2)), y = Math.max(0, Math.min(innerHeight - 1, r.top + 8)), at = c && r.width ? document.elementFromPoint(x, y) : null, mine = !!at && (at === box || box.contains(at));
    return { conn: c, gone: gone, in: box.parentNode ? box.parentNode.nodeName : '', r: [r.left, r.top, r.width, r.height].map(Math.round), d: cs.display, v: cs.visibility, o: cs.opacity, pos: cs.position, seen: mine,
      over: at && !mine ? (at.nodeName + (at.id ? '#' + at.id : '') + (typeof at.className === 'string' && at.className ? '.' + at.className.trim().split(/\s+/)[0] : '')).slice(0, 60) : '', vw: innerWidth, vh: innerHeight, app: APP ? 1 : 0,
      vv: VV ? [VV.offsetLeft, VV.offsetTop, VV.width, VV.height].map(Math.round).concat([Math.round(VV.scale * 100) / 100]) : null,
      shown: VV ? r.right > VV.offsetLeft && r.left < VV.offsetLeft + VV.width && r.bottom > VV.offsetTop && r.top < VV.offsetTop + VV.height : null }; } catch (x) { return { err: String(x).slice(0, 100) }; } };
  /* the box: A reading, B Read OK, C Mismatch, D Stopped halfway, E Page changed, F Reader out of date */
  function say(title, line, pct, end, btn2) {
    keep(); tell(title, line, end); place();
    box.textContent = '';
    var hd = el('div', 'display:flex;align-items:center;gap:10px;margin-bottom:12px'), lg = el('b', 'width:32px;height:32px;border-radius:8px;background:#0F2A4A;color:#E9B872;display:flex;align-items:center;justify-content:center;font-weight:700', 'D');
    hd.appendChild(lg); hd.appendChild(el('b', 'font-size:16px', 'Daftr reader: ' + PORTAL + (KIND === 'year' ? ', this year' : ''))); box.appendChild(hd);
    var col = { err: '#B91C1C', ok: '#15803D', warn: '#B45309' }[end] || '';
    box.appendChild(el('div', 'font-weight:600;margin-bottom:6px' + (col ? ';color:' + col : ''), title));
    if (pct != null) { var bar = el('div', 'height:10px;background:#EEF1F5;border-radius:5px;overflow:hidden;margin:10px 0'); bar.appendChild(el('div', 'height:10px;background:#1D4E89;width:' + Math.max(3, Math.min(100, pct)) + '%')); box.appendChild(bar); }
    if (line) box.appendChild(el('div', 'font-size:14px;color:#475569;white-space:pre-line', line));
    if (btn2) { var b2 = el('button', 'margin-top:14px;width:100%;min-height:44px;font:inherit;font-weight:600;border-radius:8px;cursor:pointer;border:none;background:#0F2A4A;color:#fff', btn2[0]); b2.onclick = btn2[1]; box.appendChild(b2); }
    var b = el('button', 'margin-top:10px;width:100%;min-height:44px;font:inherit;font-weight:600;border-radius:8px;cursor:pointer;' + (end && !btn2 ? 'border:none;background:#0F2A4A;color:#fff' : 'border:1px solid #DCE2EA;background:#fff;color:#475569'), end ? 'Close' : 'Stop');
    b.onclick = function () { if (!end && !done) tell('Reading stopped', 'You pressed Stop.', 'warn');   // 26.0.6: the app's notice ends too
      stop = true; shut = true; bye(); box.remove(); window.__drd = 0; }; box.appendChild(b);
  }
  /* ---------- talking to Daftr: through the extension, or straight, or a small Daftr window (as the old button) ---------- */
  var how = EXT ? 'ext' : 'direct', rf = null, rq = 0, rp = {}, pw = null;
  if (EXT) window.addEventListener('message', function (e) { if (e.source === window && e.data && e.data.t === 'pend20x-r' && rp[e.data.id]) { rp[e.data.id](e.data); delete rp[e.data.id]; } });
  var chk = function (j) { if (!j || j.ok === false || j.error) { var er = new Error(String((j && j.error) || 'Daftr refused.')); er.daftr = 1; throw er; } return j; };
  var openW = function () { var w = 400, h = 230; try { pw = window.open(DA + 'app.html#pendk', 'daftr_pendk', 'popup=yes,width=' + w + ',height=' + h + ',left=' + Math.max(0, (screen.availWidth || 1200) - w - 24) + ',top=' + Math.max(0, (screen.availHeight || 800) - h - 64)); } catch (x) { pw = null; } return !!pw; };
  var bye = function () { try { sessionStorage.removeItem('daftrRdOn'); } catch (x) {} try { if (pw && !pw.closed) pw.postMessage({ t: 'pend20k-bye' }, DO); } catch (x) {} };
  var relay = function () { if (rf) return rf; rf = new Promise(function (res, rej) {
    var t = setTimeout(function () { rej(new Error('The small Daftr window did not open. Open the Daftr app on this computer once, then click again.')); }, 60000);
    window.addEventListener('message', function (e) { if (e.origin !== DO || !e.data || e.source !== pw) return; if (e.data.t === 'pend20k-ready') { clearTimeout(t); res(pw); } if (e.data.t === 'pend20k-r' && rp[e.data.id]) { rp[e.data.id](e.data); delete rp[e.data.id]; } }); }); return rf; };
  var call = function (body) { var b = Object.assign({ key: KEY, tid: TID, req_id: 'rd' + Date.now() + Math.random().toString(36).slice(2, 8) }, body);
    if (how === 'ext') return new Promise(function (res, rej) { var id = ++rq, t = setTimeout(function () { delete rp[id]; rej(new Error('The Daftr extension did not answer. Check the internet, then click the Daftr reader button again.')); }, 180000);
      rp[id] = function (m) { clearTimeout(t); if (m.err) { var er = new Error(m.err); er.daftr = 1; rej(er); } else { try { res(chk(m.r)); } catch (x) { rej(x); } } }; window.postMessage({ t: 'pend20x', id: id, body: body }, location.origin); });
    if (how === 'direct') return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(b) }).then(function (r) { return r.json(); }, function () { how = 'win'; return null; }).then(function (j) { if (how === 'win' && j === null) { if (!openW()) { var er = new Error('popup'); er.pop = 1; throw er; } return call(body); } return chk(j); });
    return relay().then(function (f) { return new Promise(function (res, rej) { var id = ++rq, t = setTimeout(function () { delete rp[id]; rej(new Error('Daftr did not answer. Check the internet, then click again.')); }, 180000);
      rp[id] = function (m) { clearTimeout(t); if (m.err) rej(new Error(m.err)); else { try { res(chk(m.r)); } catch (x) { rej(x); } } }; if (!f || f.closed) { delete rp[id]; clearTimeout(t); return rej(new Error('The small Daftr window was closed. Click again and leave that window open till it closes itself.')); } f.postMessage({ t: 'pend20k', id: id, body: b }, DO); }); }); };
  /* ---------- small tools ---------- */
  var pad = function (n) { return String(n).padStart(2, '0'); }, dmy = function (d) { return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear(); }, ymd = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, now = new Date(), STARTED = ymd(now) + ' ' + pad(now.getHours()) + ':' + pad(now.getMinutes()) + ':' + pad(now.getSeconds());
  var parse = function (t) { return new DOMParser().parseFromString(t, 'text/html'); }, txt = function (n) { return n ? String(n.textContent || '').replace(/\s+/g, ' ').trim() : ''; };
  var MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  var dt = function (s) { s = String(s || ''); var m = s.match(/(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4})/); if (m && MON[m[2].toLowerCase()]) return m[3] + '-' + pad(MON[m[2].toLowerCase()]) + '-' + pad(m[1]); m = s.match(/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/); return m ? m[3] + '-' + pad(m[2]) + '-' + pad(m[1]) : ''; };
  /* 29.11.0 Revenue Plus writes "Application Date / Resubmit Date" in one cell: the second date, when there is one */
  var rsub = function (s) { var p = String(s || '').split(/\s+\/\s*|\/\s+/), a = dt(p[0]), b = p.length > 1 ? dt(p[p.length - 1]) : ''; return b && b !== a ? b : ''; };
  var post = function (url, P) { var body = Array.isArray(P) ? new URLSearchParams(P.map(function (x) { return [x[0], x[1]]; })) : new URLSearchParams(P);
    return fetch(url, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() }).then(function (r) { if (!r.ok) throw new Error(PORTAL + ' answered ' + r.status); return r.text().then(function (t) { return { t: t, url: r.url }; }); }); };
  /** a form as the browser would send it (no button unless named) */
  var formList = function (form) { var o = []; if (!form) return o; [].forEach.call(form.elements, function (e) { if (!e.name || e.disabled) return; var t = String(e.type || '').toLowerCase();
    if (/^(submit|button|image|file|reset)$/.test(t)) return; if ((t === 'checkbox' || t === 'radio') && !e.checked) return;
    if (e.tagName === 'SELECT') { [].forEach.call(e.options, function (op, i) { if (op.selected || (!e.multiple && e.selectedIndex === i)) o.push([e.name, op.value]); }); return; }
    o.push([e.name, (t === 'checkbox' || t === 'radio') && !e.hasAttribute('value') ? 'on' : e.value]); }); return o; };
  var fset = function (L, k, v) { L = L.filter(function (x) { return x[0] !== k; }); if (v != null) L.push([k, v]); return L; };
  var STOP_LOGIN = function (doc) { var t = (txt(doc.querySelector('title')) + ' ' + txt(doc.body).slice(0, 600)).toLowerCase(); return /log ?in|sign in|captcha|session (has )?expired|parichay/.test(t) && !/logout|log out/.test(t); };
  /* the end of a reading: always logged, also when it stops */
  var errs = [];
  function finish(result, n, extra, title, line, end) { if (stop) { done = true; return Promise.resolve(); }   // 26.0.6: after Stop nothing more is saved or shown
    done = true; bye(); var d = Object.assign({ action: 'rd25KDone', portal: PORTAL, kind: KIND, result: result, n: n, errs: errs.slice(0, 40), ver: VER, started: STARTED, box: boxNow() }, extra || {});
    setTimeout(function () { if (!shut) { shut = true; clearInterval(kt); } }, 120000);
    say(title, line, null, end); window.__drd = 0;
    /* 27.1.1 the server adds what changed since the last read and today's last-day files */
    var p = call(d).then(function (r) { if (r && r.dl && !stop) say(title, line + '\n' + r.dl, null, end); return r; }).catch(function () {}); return p; }
  function stopped(where, why) { return finish('STOPPED', 0, { where: where, why: why }, 'Stopped halfway', why + (APP && KIND === 'year' ? '\nLog in again, then tap Daftr reader, Read this year (once): it goes on from where it stopped. What was read is kept.' : '\nLog in again if needed, open the same page, then ' + (APP ? 'tap ' : 'click ') + BTN + ' again: it continues where it stopped.'), 'warn'); }
  /* 29.10.1 JanSugam's own page counts its 30 minutes from when it opened, then shows "Session expired please login again" and
   * opens its login half a second later, which ends the reader with the page. Daftr leaves that timer as it is: it sees the
   * message, saves the reading as stopped halfway (the year's finished parts and every application read stay) and says so. */
  if (isJS) { var sx = function () { if (done || stop) return true; if ([].some.call(document.querySelectorAll('.blockMsg,.blockUI'), function (m) { return /session\s+(?:has\s+)?expired/i.test(txt(m)); })) { stopped('session', 'JanSugam logged you out: its page allows 30 minutes.'); return true; } return false; };
    try { var sxo = new MutationObserver(function () { if (sx()) sxo.disconnect(); }); sxo.observe(document.body, { childList: true }); } catch (x) {} }
  function changed(where) { return finish('CHANGED', 0, { where: where, why: 'Page not as expected: ' + where }, 'This page has changed', PORTAL + ' shows a page Daftr does not know (' + where + '). Daftr stopped and saved nothing wrong.\nTell the Tehsildar: Daftr needs an update.', 'err'); }
  function fail(m) { if (stop) return; bye(); say('Not sent', m, null, 'err'); window.__drd = 0; }
  var atHm = function () { var a = new Date(); return (a.getHours() % 12 || 12) + ':' + pad(a.getMinutes()) + (a.getHours() < 12 ? ' AM' : ' PM'); };

  (async function () {
    say('Connecting to Daftr', 'Keep this tab open.', 2);
    var S;
    try { S = await call({ action: 'rd25KStart', portal: PORTAL, kind: KIND }); }
    catch (e) { if (e.daftr || !e.pop) return fail(String(e.message || e));
      S = await new Promise(function (res) { say('One more click', 'The browser held back the small Daftr window.', null, null, ['Send to Daftr', function () { if (!openW()) { fail('The browser stopped the Daftr window. Allow pop-ups for this site (icon at the right of the address bar), then click again.'); return res(null); } say('Connecting to Daftr', 'A small Daftr window opens and closes by itself. Keep this tab open.', 2); call({ action: 'rd25KStart', portal: PORTAL, kind: KIND }).then(res, function (x) { fail(x.message); res(null); }); }]); });
      if (!S) return; }
    /* F: the extension is older than Daftr's reader */
    var vv = String(VER).replace(/^ext-/, ''); if (EXT && S.ext && vv.split('.').map(Number).join('.') !== '' && cmpV(vv, S.ext) < 0) { bye(); window.__drd = 0; return say('This reader is out of date', 'Daftr has a new reader (' + S.ext + '). Nothing was read.\nIn Daftr on this computer: Me, Portal readings, Update the reader. Then click the Daftr reader button again.', null, 'err'); }
    if (S.started) STARTED = S.started;
    if (isJS) await jansugam(S); else if (isAA) await autoappeal(S); else if (isRC) await rccms(S); else await revplus(S);
  })().catch(function (e) { if (!done) fail(String(e && e.message || e)); });
  function cmpV(a, b) { a = String(a).split('.').map(Number); b = String(b).split('.').map(Number); for (var i = 0; i < 3; i++) { if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) < (b[i] || 0) ? -1 : 1; } return 0; }

  /* ================= JanSugam ================= */
  async function jansugam(S) {
    var H = document.documentElement.innerHTML, tok = (H.match(/OWASP_CSRFTOKEN["'=\s]*(?:value=["'])?([A-Z0-9]{4}(?:-[A-Z0-9]{4}){7})/) || [])[1];
    if (!tok) return stopped('JanSugam login', 'Your JanSugam login has ended.');
    var W = window, D = document, ONINBOX = KIND === 'daily' && /approval(Service|Application)List/i.test(location.pathname);
    /* 29.8.2 (his screenshot 21 Dec 2026, 12:24 PM: "Cannot read properties of null (reading 'options')" on the phone): JanSugam's page on
     * the phone has the task box (and maybe others) with a name but no id. Every box is found by its id, else by its name. */
    var byIN = function (doc, k) { return doc.getElementById(k) || doc.querySelector('[name="' + k + '"]'); }, SLQ = '#serviceList option, select[name="spdv_service_name"] option';
    if (!((D.getElementById('serviceList') || D.querySelector('select[name="spdv_service_name"]')) && D.forms.serviceListForm && W.SpeServiceProcessFlowService)) { bye(); window.__drd = 0; return say('Open Sent Applications first', 'On JanSugam: Message Box, then Sent Applications. Then click ' + BTN + ' there.', null, 'warn'); }
    var tk = (D.querySelector('input[name="OWASP_CSRFTOKEN"]') || {}).value || tok, uid = (H.match(/var userId\s*=\s*"(\d+)"/) || [])[1];
    if (!uid) return changed('Sent Applications: no user');
    var gone = function (doc) { return !doc.querySelector('input[name="OWASP_CSRFTOKEN"]') && STOP_LOGIN(doc); };
    /* 29.13.0 Remarks and reports (his FREEZE 22 Dec 2026): each new step of a file whose history is read: its page once, its remark, and
     * whether its report PDF is attached, for the office order's checks. Steps Daftr has are skipped; at most 300 pages a run, daily read
     * only. The same reading as the panel's (app/panel.js history, pairsOf, rmkOf, pdfOn), kept here because this code runs alone. */
    var RR = { on: KIND === 'daily', have: {}, n: 0, max: 300, B: [] };
    var rrSD = /showSubmittedDetails\(\s*'?([^,'"]*)'?\s*,\s*'?(\d+)'?\s*,\s*'?([^,'"]*)'?\s*,\s*'?([^,'"]*)'?\s*,\s*'([^']*)'/;
    var rrTok = function (doc, id) { var e = doc.getElementById(id), m = e && String(e.value || '').match(/OWASP_CSRFTOKEN=([^&\s]+)/); return m ? m[1] : tk; };
    var rrPairs = function (q) { var P = []; String(q).split('&').forEach(function (x) { var i = x.indexOf('='), k = (i < 0 ? x : x.slice(0, i)).trim(), v = i < 0 ? '' : x.slice(i + 1); try { v = decodeURIComponent(v.replace(/\+/g, ' ')); } catch (e) {} if (k && k !== 'OWASP_CSRFTOKEN') P.push([k, v]); }); P.push(['OWASP_CSRFTOKEN', tk]); return P; };
    var rrLink = function (doc, m) { var lt = String((byIN(doc, 'loggedTaskId') || {}).value || ''), t0 = String(m[5]).split('=')[0];
      return { u: 'officialFieldView.do', p: [['token', t0], ['spdiApplCurrentProcessId', m[1]], ['spdiServiceId', m[4]], ['OWASP_CSRFTOKEN', rrTok(doc, 'showSubmittedDetailsToken')], ['loggedTaskId', lt]] }; };
    var rrSteps = function (d) { var H = []; [].forEach.call(d.querySelectorAll('table'), function (tb) { var hd = txt(tb.querySelector('thead') || tb.rows[0]); if (!/task name/i.test(hd)) return;
      [].forEach.call(tb.querySelectorAll('tbody tr'), function (tr) { var c = tr.querySelectorAll('td'); if (c.length < 5) return; var na = function (x) { return /^na$/i.test(x) ? '' : x; }, html = tr.innerHTML.replace(/&amp;/g, '&');
        var ofv = (html.match(/officialFieldView\.do\?([^'"<>\s]+)/) || [])[1] || '', go = ofv && /=[^&]/.test(ofv) ? { u: 'officialFieldView.do', p: rrPairs(ofv) } : null, a0 = tr.querySelector('[onclick*="showSubmittedDetails"]'), m = a0 ? String(a0.getAttribute('onclick') || '').match(rrSD) : null;
        if (m && m[2] !== '1') go = rrLink(d, m); H.push({ t: txt(c[0]), u: txt(c[1]).replace(/\s*designation\s*:.*$/i, ''), p: na(txt(c[3])), a: txt(c[4]), go: go }); }); });
      return H; };
    var rrKV = function (doc) { var o = {}, put = function (k, v) { k = String(k || '').replace(/[:*]/g, '').replace(/\s+/g, ' ').trim(); v = String(v || '').trim(); if (k && v && k.length < 120 && !(k in o)) o[k] = v; };
      [].forEach.call(doc.querySelectorAll('.trow'), function (r) { var l = r.querySelector('label.lbl'), c = r.querySelector('.cont'); if (l && c) { put(txt(l), txt(c)); return; } var T = r.querySelectorAll('.tdata'); for (var i = 0; i + 1 < T.length; i += 2) put(txt(T[i]), txt(T[i + 1])); });
      [].forEach.call(doc.querySelectorAll('tr'), function (tr) { var c = tr.querySelectorAll('td,th'); if (c.length === 2 || c.length === 4) for (var i = 0; i + 1 < c.length; i += 2) put(txt(c[i]), txt(c[i + 1])); });
      [].forEach.call(doc.querySelectorAll('label,.lbl,.label,dt'), function (l) { var t = txt(l); if (l.tagName !== 'DT' && !/:\s*\*?\s*$/.test(t)) return; var n = l.nextElementSibling; if (n && !n.querySelector('label,.lbl,.tdata,.trow')) put(t, txt(n)); });
      return o; };
    var rrTRIV = /^(?:sir\b[\s,.]*)?(?:the\s+)?(?:report\s+(?:is\s+|has\s+been\s+)?(?:submitted|uploaded|attached|enclosed|sent|placed|furnished)(?:\s+(?:as|in)\s+(?:a\s+)?pdf)?(?:\s+herewith)?(?:\s+for\s+(?:kind\s+)?(?:perusal|necessary\s+action))?|submitted|uploaded|attached|enclosed|forwarded|done|ok|okay|seen|process(?:ed)?|as\s+above|for\s+necessary\s+action(?:\s+under\s+rules)?)\s*[.!]*$/i;
    var rrNO = /^(?:view|download|click here|na|n\/a|nil|none|-+|\.+|select|please select)$|\.(?:pdf|jpe?g|png)$/i;
    var rrRmk = function (o) { var rep = [], rem = '', K = Object.keys(o);
      K.forEach(function (k) { var v = String(o[k] || '').replace(/\s+/g, ' ').trim(); if (!v || rrNO.test(v)) return;
        if (/\breport\b/i.test(k) && !/upload|details|additional|pdf|image|format|select|status|whether|report\s+by\b|report\s*(?:no|number|date|dated)\b/i.test(k) && !/^(?:sho|naib tehsildar|patwari) concerned$/i.test(v)) { if (rep.indexOf(v) < 0) rep.push(v); }
        else if (!rem && /^remarks?$/i.test(k)) rem = v; });
      if (!rep.length) { if (rem) return rem; for (var i = 0; i < K.length; i++) if (/remark|report|observation|finding|comment/i.test(K[i]) && !/upload|details|additional|pdf|image|format|select/i.test(K[i]) && !rrNO.test(String(o[K[i]]).trim())) return String(o[K[i]]).replace(/\s+/g, ' ').trim(); return ''; }
      var all = rem && !rep.some(function (r) { return r.indexOf(rem) >= 0; }) ? rep.concat([rem]) : rep, real = all.filter(function (x) { return !rrTRIV.test(x); }), L = real.length ? real : all.slice(0, 1);
      return L.length === 1 ? L[0] : L.map(function (x) { return /[.!?]$/.test(x) ? x : x + '.'; }).join(' '); };
    var rrPdf = function (doc) { var lab = null; [].some.call(doc.querySelectorAll('label,.lbl,td,th'), function (l) { var t = txt(l); if (t.length < 60 && /^\s*upload\s*report|report\s*\(\s*pdf/i.test(t)) { lab = l; return true; } return false; });
      if (!lab) return ''; var row = lab.closest('.trow,tr') || lab.parentNode; return row && row.querySelector('[onclick*="viewUploadedDoc"],a[href*="viewUploadedDoc"],a[href$=".pdf"]') ? 1 : 0; };
    var rrFlush = async function () { if (!RR.B.length) return; var b = RR.B; RR.B = []; try { await call({ action: 'rr29KRead', apps: b }); } catch (e) { if (/unknown action/i.test(e.message)) RR.on = false; else errs.push('Remarks of the steps: ' + e.message); } };
    /** one file's new steps; 'gone' when the JanSugam login ended, 'net' when the internet dropped */
    var rrRead = async function (ref, dd) { if (!RR.on || RR.n >= RR.max) return ''; var H = rrSteps(dd), have = RR.have[ref] || [], L = [];
      for (var i = 0; i < H.length && L.length < 12 && RR.n < RR.max; i++) { var x = H[i]; if (!x.go || !x.p || have.indexOf(i) >= 0) continue;
        try { var dk = parse((await post(x.go.u, x.go.p)).t); if (gone(dk)) return 'gone'; RR.n++; L.push({ i: i, stage: x.t, who: x.u, at: x.p, act: x.a, text: rrRmk(rrKV(dk)), pdf: rrPdf(dk) }); }
        catch (e) { if (/Failed to fetch|NetworkError/i.test(e.message)) return 'net'; }
        await sleep(120); }
      if (L.length) RR.B.push({ app: ref, steps: L }); return ''; };   // sent after the histories they belong to (rrFlush follows each flush)
    var dwr = function (fn, a, b) { return new Promise(function (res) { var t = setTimeout(function () { res(null); }, 30000); try { W.SpeServiceProcessFlowService[fn](a, b, { callback: function (d) { clearTimeout(t); res(d || []); }, errorHandler: function () { clearTimeout(t); res(null); } }); } catch (e) { clearTimeout(t); res(null); } }); };
    /* ----- 1. the inbox: new applications waiting for the Tehsildar's marking (daily only) ----- */
    var inbox = { left: [], sign: 0, other: 0 }, groups = [];
    /* 25.3.3 the inbox is read only on the Inbox page itself (fetched from Sent Applications it came back empty or broken).
     * From Sent Applications the extension reads, then opens the Inbox and carries on there by itself. */
    if (KIND === 'daily' && ONINBOX && !OPT.noInbox) {
      say('Reading the JanSugam inbox', 'New applications waiting for marking', 3);
      /* 25.3.2 clicked on the Inbox page itself: the page in front is the inbox (its own service list and form) */
      try { var ib = ONINBOX ? { t: H } : await post('approvalServiceList.do', { OWASP_CSRFTOKEN: tk }), idoc = ONINBOX ? D : parse(ib.t); if (gone(idoc)) return stopped('inbox', 'Your JanSugam login has ended.');
        var opts = function (doc) { var A = doc.querySelectorAll('#serviceList option'); if (!A.length) A = doc.querySelectorAll('select[name="spdv_service_name"] option'); return [].filter.call(A, function (o) { return o.value && o.value !== '-1'; }); };
        var IF = idoc.forms.serviceListForm, IS = opts(idoc);
        /* 25.3.2 the Inbox page, fetched in the background, may come without its service list (or its form): then the open Sent
         * Applications page's own list is used; both carry the same service values */
        if (!IS.length) { try { var g = await fetch('approvalServiceList.do', { credentials: 'include' }).then(function (x) { return x.text(); }), gd = parse(g); if (!gone(gd) && opts(gd).length) { idoc = gd; IF = gd.forms.serviceListForm || IF; IS = opts(gd); inbox.src = 'get'; } } catch (e) {} }
        if (!IS.length) { IS = opts(D); inbox.src = 'sent'; }
        if (!IF) IF = D.forms.serviceListForm;
        inbox.diag = { n: IS.length, form: !!IF, len: String(ib.t || '').length, title: (idoc.title || '').slice(0, 60) };
        if (!IS.length || !IF) { errs.push('Inbox: JanSugam gave no service list'); }
        for (var i = 0; i < IS.length && !stop; i++) { var v = IS[i].value.split('-'), T = await dwr('getServiceReportInboxAllVersion', parseInt(v[1], 10), parseInt(uid, 10)); if (!T) { errs.push(txt(IS[i]) + ': inbox tasks could not be read'); continue; }
          inbox.svcs = (inbox.svcs || 0) + 1; inbox.tasks = (inbox.tasks || 0) + T.length;
          for (var j = 0; j < T.length; j++) { var t = T[j], tname = String(t[1] || '').trim(), mark = /^tehsildar$/i.test(tname); if (String(t[6]) === '15' || String(t[2]) === 'Y') continue;
            /* 25.3.1 as the Inbox page sends it: the chosen service and task in their own boxes, the report-list fields left out */
            var tval = [0, 2, 3, 4, 5, 6].map(function (q) { return t[q] == null ? 'null' : String(t[q]); }).join('-');
            var L = formList(IF).filter(function (x) { return ['reportTepId', 'applAttrString', 'officialAttrString', 'defaultAttrString', 'attrStringEdit', 'currentHold'].indexOf(x[0]) < 0; });
            L = fset(L, 'serviceList', IS[i].value); L = fset(L, 'taskIdBox', tval); L.push(['currentHold', 'C']); [['serviceId', v[0]], ['coverageLocationId', v[2]], ['serviceName', "''"], ['taskIdValue', String(t[0])], ['currentHoldStatus', 'C'], ['offSet', '0'], ['currentPage', '1'], ['fromDate', '01/01/2017'], ['toDate', dmy(new Date())], ['OWASP_CSRFTOKEN', tk]].forEach(function (x) { L = fset(L, x[0], x[1]); });
            var lp = await post('approvalApplicationList.do', L), ld = parse(lp.t); if (gone(ld)) return stopped('inbox', 'Your JanSugam login has ended.');
            var rows = [].map.call(ld.querySelectorAll('input[name="approvedApplication"]'), function (cb) { var tr = cb.closest('tr'), tx = txt(tr), ref = (tx.match(/[A-Z]{2,}-[A-Z]{2,}-[A-Z]+\/\d{4}\/\d+/) || [])[0] || '', rc = (tx.match(/Received On\s*:?\s*(\d{2}\/\d{2}\/\d{4})/i) || [])[1] || ''; return { id: cb.value, ref: ref, recv: rc }; }).filter(function (r) { return r.ref; });
            if (mark) inbox.seen = (inbox.seen || 0) + rows.length;
            if (!rows.length) continue;
            if (!mark) { if (/issuing/i.test(tname)) inbox.sign += rows.length; else inbox.other += rows.length; continue; }
            for (var k = 0; k < rows.length; k += 25) groups.push({ svc: v[0], sname: txt(IS[i]), task: String(t[0]), tname: tname, list: L, rows: rows.slice(k, k + 25) });
            rows.forEach(function (r) { inbox.left.push({ ref: r.ref, svc: txt(IS[i]), recv: dt(r.recv) }); }); } }
      } catch (e) { errs.push('Inbox: ' + e.message); }
    }
    /* ----- 2. Sent Applications with each history: today's 89 days, or the year in four parts ----- */
    var F = D.forms.serviceListForm, SV = [].filter.call(D.querySelectorAll('#serviceList option').length ? D.querySelectorAll('#serviceList option') : D.querySelectorAll(SLQ), function (o) { return o.value && o.value !== '-1'; }).map(function (o) { return { v: o.value, name: txt(o) }; });
    var OV = {}, set = function (id, v) { var e = byIN(D, id); if (e) e.value = v; OV[id] = v; };   // 29.8.2 by id or name; the same values go in the request itself
    var closed = {}, have = {}, SPOT = {}; (S.re || []).forEach(function (x) { SPOT[x] = 1; }); (S.closed || []).forEach(function (r) { closed[r] = 1; }); (S.have || []).forEach(function (r) { have[r] = 1; }); var NM = {}, form = { tried: 0, got: 0, nolink: 0 }; (S.nm || []).forEach(function (r) { NM[r] = 1; });
    var Y = Number(S.year) || now.getFullYear(), parts = KIND === 'year' ? [[new Date(Y, 0, 1), new Date(Y, 2, 31)], [new Date(Y, 3, 1), new Date(Y, 5, 30)], [new Date(Y, 6, 1), new Date(Y, 8, 30)], [new Date(Y, 9, 1), new Date(Math.min(Date.now(), new Date(Y, 11, 31).getTime()))]]
      : ONINBOX ? [] : [[(function () { var d = new Date(Date.now() - 89 * 864e5), m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(S.oldest || ''); if (m) { var o = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])); if (o < d) d = o; } return d; })(), new Date()]];   // 29.13.1 back to the oldest file open in Daftr
    /* 25.2.0 applications behind auto appeals that Daftr does not have yet: one more look back, only those numbers are read */
    var FETCH = {}, fl = KIND === 'daily' ? (S.fetch || []) : []; fl.forEach(function (x) { FETCH[x.ref] = 1; });
    if (fl.length && !ONINBOX) { var f0 = fl.map(function (x) { return x.from; }).filter(Boolean).sort()[0]; var fd = f0 ? new Date(f0 + 'T00:00:00') : new Date(now.getFullYear(), 0, 1); fd.setDate(fd.getDate() - 3); if (fd < new Date(Date.now() - 89 * 864e5)) parts.push([fd, new Date()]); }
    var steps85 = function (a, b) { var o = [], d1 = new Date(a.getFullYear(), a.getMonth(), a.getDate()), end = new Date(b.getFullYear(), b.getMonth(), b.getDate());
      while (d1 <= end) { var y1 = new Date(d1.getFullYear(), 11, 31), e1 = y1 < end ? y1 : end, days = Math.round((e1 - d1) / 864e5) + 1, k = Math.ceil(days / 85);
        for (var i1 = 0; i1 < k; i1++) o.push([new Date(d1.getFullYear(), d1.getMonth(), d1.getDate() + Math.floor(days * i1 / k)), new Date(d1.getFullYear(), d1.getMonth(), d1.getDate() + Math.floor(days * (i1 + 1) / k) - 1), 0]);
        d1 = new Date(e1.getFullYear(), e1.getMonth(), e1.getDate() + 1); } return o.reverse(); };
    var doneParts = S.done || [], listed = 0, gotHist = 0, skipped = 0, sentN = 0, complete = true, allRefs = [], svcs = [];
    for (var pi = 0; pi < parts.length && !stop; pi++) {
      if (KIND === 'year' && doneParts.indexOf(pi) >= 0) continue;
      if (parts[pi][0] > new Date()) { if (KIND === 'year') await call({ action: 'rd25KDone', portal: PORTAL, kind: 'year', result: 'OK', n: 0, chunk: pi, ver: VER, started: STARTED }).catch(function () {}); continue; }
      var isF = KIND === 'daily' && pi > 0, todo = [], pn = isF ? 'Files behind auto appeals. ' : KIND === 'year' ? 'Part ' + (pi + 1) + ' of 4 (' + dmy(parts[pi][0]).slice(0, 5) + ' to ' + dmy(parts[pi][1]).slice(0, 5) + '). ' : '';
      for (var si = 0; si < SV.length && !stop; si++) { var s = SV[si], sid = s.v.split('-')[0], base = s.v.split('-')[1];
        say(KIND === 'year' ? 'Reading this year' : 'Reading JanSugam', pn + 'Service ' + (si + 1) + ' of ' + SV.length + '\n' + s.name.replace(/^Application for (the )?Issuance of /i, ''), 5 + (pi * 95 / parts.length) + 30 / parts.length * si / SV.length);
        var TT = await dwr('getAssignedTask', parseInt(base, 10), parseInt(uid, 10)); if (!TT && si === 0 && pi === 0) return finish('STOPPED', 0, { where: 'tasks', why: 'JanSugam did not answer on this page' }, 'Reload this page first', 'JanSugam did not answer on this page. Press F5 on Sent Applications, then click ' + BTN + ' again.', 'warn');
        if (!TT) { errs.push(s.name + ': its tasks could not be read'); complete = false; continue; }
        var t0 = TT.filter(function (x) { return String(x[1]).trim().toLowerCase() === 'tehsildar'; })[0]; if (!t0) { if (pi === 0) svcs.push({ id: sid, name: s.name, n: 0 }); continue; }
        if (String(t0[2]) === 'Y') { errs.push(s.name + ': its Tehsildar task is a report list, not read'); complete = false; continue; }
        var tv = [0, 2, 3, 4, 5, 6, 7].map(function (j) { return t0[j] == null ? '' : String(t0[j]); }).join('-');
        var sl = D.getElementById('serviceList') || D.querySelector('select[name="spdv_service_name"]'), tb = byIN(D, 'taskIdBox'); OV = {}; if (sl) { sl.value = s.v; OV[sl.name || 'spdv_service_name'] = s.v; }
        if (tb && tb.options) { tb.options.length = 0; var op = D.createElement('option'); op.value = tv; op.text = String(t0[1]); tb.add(op); tb.value = tv; } else if (tb) tb.value = tv; OV.taskIdBox = tv;
        var tp = tv.split('-'); set('isTaskWithCallback', tp[4] || ''); set('taskType', tp[5] || ''); set('serviceId', sid); var ra = D.getElementById('actionTakenas1'); if (ra) ra.checked = true;
        /* 25.7.0 the list shows 50 a page: every page is read (offset 50 x page, as JanSugam's own page numbers do), and the count is checked
         * against JanSugam's own total; if pages do not give them all, the dates are halved until each part fits on its pages */
        var n = 0, ok = true, lost = false, seenL = {};
        var listRange = async function (fd, tdt, depth) {
          set('fromDate', dmy(fd)); set('toDate', dmy(tdt)); var got = 0, total = null, tpg = 1, mine = {};
          for (var p = 1; p <= tpg && p <= 200 && !stop; p++) { set('offSet', String((p - 1) * 50)); set('currentPage', String(p)); var body = {}; new FormData(F).forEach(function (v2, k2) { body[k2] = v2; }); Object.keys(OV).forEach(function (k3) { if (k3 in body || k3 === 'taskIdBox') body[k3] = OV[k3]; });
            var html; try { html = (await post('wfpapprovedApplicationList.do', body)).t; } catch (e) { errs.push(s.name + ': ' + e.message); ok = false; return; }
            var doc = parse(html); if (gone(doc)) { lost = true; return; }
            if (p === 1) { var mt = html.match(/var\s+totalNoOfRecord\s*=\s*'?(\d+)/), mp = html.match(/var\s+totalPages\s*=\s*'?(\d+)/); total = mt ? Number(mt[1]) : null; tpg = mp ? Math.max(1, Number(mp[1])) : 1; }
            var fresh = 0;
            [].forEach.call(doc.querySelectorAll('a[onclick*="viewDetail"]'), function (a) { var m = String(a.getAttribute('onclick')).match(/viewDetail\(\s*'(\d+)'\s*,\s*'[^']*'\s*,\s*'([^']+)'/); if (!m || mine[m[2]]) return; mine[m[2]] = 1; fresh++; got++; if (seenL[m[2]]) return; seenL[m[2]] = 1;
              var tr = a.closest('tr'), c = tr ? tr.querySelectorAll('td') : [], cb = doc.querySelector('input[name="' + m[1] + '"]');
              n++; todo.push({ id: m[1], ref: m[2], cb: cb ? cb.value : '', task: String(t0[0]), applied: c[2] ? txt(c[2]) : '', svc: sid, svc_name: s.name }); });
            await sleep(120); if (p > 1 && !fresh) break; }
          if (stop || lost) return;
          var short = total != null ? got < total : got > 0 && got % 50 === 0;   // no total on the page: a round 50, 100 ... may be cut
          if (short && depth < 7 && tdt - fd >= 864e5) { var mid = new Date(fd.getTime() + Math.floor((tdt - fd) / 2 / 864e5) * 864e5); await listRange(fd, mid, depth + 1); if (stop || lost) return; await listRange(new Date(mid.getTime() + 864e5), tdt, depth + 1); return; }
          if (short && total != null) { errs.push(s.name + ': JanSugam shows ' + total + ', only ' + got + ' could be listed (' + dmy(fd) + ' to ' + dmy(tdt) + ')'); ok = false; } };
        /* 29.14.1 (his 1 Jan 2027, 0 listed): JanSugam gives no list at all for more than 3 months, so a long look back goes in even steps of 85 days or less, never across a year's end */
        if (!parts[pi].w) parts[pi].w = KIND === 'year' ? [[parts[pi][0], parts[pi][1], 1]] : steps85(parts[pi][0], parts[pi][1]);
        for (var wi = 0; wi < parts[pi].w.length && !stop && !lost; wi++) { var wn = n; await listRange(parts[pi].w[wi][0], parts[pi].w[wi][1], 0); parts[pi].w[wi][2] = (parts[pi].w[wi][2] || 0) + (n - wn); }
        if (lost) return stopped('Sent Applications', 'Your JanSugam login has ended.');
        if (!ok) complete = false; if (pi === 0 || KIND === 'year') svcs.push({ id: sid, name: s.name, n: n }); }
      if (stop) return;
      /* 29.14.1 a step of a month or more without one file of any service was refused, not empty: said aloud, and nothing is closed on its strength */
      if (KIND === 'daily' && !isF) (parts[pi].w || []).forEach(function (w) { if (!w[2] && w[1] - w[0] > 28 * 864e5) { complete = false; errs.push('JanSugam gave no list for ' + dmy(w[0]) + ' to ' + dmy(w[1])); } });
      var seenR = {}; todo = todo.filter(function (x) { if (seenR[x.ref]) return false; seenR[x.ref] = 1; return isF ? !!FETCH[x.ref] : true; }); if (!isF) { listed += todo.length; todo.forEach(function (x) { allRefs.push(x.ref); }); }
      if (KIND === 'daily' && !isF) { var cl9 = todo.filter(function (x) { return closed[x.ref] && !have[x.ref]; }); for (var q9 = 0; q9 < 20 && cl9.length; q9++) SPOT[cl9.splice(Math.floor(Math.random() * cl9.length), 1)[0].ref] = 1; }   // 29.13.1 his plan: 20 finished files read again each day
      var need = todo.filter(function (x) { if (SPOT[x.ref]) return true; if (have[x.ref] || (closed[x.ref] && !(KIND === 'year' && !NM[x.ref]))) { skipped++; return false; } return true; }), batch = [];   // 25.8.0 the year read also fetches the applicant of a closed file Daftr has no name for
      if (RR.on && need.length) { try { var hv = await call({ action: 'rr29KHave', refs: need.map(function (x) { return x.ref; }) }); RR.have = (hv && hv.have) || {}; } catch (e) { RR.on = false; } }   // 29.13.0
      var flush = async function (last) { if (!batch.length && !last) return; var b = batch; batch = []; var r = await call({ action: 'rd25KJs', kind: KIND, part: last && KIND === 'daily' ? 0 : 1, apps: b, svcs: svcs, errs: last ? errs : [], complete: !!(last && KIND === 'daily' && complete && listed > 0), refs: last && KIND === 'daily' ? allRefs : [], from: ymd(parts[pi][0]), to: ymd(parts[pi][1]), inbox: null, ver: VER }); sentN += b.length; return r; };
      for (var j2 = 0; j2 < need.length && !stop; j2++) { var a = need[j2]; say(KIND === 'year' ? 'Reading this year' : 'Reading JanSugam', pn + 'Application ' + (j2 + 1) + ' of ' + need.length + (skipped ? ' (' + skipped + ' already in Daftr)' : '') + '\n' + a.ref, 5 + (pi * 95 / parts.length) + (30 + 60 * j2 / Math.max(1, need.length)) / parts.length);
        var PP = { OWASP_CSRFTOKEN: tk, sentAppFlag: 'Y', appId: a.id, loggedTaskId: a.task }; PP[a.id] = a.cb;
        try { var dd = parse((await post('viewApplicationDetailXML.do', PP)).t); if (gone(dd)) { await flush(false).catch(function () {}); return stopped('history ' + a.ref, 'Your JanSugam login has ended after ' + gotHist + ' histories.'); } var o = detail(dd);
          if (o.hist.length && (!o.name || !o.village) && !NM[a.ref]) await citizen(dd, o, form, tk, gone);   // 29.13.1 also when the village is missing   // 25.8.0 daily and year read
          if (!o.hist.length) { errs.push(a.ref + ': its history could not be read'); complete = false; } else { gotHist++; batch.push({ ref: a.ref, app_id: a.id, svc: a.svc, svc_name: a.svc_name, applied: o.applied || a.applied, due: o.due || '', hist: o.hist, name: o.name || '', father: o.father || '', mobile: o.mobile || '', village: o.village || '' });
            var rw = await rrRead(a.ref, dd); if (rw === 'gone') { await flush(false).catch(function () {}); await rrFlush(); return stopped('history ' + a.ref, 'Your JanSugam login has ended after ' + gotHist + ' histories.'); } } }
        catch (e) { errs.push(a.ref + ': ' + e.message); complete = false; if (/Failed to fetch|NetworkError/i.test(e.message)) { await flush(false).catch(function () {}); return stopped('history ' + a.ref, 'The internet dropped after ' + gotHist + ' histories.'); } }
        if (batch.length >= 60) { try { await flush(false); } catch (e) { return fail(e.message); } await rrFlush(); } await sleep(100); }
      if (stop) return;
      try { await flush(KIND === 'daily' && !isF); } catch (e) { return fail(e.message); }
      await rrFlush();   // 29.13.0 the steps' remarks
      if (KIND === 'year') await call({ action: 'rd25KDone', portal: PORTAL, kind: 'year', result: 'OK', n: todo.length, chunk: pi, ver: VER, started: STARTED }).catch(function () {});
    }
    /* ----- 3. the self-check: every application listed was read (or is already final in Daftr) ----- */
    var pend = null; try { var hd = parse((await post('home.do', { OWASP_CSRFTOKEN: tk })).t); [].forEach.call(hd.querySelectorAll('div,span,td'), function (x) { if (pend == null && /^pending applications$/i.test(txt(x))) { var nx = x.nextElementSibling || (x.parentElement && x.parentElement.nextElementSibling); var v2 = txt(nx).replace(/,/g, ''); if (/^\d+$/.test(v2)) pend = Number(v2);
      /* 29.13.1 the number is a link inside the same box (furtherDeatils): look up to 3 boxes out */
      for (var up = x.parentElement, k9 = 0; pend == null && up && k9 < 3; up = up.parentElement, k9++) { var nn = [].filter.call(up.querySelectorAll('a,span,div,h1,h2,h3,h4,b,strong'), function (y) { return /^[\d,]+$/.test(txt(y)); }); if (nn.length === 1) pend = Number(txt(nn[0]).replace(/,/g, '')); } } }); } catch (e) {}
    inbox.pending = pend;
    if (KIND === 'daily' && !listed && !ONINBOX) errs.push('Sent Applications showed no application: open Message Box, Sent Applications, then click again.');
    var okc = listed === gotHist + skipped && complete && (KIND !== 'daily' || listed > 0 || ONINBOX), check = { listed: listed, read: gotHist, skipped: skipped, errs: errs.length, portal_pending: pend, form: form, spot: Object.keys(SPOT).length };
    var result = okc ? 'OK' : 'MISMATCH', line = listed + ' listed on JanSugam, ' + gotHist + ' read now' + (skipped ? ', ' + skipped + ' already in Daftr' : '') + '.' + (errs.length ? '\n' + errs.length + ' could not be read: listed in Daftr.' : '') + (pend != null ? '\nJanSugam dashboard: ' + pend + ' pending.' : '') + (KIND === 'daily' && !OPT.noInbox && ONINBOX ? '\nInbox: ' + (inbox.svcs ? (inbox.left.length ? inbox.left.length + ' new for marking' : 'nothing waiting for marking') + ' (' + inbox.svcs + ' services read)' : 'could not be read') + '.' : '') + (KIND === 'daily' && !listed ? '\nNo application listed: was this the Sent Applications page?' : '');
    var CH = null; try { CH = JSON.parse(sessionStorage.getItem('daftrChain') || 'null'); sessionStorage.removeItem('daftrChain'); } catch (e) {} if (CH && Date.now() - CH.t > 15 * 60000) CH = null;
    if (ONINBOX && CH) line = CH.msg + '\nInbox: ' + (inbox.svcs ? (inbox.left.length ? inbox.left.length + ' new for marking' : 'nothing waiting for marking') : 'could not be read') + '.';
    else if (ONINBOX) line = 'Inbox only: Sent Applications not read (for the full read, click on Sent Applications).\nInbox: ' + (inbox.svcs ? (inbox.left.length ? inbox.left.length + ' new for marking' : 'nothing waiting for marking') + ' (' + inbox.svcs + ' services read)' : 'could not be read') + '.';
    /* ----- 4. forwarding the inbox to the Dealing Assistant (extension only) ----- */
    var fw = groups.reduce(function (a, g) { return a + g.rows.length; }, 0);
    if (KIND === 'year') { await finish(result, listed, { check: check, fin: 1 }, result === 'OK' ? 'This year read: OK' : 'This year read, with gaps', line + '\nThe figures are on Daftr: Online certificates, This year.', result === 'OK' ? 'ok' : 'warn'); return; }
    if (fw && EXT && !OPT.noFwd) {
      await call({ action: 'rd25KDone', portal: PORTAL, kind: ONINBOX ? 'inbox' : 'daily', result: result, n: listed, check: check, inbox: inbox, errs: errs.slice(0, 40), ver: VER, started: STARTED }).catch(function () {});
      try { sessionStorage.setItem('daftrFwd', JSON.stringify({ t: Date.now(), i: 0, step: 'open', remark: S.remark, groups: groups.map(function (g) { return { svc: g.svc, sname: g.sname, task: g.task, tname: g.tname, list: g.list, rows: g.rows }; }), log: [], msg: result === 'OK' ? 'Read OK. ' + line : 'Mismatch. ' + line, ver: VER })); } catch (e) { return fail('This browser would not keep the forwarding list: ' + e.message); }
      say('Forwarding ' + fw + ' new ' + (fw === 1 ? 'application' : 'applications'), 'To the Dealing Assistant, remark "' + S.remark + '".\nThe page changes a few times. Keep this tab open.', 95);
      bye(); done = true; await sleep(800); return window.postMessage({ t: 'daftr-fwd-go' }, location.origin);
    }
    var note = fw && !EXT ? '\n' + fw + ' new in the inbox: they are forwarded only from the Daftr reader button on the office computer.' : '';
    var chain = !ONINBOX && EXT && KIND === 'daily' && !OPT.noInbox && !OPT.noFwd && listed > 0;
    if (chain) { try { sessionStorage.setItem('daftrChain', JSON.stringify({ t: Date.now(), msg: (result === 'OK' ? 'Sent Applications read OK. ' : 'Sent Applications: mismatch. ') + line })); } catch (e) { chain = false; } }
    await finish(result, listed, ONINBOX ? { check: check, inbox: inbox, kind: 'inbox' } : { check: check }, result === 'OK' ? (ONINBOX ? 'Inbox read at ' : 'Read OK, sent to Daftr at ') + atHm() : 'Mismatch: sent to Daftr at ' + atHm(), line + note, result === 'OK' ? 'ok' : 'warn');
    if (chain) { say('Now the Inbox', 'Opening the Inbox to forward new applications to the Dealing Assistant. Keep this tab open.', 98);
      await sleep(1500); var ia = [].filter.call(document.querySelectorAll('a'), function (a) { return /^\s*inbox\s*$/i.test(txt(a)); })[0];
      if (ia) ia.click(); else { var f = document.createElement('form'); f.method = 'POST'; f.action = 'approvalServiceList.do'; var h = document.createElement('input'); h.type = 'hidden'; h.name = 'OWASP_CSRFTOKEN'; h.value = tk; f.appendChild(h); document.body.appendChild(f); f.submit(); } }
  }
  /* 25.6.5 the application form (viewCitizenApplication.do, the link on the application no. in the history): applicant,
   * parentage, mobile, village or address. Read once per open application; Daftr sends back the ones it already has (S.nm). */
  /* 25.7.0 form and tk are passed in: they live inside jansugam() (2.3.1 read them from here and every history failed) */
  /* 27.0.2 (found from the panel, 19 Dec): JanSugam's history carries no address for the application form. Its link calls
   * showSubmittedDetails(process, sno, application, service, token); sno 1 is the form, posted with the history page's own hidden
   * tokens. The old match caught the script's text "viewCitizenApplication.do?token=" with no token: every form came back empty. */
  var SDRE = /showSubmittedDetails\(\s*'?([^,'"]*)'?\s*,\s*'?(\d+)'?\s*,\s*'?([^,'"]*)'?\s*,\s*'?([^,'"]*)'?\s*,\s*'([^']*)'/;
  async function citizen(dd, o, form, tk, gone) { var h = dd.documentElement ? dd.documentElement.innerHTML : '', P2 = null, m = null;
    [].some.call(dd.querySelectorAll('[onclick*="showSubmittedDetails"]'), function (x) { var q = String(x.getAttribute('onclick') || '').match(SDRE); if (q && q[2] === '1') { m = q; return true; } return false; });
    if (m) { var g = function (id) { var e = dd.getElementById(id), q = e && String(e.value || '').match(/OWASP_CSRFTOKEN=([^&\s]+)/); return q ? q[1] : tk; };
      P2 = [['token', String(m[5]).split('=')[0]], ['paymentDataFlag', 'Y'], ['backBtnFlag', 'N'], ['serviceLinkFlag', 'Y'], ['OWASP_CSRFTOKEN', g('showSubmittedDetailsTokenSno')], ['loggedTaskId', String((dd.getElementById('loggedTaskId') || dd.querySelector('[name="loggedTaskId"]') || {}).value || '')]]; }
    else { var mm = h.replace(/&amp;/g, '&').match(/viewCitizenApplication\.do\?([^'"<>\s]+)/); if (mm && /=[^&]/.test(mm[1])) { P2 = []; mm[1].split('&').forEach(function (x) { var q = x.split('='); if (q[0] && q[0].trim() !== 'OWASP_CSRFTOKEN') P2.push([q[0].trim(), (q[1] || '').trim()]); }); P2.push(['OWASP_CSRFTOKEN', tk]); } }
    if (!P2) { form.nolink++; return; } form.tried++;
    try { var cd = parse((await post('viewCitizenApplication.do', P2)).t); if (gone(cd)) return; var c = cform(cd); ['name', 'father', 'mobile', 'village'].forEach(function (k) { if (c[k] && !o[k]) o[k] = c[k]; }); if (c.name) form.got++; else if (!form.miss) form.miss = (cd.title || '') + ' | ' + txt(cd.body).slice(0, 160); } catch (e) { form.err = (form.err || 0) + 1; if (!form.why) form.why = String(e && e.message || e).slice(0, 120); } await sleep(80); }
  function cform(doc) { var o = {}; [].forEach.call(doc.querySelectorAll('.trow'), function (r) { var c = r.querySelectorAll('.tdata'); if (c.length >= 2) kv(o, txt(c[0]), txt(c[1])); });
    [].forEach.call(doc.querySelectorAll('tr'), function (tr) { var c = tr.querySelectorAll('td,th'); if (c.length === 2 || c.length === 4) for (var i = 0; i + 1 < c.length; i += 2) kv(o, txt(c[i]), txt(c[i + 1])); });
    if (!o.village && o.addr) o.village = o.addr.slice(0, 40); return o; }
  /* 25.6.0 applicant, father/husband, mobile, village: taken from any label/value pair the page shows (2 or 4 cells a row) */
  function kv(o, k, v) { k = k.toLowerCase().replace(/[:*]/g, '').trim(); if (!v || /^(na|n\/a|-|select)$/i.test(v)) return;
    if (/applied date/.test(k)) o.applied = v; else if (/due date/.test(k)) o.due = v;
    else if (!o.father && /father|husband|guardian|spouse|parentage/.test(k) && !/mother|salutation/.test(k) && !/^(son|daughter|wife|husband|widow|w\/o|s\/o|d\/o)( of)?( late)?\.?$/i.test(v.trim())) o.father = v;   // 27.1.6: not the 'Salutation (Father / Husband)' row
    else if (!o.name && (/^(applicant'?s?\s*name|name of (the )?applicant|applicant name|full name|name)$/.test(k) || /^(full )?name of (the )?applicant\b/.test(k) || /^applicant'?s? name\b/.test(k))) o.name = v;
    else if (!o.mobile && /mobile|phone|contact/.test(k) && /\d{10}/.test(v.replace(/\D/g, ''))) o.mobile = v.replace(/\D/g, '').slice(-10);
    else if (!o.village && (/^(village|mohalla)(\s+name)?(\s*\/\s*(village|mohalla|street|town|ward))?$/.test(k) || /^name of (the )?village$/.test(k))) o.village = v;   // 29.13.1 RBA 'Mohalla / Village', EWS 'Village / Street' (the applicant's own comes first)
    else if (!o.addr && (/^(residential|permanent|present)?\s*address\b/.test(k) || /^applicant'?s?\s+address\b/.test(k)) && !/e-?mail/.test(k)) o.addr = v; }   // 29.13.1 AGC 'Applicant's Address'
  function detail(doc) { var o = { hist: [] }; [].forEach.call(doc.querySelectorAll('tr'), function (tr) { var c = tr.querySelectorAll('td,th'); if (c.length === 2 || c.length === 4) for (var i = 0; i + 1 < c.length; i += 2) kv(o, txt(c[i]), txt(c[i + 1])); });
    [].forEach.call(doc.querySelectorAll('table'), function (tb) { var hd = txt(tb.querySelector('thead') || tb.rows[0]); if (!/task name/i.test(hd)) return; [].forEach.call(tb.querySelectorAll('tbody tr'), function (tr) { var c = tr.querySelectorAll('td'); if (c.length < 5) return; var na = function (s) { return /^na$/i.test(s) ? '' : s; };
      o.hist.push({ t: txt(c[0]), u: txt(c[1]), r: na(txt(c[2])), p: na(txt(c[3])), a: txt(c[4]) }); }); }); return o; }

  /* ================= Auto Appeal System (25.2.0): read only ================= */
  async function autoappeal(S) {
    var IX = { rts_n: 32, appeal_no: 3, appellant: 4, appeal_date: 5, ref: 10, svc: 16, status: 18, last_date: 19, cur_auth: 25, receipt: 31, status_code: 35, direction: 37, dir_by: 39, reason: 40, rts_due: 45, remarks: 46, last_status: 52 };
    var fk = function (o, re, no) { var ks = Object.keys(o || {}); for (var i = 0; i < ks.length; i++) if (re.test(ks[i]) && !(no && no.test(ks[i]))) return o[ks[i]] == null ? '' : String(o[ks[i]]); return ''; };
    var j = function (u) { return fetch(u, { credentials: 'include', headers: { Accept: 'application/json' } }).then(function (r) { if (r.status === 401 || /login/i.test(r.url)) { var e = new Error('login'); e.lost = 1; throw e; } if (!r.ok) throw new Error('AAS answered ' + r.status); return r.text().then(function (t) { try { return JSON.parse(t); } catch (x) { var e2 = new Error('AAS did not send data'); if (STOP_LOGIN(parse(t))) e2.lost = 1; else e2.changed = 1; throw e2; } }); }); };
    var roles = [], seenRole = {};
    [].forEach.call(document.querySelectorAll('li[onclick*="SetSession"]'), function (li) { var a = li.querySelector('a[href*="/Home"]'), m = String(li.getAttribute('onclick')).match(/SetSession\(\s*'([^']*)'\s*,\s*'([^']*)'\s*\)/); if (!a || !m) return;
      var u = new URL(a.getAttribute('href'), location.href), c = (txt(li).match(/In-Process\)?\s*:\s*(\d+)/i) || [])[1], role = /Home_DO\.aspx/i.test(u.pathname) ? 'DO' : 'FGRA', k = role + u.searchParams.get('Authority') + u.searchParams.get('LocationValue');
      if (seenRole[k]) return; seenRole[k] = 1; roles.push({ role: role, q: u.searchParams, sess: m[1], dept: m[2], n: c == null ? null : Number(c) }); });
    if (!roles.length && /\/Admin\/Home(_DO)?\.aspx/i.test(location.pathname)) roles.push({ role: /Home_DO/i.test(location.pathname) ? 'DO' : 'FGRA', q: new URLSearchParams(location.search), n: null });
    if (!roles.length) { bye(); window.__drd = 0; return say('Open the Auto Appeal home page', 'Log in to aas.jk.gov.in. On the page "Click to Proceed As", click ' + BTN + '. Daftr reads both roles from there.', null, 'warn'); }
    var total = 0, want = 0, sent = 0, linked = 0, fetchN = 0, nw = 0, gaps = [], NM = { DO: 'Designated Officer', FGRA: 'First Grievance Redressal Authority' };
    for (var ri = 0; ri < roles.length && !stop; ri++) { var R = roles[ri];
      say('Reading the Auto Appeal System', NM[R.role] + ': the list of appeals', 5 + 90 * ri / roles.length);
      if (R.sess) { try { await fetch(location.origin + '/Admin/landingpage.aspx/SetSession', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: "{name: '" + R.sess + "',deptcode: '" + R.dept + "'}" }); } catch (e) {} }
      var api = location.origin + '/api/v1/Appeal/GetAppealReport?DeptCode=&Authority=' + encodeURIComponent(R.q.get('Authority') || '') + '&LocationType=' + encodeURIComponent(R.q.get('LocationType') || '') + '&LocationValue=' + encodeURIComponent(R.q.get('LocationValue') || '') + '&AppealFilter=&ServiceCode=';
      var L; try { L = await j(api); } catch (e) { if (e.lost) return stopped(NM[R.role], 'Your Auto Appeal login has ended.'); if (e.changed) return changed(NM[R.role] + ': appeal list'); return fail(e.message); }
      if (L && !Array.isArray(L) && Array.isArray(L.Data)) L = L.Data; if (!Array.isArray(L)) return changed(NM[R.role] + ': appeal list');
      var rows = [];
      for (var i = 0; i < L.length && !stop; i++) { var o = L[i], v = Object.keys(o).map(function (k) { return o[k]; }), x = {}; Object.keys(IX).forEach(function (k) { x[k] = v[IX[k]] == null ? '' : String(v[IX[k]]); });
        x.appeal_no = fk(o, /^appealnumber$/i) || String(x.appeal_no).split(/<|\s/)[0]; x.ref = fk(o, /^referenceid$/i) || x.ref; x.rts = fk(o, /rtstimeline/i) || (x.rts_n ? '[RTS - ' + x.rts_n + ']' : '') || x.svc; delete x.rts_n; x.rts_due = fk(o, /^rtsduedate$/i) || x.rts_due; x.receipt = fk(o, /^receiptdate$/i) || x.receipt;
        x.app_status = fk(o, /laststatusdescription/i) || x.last_status; x.last_action = x.status + (x.last_date ? ' on ' + x.last_date : '');
        if (!/^[A-Z0-9][A-Z0-9\/-]{3,}$/i.test(String(x.appeal_no).trim())) { gaps.push('A row without an appeal no.'); continue; }
        say('Reading the Auto Appeal System', NM[R.role] + ': appeal ' + (i + 1) + ' of ' + L.length + '\n' + x.appeal_no, 5 + 90 * (ri + i / Math.max(1, L.length)) / roles.length);
        try { var RP = await j(location.origin + '/api/v1/Appeal/GetRespondentReplyDetails?AppealRefID=' + encodeURIComponent(x.appeal_no)); if (RP && !Array.isArray(RP) && Array.isArray(RP.Data)) RP = RP.Data;
          x.replies = (Array.isArray(RP) ? RP : []).map(function (y) { return { order: fk(y, /order|direction/i, /date|id$/i), od: fk(y, /order.*date|orderdt|createdate/i), due: fk(y, /due/i), reply: fk(y, /^reply$|replyremark|replytext|reply_?details|^remarks$/i, /date|due|id$/i), rd: fk(y, /reply.*date|replydt/i, /due/i), by: fk(y, /designation|name|^authority$/i) }; });
          var AR = await j(location.origin + '/api/v1/Appeal/GetAppeal_Action_Report?AppealNo=' + encodeURIComponent(x.appeal_no)); if (AR && !Array.isArray(AR) && Array.isArray(AR.Data)) AR = AR.Data;
          x.actions = (Array.isArray(AR) ? AR : []).map(function (y) { return { d: fk(y, /action_?date/i), a: fk(y, /^action$/i), by: fk(y, /action_?by/i), s: fk(y, /status|hearing/i), o: fk(y, /order|remarks/i) }; }); }
        catch (e) { if (e.lost) return stopped('appeal ' + x.appeal_no, 'Your Auto Appeal login has ended.'); gaps.push(x.appeal_no + ': ' + e.message); }
        delete x.last_status; rows.push(x); await sleep(80); }
      if (stop) return;
      var rr; try { rr = await call({ action: 'rd25KAas', role: R.role, rows: rows, complete: !gaps.length }); } catch (e) { return fail(e.message); }
      total += rows.length; sent += rr.n || 0; linked += rr.linked || 0; fetchN = rr.fetch || 0; nw += rr.nw || 0; if (R.n != null) want += R.n; else want = null;
      if (R.n != null && R.n !== rows.length) gaps.push(NM[R.role] + ': AAS shows ' + R.n + ' in process, Daftr read ' + rows.length); }
    gaps.forEach(function (g) { errs.push(g); });
    var ok = !gaps.length, line = total + ' appeals read' + (roles.length > 1 ? ' (' + roles.map(function (r) { return NM[r.role]; }).join(', ') + ')' : ', ' + NM[roles[0].role] + ' only: for both roles click on the home page') + '.\n' + linked + ' linked to JanSugam or Revenue Plus' + (fetchN ? ', ' + fetchN + ' not in Daftr yet (the next JanSugam read fetches them)' : '') + '.' + (nw ? '\nNew since last read: ' + nw + '.' : '') + (gaps.length ? '\n' + gaps.slice(0, 3).join('\n') : '');
    await finish(ok ? 'OK' : 'MISMATCH', total, { check: { listed: want, read: total, linked: linked, fetch: fetchN } }, (ok ? 'Read OK' : 'Mismatch') + ': sent to Daftr at ' + atHm(), line, ok ? 'ok' : 'warn');
  }

  /* ================= RCCMS (25.4.0): the court's cases, read only ================= */
  async function rccms(S) {
    var B = location.origin + '/CCMSApp/', P = 'ctl00$ContentPlaceHolder1$', I = 'ctl00_ContentPlaceHolder1_';
    var get = function (u) { return fetch(u, { credentials: 'include' }).then(function (r) { if (!r.ok) throw new Error('RCCMS answered ' + r.status); return r.text().then(function (t) { return { t: t, url: r.url }; }); }); };
    var lost = function (x) { var d = parse(x.t); return /login1?\.aspx/i.test(x.url) || STOP_LOGIN(d) || !d.querySelector('form') ? null : d; };
    /** an ASP.NET postback from a page, as the browser would send it */
    var pb = async function (doc, url, target, arg, set) { var f = doc.querySelector('form'), L = formList(f); L = fset(L, '__EVENTTARGET', target || ''); L = fset(L, '__EVENTARGUMENT', arg || '');
      Object.keys(set || {}).forEach(function (k) { L = fset(L, k, set[k]); }); var x = await post(url, L); return lost(x); };
    var rowsOf = function (tb) { if (!tb) return []; var R = [].slice.call(tb.querySelectorAll('tr')), hd = R.length ? [].map.call(R[0].querySelectorAll('th,td'), function (c) { return txt(c).toLowerCase(); }) : [], out = [];
      R.slice(1).forEach(function (tr) { var c = tr.querySelectorAll('td'); if (c.length < 2 || c.length !== hd.length) return; var o = {}; hd.forEach(function (h, i) { o[h] = txt(c[i]).replace(/^\u00a0$/, ''); var a = c[i].querySelector('a[href]'); if (a && !/^javascript/i.test(a.getAttribute('href'))) o[h + '@'] = new URL(a.getAttribute('href'), location.href).href; }); out.push(o); }); return out; };
    var col = function (o, re) { var k = Object.keys(o).filter(function (x) { return re.test(x) && !/@$/.test(x); })[0]; return k ? o[k] : ''; };
    var link = function (o) { var k = Object.keys(o).filter(function (x) { return /@$/.test(x); })[0]; return k ? o[k] : ''; };
    var pages = function (doc, grid) { var n = 1; [].forEach.call(doc.querySelectorAll('a[href*="' + grid + '"]'), function (a) { var m = String(a.getAttribute('href')).match(/Page\$(\d+)/); if (m) n = Math.max(n, Number(m[1])); }); return n; };
    var b64 = function (buf) { var s = '', a = new Uint8Array(buf); for (var i = 0; i < a.length; i += 32768) s += String.fromCharCode.apply(null, a.subarray(i, i + 32768)); return btoa(s); };
    /* 1. the dashboard: totals and the JA's own pendency on RCCMS */
    say('Reading RCCMS', 'The dashboard', 3);
    var dash; try { dash = /RccmsLTEMain/i.test(location.pathname) ? document : lost(await get(B + 'RccmsLTEMain.aspx')); } catch (e) { return fail(e.message); }
    if (!dash) return stopped('RCCMS dashboard', 'Your RCCMS login has ended.');
    var T = txt(dash.body), num = function (re) { var m = T.match(re); return m ? Number(m[1]) : null; };
    var nw = T.match(/New Cases\s*(\d+)\s*Disposed:?\s*(\d+)\s*Pending:?\s*(\d+)/i), lg = T.match(/Legacy Cases\s*(\d+)\s*Disposed:?\s*(\d+)\s*Pending:?\s*(\d+)/i);
    var want = { pend: nw ? Number(nw[3]) + (lg ? Number(lg[3]) : 0) : null, disp: nw ? Number(nw[2]) : null, dism: num(/Dismissed\s*(\d+)/i) }, yours = {};
    (T.match(/Pending (for|at) [^:]{3,70}:\s*\d+/gi) || []).forEach(function (x) { var m = x.match(/^(.*?):\s*(\d+)$/); if (m) yours[m[1].trim()] = Number(m[2]); });
    /* 2. every case by status */
    var url = B + 'appdetails_withstatus.aspx', doc; try { doc = lost(await get(url)); } catch (e) { return fail(e.message); } if (!doc) return stopped('Case Details with Status', 'Your RCCMS login has ended.');
    if (!doc.querySelector('[name="' + P + 'RBL_STATUS"]')) return changed('Case Details with Status');
    var ST = [['Y', 0], ['D', 1], ['R', 2], ['N', 3]], cases = {}, order = [];
    for (var si = 0; si < ST.length && !stop; si++) { var s = ST[si];
      say('Reading RCCMS', 'Case Details with Status: ' + ['under proceedings', 'disposed', 'dismissed', 'pending for approval'][si], 5 + si * 3);
      try { doc = await pb(doc, url, P + 'RBL_STATUS$' + s[1], '', (function () { var o = {}; o[P + 'RBL_STATUS'] = s[0]; return o; })()); } catch (e) { return fail(e.message); }
      if (!doc) return stopped('Case Details with Status', 'Your RCCMS login has ended.');
      var np = pages(doc, 'GridView1');
      for (var pg = 1; pg <= np && !stop; pg++) { if (pg > 1) { try { doc = await pb(doc, url, P + 'GridView1', 'Page$' + pg); } catch (e) { errs.push('status list page ' + pg + ': ' + e.message); break; } if (!doc) return stopped('Case Details with Status', 'Your RCCMS login has ended.'); }
        rowsOf(doc.getElementById(I + 'GridView1')).forEach(function (o) { var ack = col(o, /^ack/); if (!/^[A-Z]{2}\d{6,16}$/.test(ack)) return; if (!cases[ack]) order.push(ack);
          cases[ack] = { ack: ack, status: s[0], case_id: col(o, /^case id/), svc: col(o, /^service/), village: col(o, /^village/), khasra: col(o, /^khasra/), filed: col(o, /^filing/), act: col(o, /^provision/), sec: col(o, /^section/) }; }); } }
    if (stop) return;
    var nY = order.filter(function (a) { return cases[a].status === 'Y'; }).length, nD = order.filter(function (a) { return cases[a].status === 'D'; }).length;
    /* 3. each case in full: the diary, forward history, documents (a disposed case only once) */
    var full = {}; (S.full || []).forEach(function (a) { full[a] = 1; }); var todo = order.filter(function (a) { return !full[a]; });
    var su = B + 'searchcase2.aspx', sd; try { sd = lost(await get(su)); } catch (e) { return fail(e.message); } if (!sd) return stopped('Case Search', 'Your RCCMS login has ended.');
    if (!sd.querySelector('[name="' + P + 'txt_AckNo"]')) return changed('Case Search');
    var out = [], docs = [], haveDoc = {}; (S.docs || []).forEach(function (k) { haveDoc[k] = 1; });
    var send = async function (fin) { if (!out.length && !fin) return; var b = out.splice(0, out.length); if (!b.length) return; var r = await call({ action: 'rd25KRc', cases: b }); return r; };
    for (var ci = 0; ci < todo.length && !stop; ci++) { var c = cases[todo[ci]];
      say('Reading RCCMS', 'Case ' + (ci + 1) + ' of ' + todo.length + '\n' + (c.case_id || c.ack), 15 + 60 * ci / Math.max(1, todo.length));
      try { var set = {}; set[P + 'rbl_searchtype'] = '1'; set[P + 'txt_AckpREFIX'] = c.ack.slice(0, 5); set[P + 'txt_AckNo'] = c.ack.slice(5); set[P + 'Cmd_Show'] = 'Search'; set[P + 'hackno'] = ''; set[P + 'hackno1'] = '';
        /* 25.4.2: each case from a fresh Case Search page (a search made from the last case's page kept showing that case) */
        if (ci > 0) { sd = lost(await get(su)); if (!sd) return stopped('case ' + c.case_id, 'Your RCCMS login has ended.'); }
        var d = await pb(sd, su, '', '', set); if (!d) return stopped('case ' + c.case_id, 'Your RCCMS login has ended.');
        if (!d.getElementById(I + 'GridView3') && d.getElementById(I + 'GridView10')) { var set2 = {}; set2[P + 'txt_AckpREFIX'] = c.ack.slice(0, 5); set2[P + 'txt_AckNo'] = c.ack.slice(5); d = await pb(d, su, P + 'GridView10', 'Select$0', set2); if (!d) return stopped('case ' + c.case_id, 'Your RCCMS login has ended.'); }
        sd = d; var top = rowsOf(d.getElementById(I + 'GridView10'))[0] || {};
        if (col(top, /^ack/) && col(top, /^ack/) !== c.ack) { errs.push(c.ack + ': RCCMS showed another case'); continue; }
        c.next = col(top, /date of hearing/); c.applicant = col(top, /^applicant/); c.court = col(top, /^court/); c.app_status = col(top, /status/); c.case_id = c.case_id || col(top, /^case id/);
        var mine = function (o) { var a2 = col(o, /^ack/); return !a2 || a2 === c.ack; };
        if (!d.getElementById(I + 'GridView3') && c.status === 'Y') { errs.push((c.case_id || c.ack) + ': RCCMS did not show the proceedings'); continue; }
        var PR = []; var np2 = pages(d, 'GridView3');
        for (var p2 = 1; p2 <= np2; p2++) { if (p2 > 1) { d = await pb(d, su, P + 'GridView3', 'Page$' + p2); if (!d) return stopped('case ' + c.case_id, 'Your RCCMS login has ended.'); sd = d; }
          rowsOf(d.getElementById(I + 'GridView3')).filter(mine).forEach(function (o) { PR.push({ n: col(o, /^slno/), d: col(o, /dairy date|diary date/), next: col(o, /next hearing/), st: col(o, /stage/), rm: col(o, /caseremarks/), ot: col(o, /otherremarks/), u: link(o) }); }); }
        c.procs = PR.map(function (p) { return { n: p.n, d: p.d, next: p.next, st: p.st, rm: p.rm, ot: p.ot, doc: p.u ? 1 : 0 }; });
        c.fwd = rowsOf(d.getElementById(I + 'GridView4')).map(function (o) { return { f: col(o, /from/), t: col(o, /to$/), d: col(o, /date/), r: col(o, /remarks/) }; });
        var DL = rowsOf(d.getElementById(I + 'GridView12')).filter(mine); c.docs = DL.map(function (o) { return { no: col(o, /docno/), name: col(o, /doc name/), desc: col(o, /description/) }; });
        var DS = rowsOf(d.getElementById(I + 'GridView11'))[0]; if (DS) c.disp = { d: col(DS, /date/), rm: col(DS, /remark|order/) };
        c.full = 1; out.push(c);
        if (c.status === 'Y') { DL.forEach(function (o) { var k = c.ack + '|doc|' + col(o, /docno/); if (link(o) && !haveDoc[k]) docs.push({ k: k, ack: c.ack, kind: 'doc', no: col(o, /docno/), name: col(o, /doc name/) + (col(o, /description/) ? ': ' + col(o, /description/) : ''), u: link(o) }); });
          PR.filter(function (p) { return p.u; }).slice(-3).forEach(function (p) { var k = c.ack + '|diary|' + p.n; if (!haveDoc[k]) docs.push({ k: k, ack: c.ack, kind: 'diary', no: p.n, name: 'Order sheet of ' + p.d, u: p.u }); }); }
      } catch (e) { errs.push((c.case_id || c.ack) + ': ' + e.message); }
      if (out.length >= 8) { try { await send(); } catch (e) { return fail(e.message); } }
      await sleep(120); }
    if (stop) return;
    /* cases already read in full: only their status is sent */
    order.filter(function (a) { return full[a]; }).forEach(function (a) { out.push(cases[a]); });
    var made = 0; try { while (out.length) { var chunk = out.splice(0, 40), r0 = await call({ action: 'rd25KRc', cases: chunk }); made += (r0 && r0.made) || 0; } } catch (e) { return fail(e.message); }
    /* 4. the documents, read by Daftr AI for the case briefs (new ones only, a few each day) */
    var dn = 0, dr = 0, cap = Math.min(docs.length, Number(S.docCap) || 40), lim = 0;
    /* 29.6 read once and kept: one document every few seconds (Google's free per-minute limit refused 58 in a row on
     * 17 Dec); two refusals in a row and the rest wait for the next reading */
    for (var di = 0; di < cap && !stop && lim < 2; di++) { var x = docs[di]; if (di) await sleep(3500); say('Reading RCCMS', 'Case documents for the briefs: ' + (di + 1) + ' of ' + cap + '\n' + x.name, 78 + 20 * di / Math.max(1, cap));
      try { var rs = await fetch(x.u, { credentials: 'include' }), ct = String(rs.headers.get('content-type') || ''), buf = await rs.arrayBuffer(), head = String.fromCharCode.apply(null, new Uint8Array(buf.slice(0, 5)));
        if (!/pdf/i.test(ct) && head !== '%PDF-') { var hd = parse(new TextDecoder().decode(buf)), src = (hd.querySelector('iframe[src],embed[src],object[data]') || {}); var su2 = src.getAttribute ? (src.getAttribute('src') || src.getAttribute('data')) : '';
          if (!su2) { errs.push(x.name + ': not a PDF'); continue; } rs = await fetch(new URL(su2, x.u).href, { credentials: 'include' }); ct = String(rs.headers.get('content-type') || ''); buf = await rs.arrayBuffer(); }
        var mime = /image\/(jpeg|png)/i.test(ct) ? ct.match(/image\/(jpeg|png)/i)[0].toLowerCase() : 'application/pdf';
        var rr = await call({ action: 'rd25KRcDoc', ack: x.ack, kind: x.kind, no: x.no, name: x.name, file: { mime: mime, b64: b64(buf) } }); if (rr && (rr.kept || rr.have || rr.ok)) dn++; if (rr && rr.read) dr++; lim = rr && rr.limit ? lim + 1 : 0; }
      catch (e) { errs.push(x.name + ': ' + e.message); } }
    /* 5. the self-check against the dashboard */
    var gaps = []; if (want.pend != null && want.pend !== nY) gaps.push('RCCMS dashboard shows ' + want.pend + ' pending, Daftr read ' + nY);
    gaps.forEach(function (g) { errs.push(g); }); var ok = !gaps.length && !errs.length;
    var line = order.length + ' cases read: ' + nY + ' pending, ' + nD + ' disposed, ' + order.filter(function (a) { return cases[a].status === 'R'; }).length + ' dismissed' + (order.filter(function (a) { return cases[a].status === 'N'; }).length ? ', ' + order.filter(function (a) { return cases[a].status === 'N'; }).length + ' pending for approval' : '') + '.\n' +
      todo.length + ' read in full now' + (made ? ', ' + made + ' new in Court cases' : '') + '.' + (dn ? '\nDocuments: ' + dn + ' kept, ' + dr + ' read for the briefs' + (docs.length > di ? ', ' + (docs.length - di) + ' more next time' : '') + '.' : '') + (errs.length ? '\n' + errs.length + ' could not be read: listed in Daftr.' : '');
    await finish(ok ? 'OK' : 'MISMATCH', order.length, { check: { listed: want.pend, read: nY, disposed: nD, docs: dn }, yours: yours }, (ok ? 'Read OK' : 'Mismatch') + ': sent to Daftr at ' + atHm(), line, ok ? 'ok' : 'warn');
  }

  /* ================= Revenue Plus ================= */
  async function revplus(S) {
    var base = location.pathname.match(/^(.*?\/revenueplus\/)/i), DEF = location.origin + (base ? base[1] : '/revenueplus/') + 'pages/App/Default.aspx';
    var page = async function (url, L) { var r = L ? await post(url, L) : await fetch(url, { credentials: 'include' }).then(function (x) { if (!x.ok) throw new Error('Revenue Plus answered ' + x.status); return x.text().then(function (t) { return { t: t, url: x.url }; }); }); var d = parse(r.t); d.__url = r.url; d.__t = r.t; return d; };
    var lost = function (d) { return !d.getElementById('form1') && STOP_LOGIN(d) || /login\.aspx|parichay/i.test(String(d.__url || '')); };
    var num = function (s) { return Number(String(s || '').replace(/[^\d]/g, '')) || 0; };
    say('Reading Revenue Plus', 'The dashboard', 3);
    var d0; try { d0 = await page(DEF); } catch (e) { return stopped('dashboard', e.message); }
    if (lost(d0)) return stopped('dashboard', 'Your Revenue Plus login has ended.');
    var F0 = d0.getElementById('form1'), ddl = d0.querySelector('select[name$="ddlServiceTypeTehsil"]'), rbl = d0.querySelector('input[name$="rblResultTypeTehsil"]'), vbtn = d0.querySelector('input[name$="btnResultTypeTehsil"]');
    /* 29.9.0 (his map 21 Dec 2026, 11:53 AM): after login Revenue Plus opens Update Profile first; he went on with its Dashboard link. Daftr does the same. */
    if ((!F0 || !ddl) && /updateprofile/i.test(String(d0.__url || ''))) { var dlk = [].filter.call(d0.querySelectorAll('a[href]'), function (a) { return /dashboard/i.test(txt(a)) && !/^\s*(javascript|#)/i.test(a.getAttribute('href')); })[0];
      try { var d1 = await page(dlk ? new URL(dlk.getAttribute('href'), d0.__url || DEF).href : DEF); if (!lost(d1) && d1.getElementById('form1') && d1.querySelector('select[name$="ddlServiceTypeTehsil"]')) { d0 = d1; F0 = d0.getElementById('form1'); ddl = d0.querySelector('select[name$="ddlServiceTypeTehsil"]'); rbl = d0.querySelector('input[name$="rblResultTypeTehsil"]'); vbtn = d0.querySelector('input[name$="btnResultTypeTehsil"]'); } } catch (e) {} }
    if (!F0 || !ddl || !rbl || !vbtn) { var at0 = String(d0.__url || '').replace(/^https?:\/\/[^\/]+/, '').split('?')[0], nm0 = at0.split('/').pop() || at0, tl0 = String(d0.title || '').replace(/\s+/g, ' ').trim().slice(0, 40);   // 29.8.0 say where it landed (21 Dec 10:33 AM: not the dashboard)
      if (/updateprofile/i.test(at0)) { bye(); window.__drd = 0; return say('Open the Dashboard first', 'Revenue Plus opened Update Profile. Tap Dashboard on Revenue Plus, then tap ' + BTN + ' again.', null, 'warn'); }
      return changed('dashboard: no Statistics form; it opened ' + nm0 + (tl0 ? ', "' + tl0 + '"' : '')); }
    /* the Applications Count grid */
    var grid = [], gt = d0.querySelector('table[id$="GridCountsAll"]');
    if (gt) { var hdr = [].map.call(gt.rows[0].cells, function (c) { return txt(c).toLowerCase(); }), col = function (re) { for (var i = 0; i < hdr.length; i++) if (re.test(hdr[i])) return i; return -1; };
      var ix = { name: col(/service name/), total: col(/^total/), pending: col(/^pending$/), pin: col(/pending within/), pout: col(/pending outside/), appr: col(/approved/), rej: col(/rejected/), proc_in: col(/processed within/), proc_out: col(/processed outside/), nw: col(/new/) };
      if (ix.name < 0 || ix.pending < 0) return changed('dashboard: Applications Count columns');
      [].slice.call(gt.rows, 1).forEach(function (tr) { var c = tr.cells; if (c.length < hdr.length) return; var o = { name: txt(c[ix.name]) }; if (!o.name || /^total/i.test(o.name)) return; Object.keys(ix).forEach(function (k) { if (k !== 'name' && ix[k] >= 0) o[k] = num(txt(c[ix[k]])); }); grid.push(o); }); }
    var lbl = function (k) { var e = d0.querySelector('[id$="lbl_' + k + 'Count"]'); return e ? num(txt(e)) : null; };
    var sum = { total: lbl('Total'), pending: lbl('Pending'), reverted: lbl('Reverted'), processed: lbl('Processed'), accepted: lbl('Accepted'), rejected: lbl('Rejected') };
    var SVC = [].filter.call(ddl.options, function (o) { return o.value && o.value !== '-1' && o.value !== '0'; }).map(function (o) { return { v: o.value, name: txt(o) }; });
    /* one service's list: p pending, d disposed, r reverted */
    var cur = d0;
    var listOf = async function (sv, st) { var L = formList(cur.getElementById('form1')); L = fset(L, rbl.name, st); L = fset(L, ddl.name, sv.v); L = fset(L, '__EVENTTARGET', ''); L = fset(L, '__EVENTARGUMENT', ''); L = L.filter(function (x) { return !/ScriptManager/i.test(x[0]); }); L.push([vbtn.name, vbtn.value || 'View']);
      var d = await page(DEF, L); if (lost(d)) { var er = new Error('login'); er.lost = 1; throw er; } if (!d.getElementById('form1')) { var e2 = new Error('changed'); e2.changed = 1; throw e2; } cur = d; return d; };
    var rowsOf = function (d, sv, st) { var out = [], tbl = [].filter.call(d.querySelectorAll('table'), function (t) { return /application no/i.test(txt(t.rows[0] || null)) && t.querySelector('th'); })[0]; if (!tbl) return out;
      var hdr = [].map.call(tbl.rows[0].cells, function (c) { return txt(c).toLowerCase(); }), col = function (re) { for (var i = 0; i < hdr.length; i++) if (re.test(hdr[i])) return i; return -1; };
      var ix = { app_no: col(/application no/), name: col(/name/), mobile: col(/mobile/), village: col(/village/), khasra: col(/khasra/), purpose: col(/purpose/), applied: col(/application date|applied/), reverts: col(/revert/), days: col(/days passed/), by: col(/action by/), due: col(/delivery date/) };
      if (ix.app_no < 0) return null;
      [].slice.call(tbl.rows, 1).forEach(function (tr) { var c = tr.cells; if (c.length < 4) return; var g = function (k) { return ix[k] >= 0 && c[ix[k]] ? txt(c[ix[k]]) : ''; }, no = g('app_no'); if (!/^[A-Za-z0-9][A-Za-z0-9\/-]{3,}$/.test(no)) return;
        var dpc = ix.days >= 0 ? c[ix.days] : null, bg = dpc ? String(dpc.getAttribute('style') || '').toLowerCase() : '', btn = tr.querySelector('input[name$="btnProcessApplication"]');
        out.push({ app_no: no, name: g('name'), mobile: g('mobile'), village: g('village'), khasra: g('khasra'), purpose: g('purpose'), applied: dt(g('applied')), resub: rsub(g('applied')), reverts: num(g('reverts')), days: num(g('days')), by: g('by'), due: dt(g('due')), svc: sv.v, svc_name: sv.name, st: st.toUpperCase(), blue: /background-color:\s*blue/.test(bg), btn: btn ? btn.name : '' }); }); return out; };
    var all = [], seenA = {}, gaps = [], forward = [], fwdLog = [], fwdOk = 0, fwdNo = 0, sts = KIND === 'year' ? ['p', 'd', 'r'] : ['p'];
    for (var si = 0; si < SVC.length && !stop; si++) { var sv = SVC[si];
      for (var k = 0; k < sts.length && !stop; k++) { say(KIND === 'year' ? 'Reading this year' : 'Reading Revenue Plus', 'Service ' + (si + 1) + ' of ' + SVC.length + ': ' + sv.name + (KIND === 'year' ? ' (' + { p: 'pending', d: 'disposed', r: 'reverted' }[sts[k]] + ')' : ''), 5 + 70 * si / SVC.length);
        var dl; try { dl = await listOf(sv, sts[k]); } catch (e) { if (e.lost) { if (all.length) await call({ action: 'rd25KRp', kind: KIND, rows: all, complete: false }).catch(function () {}); return stopped(sv.name, 'Your Revenue Plus login has ended.'); } if (e.changed) return changed(sv.name + ' list'); errs.push(sv.name + ': ' + e.message); gaps.push(sv.name); continue; }
        var lb = dl.querySelector('[id$="serviceIdNameTehsil"]'), lbt = lb ? txt(lb).replace(/^for service type\s*:\s*/i, '') : null;
        if (lbt != null && lbt && lbt.toLowerCase() !== sv.name.toLowerCase()) { errs.push(sv.name + ': the portal showed the list of ' + lbt); gaps.push(sv.name); continue; }   // never take another service's list as this one
        var R = rowsOf(dl, sv, sts[k]); if (R === null) { var empty = /no record|no data|not found/i.test(txt(dl.body)) || !dl.querySelector('table'); if (!empty && dl.querySelector('[id*="rptPendingReportTehsil"]')) return changed(sv.name + ' list columns'); R = []; }
        R.forEach(function (r) { if (!seenA[r.st + r.app_no]) { seenA[r.st + r.app_no] = 1; all.push(r); } }); await sleep(150); } }
    if (stop) return;
    /* 25.7.1 Change of Land Use: not in the Statistics list, it has its own page (menu "Change of Land Use", clu.aspx). Read only: Daftr never forwards these. */
    var CLU = { v: 'CLU', name: 'Change Of Land Use' }, cluOk = false;
    try { var ca = [].filter.call(d0.querySelectorAll('a[href*="__doPostBack"]'), function (x) { return /change of land use/i.test(txt(x)); })[0], cm = ca && String(ca.getAttribute('href')).match(/__doPostBack\('([^']+)'/);
      if (cm) { say(KIND === 'year' ? 'Reading this year' : 'Reading Revenue Plus', 'Change of Land Use', 76);
        var Lc = formList(d0.getElementById('form1')); Lc = fset(Lc, '__EVENTTARGET', cm[1]); Lc = fset(Lc, '__EVENTARGUMENT', ''); Lc = Lc.filter(function (x) { return !/ScriptManager/i.test(x[0]); });
        var dcl = await page(d0.getElementById('form1').getAttribute('action') ? new URL(d0.getElementById('form1').getAttribute('action'), DEF).href : DEF, Lc);
        if (lost(dcl)) { if (all.length) await call({ action: 'rd25KRp', kind: KIND, rows: all, complete: false }).catch(function () {}); return stopped('Change of Land Use', 'Your Revenue Plus login has ended.'); }
        var cf = dcl.getElementById('form1'), crb = dcl.querySelector('input[name$="rblResultTypeTehsil"]'), cvb = dcl.querySelector('input[name$="btnResultTypeTehsil"]');
        if (!cf || !crb || !cvb) { errs.push('Change of Land Use: the page did not open'); gaps.push(CLU.name); }
        else { var cu = cf.getAttribute('action') ? new URL(cf.getAttribute('action'), dcl.__url || DEF).href : (dcl.__url || DEF), cOk = true;
          for (var ck = 0; ck < sts.length && !stop; ck++) {
            var Lv = formList(cf); Lv = fset(Lv, crb.name, sts[ck]); Lv = fset(Lv, '__EVENTTARGET', ''); Lv = fset(Lv, '__EVENTARGUMENT', ''); Lv = Lv.filter(function (x) { return !/ScriptManager/i.test(x[0]); }); Lv.push([cvb.name, cvb.value || 'View']);
            var dv = await page(cu, Lv); if (lost(dv)) { if (all.length) await call({ action: 'rd25KRp', kind: KIND, rows: all, complete: false }).catch(function () {}); return stopped('Change of Land Use', 'Your Revenue Plus login has ended.'); }
            if (!dv.getElementById('form1')) { errs.push('Change of Land Use: the list did not open'); gaps.push(CLU.name); cOk = false; break; }
            cf = dv.getElementById('form1'); var RC = rowsOf(dv, CLU, sts[ck]);
            if (RC === null) { if (!(/no record|no data|not found/i.test(txt(dv.body)) || !dv.querySelector('[id*="rptPendingReportTehsil"]'))) { errs.push('Change of Land Use: the list columns have changed'); gaps.push(CLU.name); cOk = false; break; } RC = []; }
            RC.forEach(function (r) { r.blue = false; if (!seenA[r.st + r.app_no]) { seenA[r.st + r.app_no] = 1; all.push(r); } }); await sleep(150); }
          cluOk = cOk; } } }
    catch (e) { errs.push('Change of Land Use: ' + e.message); gaps.push(CLU.name); }
    if (stop) return;
    /* self-check: the pending lists against the grid (services the Statistics list does not offer are left out, and named) */
    var nm = function (s) { return String(s || '').toLowerCase().replace(/[^a-z]/g, ''); }, SN = SVC.map(function (s) { return nm(s.name); }).concat(cluOk ? [nm(CLU.name)] : []), P = all.filter(function (r) { return r.st === 'P'; });
    var exp = 0, notIn = []; grid.forEach(function (g) { if (SN.indexOf(nm(g.name)) >= 0) exp += g.pending || 0; else if (g.pending) notIn.push(g.name + ' (' + g.pending + ')'); });
    var ok = !gaps.length && (grid.length ? exp === P.length : sum.pending == null || sum.pending === P.length);
    var check = { listed: P.length, portal: grid.length ? exp : sum.pending, portal_total: sum.pending, not_listed: notIn, gaps: gaps };
    /* ----- forward the new ones (blue): NT, Girdawar, the halqa Patwari ----- */
    var route = S.route || {}, place = S.place || {};
    if (KIND === 'daily' && !OPT.noFwd) {
      forward = P.filter(function (r) { return r.blue; });
      for (var fi = 0; fi < forward.length && !stop; fi++) { var r = forward[fi], hq = place[nm(r.village)] || '', ph = hq && route.ph && route.ph[hq];
        say('Forwarding on Revenue Plus', (fi + 1) + ' of ' + forward.length + ': ' + r.app_no + '\nTo the NT, the Girdawar and the Patwari', 78 + 18 * fi / Math.max(1, forward.length));
        if (!ph || !route.nt || !route.gq) { fwdNo++; fwdLog.push({ ref: r.app_no, to: '', ok: 0, note: !ph ? 'Village "' + r.village + '" not placed in a halqa: Check these' : 'NT or Girdawar not set in Daftr' }); continue; }
        var res = await rpForward(r, ph); fwdLog.push({ ref: r.app_no, to: [route.nt.t, route.gq.t, ph.t].join(', '), ok: res.ok ? 1 : 0, note: res.note || '' }); if (res.ok) { fwdOk++; r.blue = false; } else fwdNo++;
        if (res.lost) { await call({ action: 'rd25KFwd', portal: PORTAL, list: fwdLog }).catch(function () {}); return stopped('forward ' + r.app_no, 'Your Revenue Plus login has ended while forwarding.'); }
        if (res.changed) { await call({ action: 'rd25KFwd', portal: PORTAL, list: fwdLog }).catch(function () {}); return changed('forward form of ' + r.app_no); } }
      if (fwdLog.length) await call({ action: 'rd25KFwd', portal: PORTAL, list: fwdLog }).catch(function (e) { errs.push('Forward log: ' + e.message); });
    }
    /* ----- 29.13.1 the movement table of each pending mutation and demarcation (file page, GridViewMembersRemarks). Read only:
     * Process opens the page as the forward does, nothing is pressed after it. Files still new (blue) are left to the forward. ----- */
    if (KIND === 'daily' && !OPT.noMoves) { var MV = P.filter(function (r) { return !r.blue && /^attestation of mutations?$|demarcation/i.test(r.svc_name); });
      for (var mi = 0; mi < MV.length && !stop; mi++) { say('Reading Revenue Plus', 'Movement of ' + MV[mi].app_no + ' (' + (mi + 1) + ' of ' + MV.length + ')', 90 + 5 * mi / Math.max(1, MV.length));
        try { var mres = await rpMoves(MV[mi]); if (mres && mres.lost) break; if (mres && mres.moves) MV[mi].moves = mres.moves; } catch (e) { errs.push('Movement ' + MV[mi].app_no + ': ' + e.message); } } }
    /* ----- the SVAMITVA property cards ----- */
    /* 29.9.3 (his question 21 Dec 2026, 7:11 PM: "Always report 1 problem"): since Change of Land Use was read first (18 Dec), the card page was
     * asked with the first dashboard's form, and Revenue Plus no longer gave the list after other pages (the forwards learnt the same on 19 Dec):
     * "none found" on every read. Now from a fresh dashboard, then the page itself; the table is found by its Card No heading; if there is still
     * no list, Daftr says which page it got. */
    var cards = null, cardN = null;
    if (!OPT.noCards) { say('Reading Revenue Plus', 'SVAMITVA property cards', 96);
      try { cards = await cardsRead(); cardN = cards.length; } catch (e) { cards = null; errs.push('Property cards: ' + e.message); } }
    say('Sending to Daftr', P.length + ' pending' + (KIND === 'year' ? ', ' + (all.length - P.length) + ' disposed or reverted' : ''), 98);
    var rr; try { rr = await call({ action: 'rd25KRp', kind: KIND, rows: all.map(function (x) { var y = Object.assign({}, x); delete y.btn; return y; }), complete: KIND === 'daily' && !gaps.length, cards: cards }); } catch (e) { return fail(e.message); }
    var cardTxt = cards ? '\nProperty cards: ' + cardN + (rr.cards && rr.cards.err ? ' (not saved: ' + rr.cards.err + ')' : rr.cards ? ', ' + rr.cards.added + ' new' : '') : '';
    var line = P.length + ' pending read' + (check.portal != null ? ', portal shows ' + check.portal : '') + '.' + (notIn.length ? '\nNot in the Statistics list: ' + notIn.join(', ') + '.' : '') + (KIND === 'daily' ? '\nForwarded: ' + fwdOk + (fwdNo ? ', not forwarded: ' + fwdNo + '.\n' + fwdLog.filter(function (x) { return !x.ok; }).slice(0, 4).map(function (x) { return x.ref + ': ' + String(x.note || '').replace(/^Not forwarded: /, ''); }).join('\n') + (fwdNo > 4 ? '\n(more in Daftr)' : '') + '\nForward these by hand today.' : '.') : '') + cardTxt + (errs.length ? '\n' + errs.length + ' problems: listed in Daftr.' : '');
    await finish(ok ? 'OK' : 'MISMATCH', all.length, { check: check, grid: grid, sum: sum, cards: cardN, fwd: KIND === 'daily' ? { ok: fwdOk, no: fwdNo } : null, fin: KIND === 'year' ? 1 : 0, chunk: KIND === 'year' ? 0 : null },
      (ok ? 'Read OK' : 'Mismatch') + (KIND === 'year' ? ': this year read' : ': sent to Daftr at ' + atHm()), line, ok ? 'ok' : 'warn');

    async function cardsRead() {
      var cardsOf = function (d) { var t = d.getElementById('resTbl') || [].filter.call(d.querySelectorAll('table'), function (x) { return /card\s*no/i.test(txt(x.rows[0] || null)); })[0]; if (!t || !t.rows.length) return null;
        var hdr = [].map.call(t.rows[0].cells, function (c) { return txt(c).toLowerCase(); }), col = function (re, d0) { for (var i = 0; i < hdr.length; i++) if (re.test(hdr[i])) return i; return d0; };
        var ic = col(/card\s*no/, 0), io = col(/owner/, 1), ik = col(/property details|details/, 3), out = [];
        [].slice.call(t.rows, 1).forEach(function (tr) { var c = tr.cells; if (!c || c.length <= Math.max(ic, io)) return; var no = txt(c[ic]).replace(/\s+/g, ''); if (!/^\d{8,20}$/.test(no)) return; out.push({ card_no: no, owner: txt(c[io]), kind: c[ik] ? txt(c[ik]) : '' }); });
        return out; };
      var where = function (d) { var at = String((d && d.__url) || '').replace(/^https?:\/\/[^\/]+/, '').split('?')[0], tl = String((d && d.title) || '').replace(/\s+/g, ' ').trim().slice(0, 40); return (at.split('/').pop() || at || 'a blank page') + (tl ? ', "' + tl + '"' : ''); };
      var fd = await page(DEF); if (lost(fd)) throw new Error('login ended');
      var F1 = fd.getElementById('form1'), a = [].filter.call(fd.querySelectorAll('a[href*="__doPostBack"]'), function (x) { return /property card view/i.test(txt(x)); })[0], m = a && String(a.getAttribute('href')).match(/__doPostBack\('([^']+)'/), dc = null, L = null;
      if (m && F1) { var L0 = formList(F1); L0 = fset(L0, '__EVENTTARGET', m[1]); L0 = fset(L0, '__EVENTARGUMENT', ''); L0 = L0.filter(function (x) { return !/ScriptManager/i.test(x[0]); });
        dc = await page(F1.getAttribute('action') ? new URL(F1.getAttribute('action'), fd.__url || DEF).href : DEF, L0); if (lost(dc)) throw new Error('login ended'); L = cardsOf(dc); if (L && L.length) return L; }
      var d2 = null; try { d2 = await page(DEF.replace(/Default\.aspx$/i, 'PropertyCardView.aspx')); } catch (e) {}
      var L2 = d2 && !lost(d2) ? cardsOf(d2) : null; if (L2 && L2.length) return L2;
      if (!m) throw new Error('no "Property Card View" in the menu');
      if (L || L2) throw new Error('the list on Property Card View was empty');
      throw new Error('none found (the page Daftr got: ' + where(dc || d2) + ')'); }

    /* 29.13.1 one application's movement table: fresh dashboard, its list, Process, read the table (its pages too), nothing else */
    async function rpMoves(r) {
      var fd = await page(DEF); if (lost(fd)) return { lost: 1 }; if (!fd.getElementById('form1')) return null; cur = fd;
      var dl = await listOf({ v: r.svc, name: r.svc_name }, 'p'), tr = null;
      [].forEach.call(dl.querySelectorAll('input[name$="btnProcessApplication"]'), function (b) { var row = b.closest('tr'); if (row && row.cells[0] && txt(row.cells[0]) === r.app_no) tr = row; });
      if (!tr) return null;
      var b0 = tr.querySelector('input[name$="btnProcessApplication"]'), L = formList(dl.getElementById('form1')); L = fset(L, '__EVENTTARGET', ''); L = L.filter(function (x) { return !/ScriptManager/i.test(x[0]); }); L.push([b0.name, b0.value || 'Process']);
      var f = await page(DEF, L); if (lost(f)) return { lost: 1 };
      var no = f.querySelector('[name$="txtApplicationNo"]'); if (!no || String(no.value || '').trim() !== r.app_no) return null;
      var out = [], pg = 1;
      for (var guard = 0; guard < 6; guard++) { var t = f.querySelector('table[id$="GridViewMembersRemarks"]'); if (!t) break;
        var hd = [].map.call((t.rows[0] || { cells: [] }).cells, function (c) { return txt(c).toLowerCase(); }), ci = function (re, d) { for (var i = 0; i < hd.length; i++) if (re.test(hd[i])) return i; return d; };
        var iI = ci(/^id$/, 0), iB = ci(/forwarded by/, 1), iT = ci(/pending with/, 2), iD = ci(/date/, 3);
        [].slice.call(t.rows, 1).forEach(function (row) { var c = row.cells; if (!c || c.length < 4 || row.querySelector('table')) return; var o = { id: txt(c[iI]), by: txt(c[iB]), to: txt(c[iT]), at: txt(c[iD]) }; if (o.by || o.to) out.push(o); });
        /* the table's own pager: the next page number, if any */
        var nx = [].filter.call(t.querySelectorAll('a[href*="__doPostBack"]'), function (a) { return txt(a) === String(pg + 1); })[0], m = nx && String(nx.getAttribute('href')).match(/__doPostBack\('([^']+)','([^']*)'\)/);
        if (!m) break; var F = f.getElementById('form1'), L2 = formList(F); L2 = fset(L2, '__EVENTTARGET', m[1]); L2 = fset(L2, '__EVENTARGUMENT', m[2]); L2 = L2.filter(function (x) { return !/ScriptManager/i.test(x[0]) && !/^btn|\$btn/i.test(x[0]); });
        f = await page(new URL(F.getAttribute('action') || f.__url, f.__url || DEF).href, L2); if (lost(f)) return { lost: 1 }; pg++; }
      return { moves: out }; }

    /* one application: Process, tick and pick NT, Girdawar, Patwari, remark, Submit. Its number is checked first. */
    async function rpForward(r, ph) {
      try { /* 27.0.1: every forward starts from a FRESH dashboard (after Change of Land Use or an earlier Submit, the old page made
               Revenue Plus show no list: every forward from 18 Dec 2:19 PM failed), checks the list is this service's, and tries twice */
        var dl = null, tr = null, seen = '';
        for (var at = 0; at < 2 && !tr; at++) { var fd = await page(DEF); if (lost(fd)) return { lost: 1 }; if (!fd.getElementById('form1')) return { changed: 1 }; cur = fd;
          dl = await listOf({ v: r.svc, name: r.svc_name }, 'p');
          var lb2 = dl.querySelector('[id$="serviceIdNameTehsil"]'), lt2 = lb2 ? txt(lb2).replace(/^for service type\s*:\s*/i, '') : '', nb = dl.querySelectorAll('input[name$="btnProcessApplication"]').length;
          seen = lt2 && lt2.toLowerCase() !== String(r.svc_name).toLowerCase() ? 'the portal showed the list of ' + lt2 : !nb ? 'the portal showed no ' + r.svc_name + ' list' : 'the ' + r.svc_name + ' list (' + nb + ' files) does not have it';
          if (lt2 && lt2.toLowerCase() !== String(r.svc_name).toLowerCase()) { await sleep(800); continue; }
          [].forEach.call(dl.querySelectorAll('input[name$="btnProcessApplication"]'), function (b) { var row = b.closest('tr'); if (row && row.cells[0] && txt(row.cells[0]) === r.app_no) tr = row; });
          if (!tr && nb) break;   // a real list without it: moved on the portal already
          if (!tr) await sleep(800); }
        if (!tr) return { ok: 0, note: 'Not forwarded: ' + seen };
        var dp = tr.querySelector('td[id*="tdDaysPassed"]'); if (dp && !/blue/i.test(String(dp.getAttribute('style') || ''))) return { ok: 1, note: 'Already forwarded on the portal' };
        var b0 = tr.querySelector('input[name$="btnProcessApplication"]'), L = formList(dl.getElementById('form1')); L = fset(L, '__EVENTTARGET', ''); L = L.filter(function (x) { return !/ScriptManager/i.test(x[0]); }); L.push([b0.name, b0.value || 'Process']);
        var f = await page(DEF, L); if (lost(f)) return { lost: 1 };
        var AF = function () { return f.getElementById('form1'); }, url = function () { return new URL(AF().getAttribute('action') || f.__url, f.__url || DEF).href; };
        var no = f.querySelector('[name$="txtApplicationNo"]');
        if (!AF() || !no || !/ApproveApplication/i.test(String(f.__url || '') + ' ' + (AF().getAttribute('action') || ''))) return { changed: 1 };
        if (String(no.value || '').trim() !== r.app_no) return { ok: 0, note: 'The form showed another application (' + String(no.value || '').trim() + '): nothing done' };
        var pick = async function (cbN, ddN, want) { var cb = f.querySelector('input[name$="' + cbN + '"]');
          if (cb && !cb.checked) { var L1 = formList(AF()); L1 = fset(L1, cb.name, 'on'); L1 = fset(L1, '__EVENTTARGET', cb.name); L1 = fset(L1, '__EVENTARGUMENT', ''); f = await page(url(), L1); if (lost(f)) throw Object.assign(new Error('login'), { lost: 1 }); }
          var dd = f.querySelector('select[name$="' + ddN + '"]'); if (!dd) throw Object.assign(new Error(ddN + ' not found'), { changed: 1 });
          var op = [].filter.call(dd.options, function (o) { return want.v && o.value === want.v; })[0] || [].filter.call(dd.options, function (o) { return want.t && txt(o).toLowerCase() === String(want.t).toLowerCase(); })[0];
          if (!op) throw new Error('"' + (want.t || want.v) + '" is not in the ' + ddN.replace(/^ddl/, '') + ' list');
          if (dd.value !== op.value) { var L2 = formList(AF()); L2 = fset(L2, dd.name, op.value); L2 = fset(L2, '__EVENTTARGET', dd.name); L2 = fset(L2, '__EVENTARGUMENT', ''); f = await page(url(), L2); if (lost(f)) throw Object.assign(new Error('login'), { lost: 1 });
            var d2 = f.querySelector('select[name$="' + ddN + '"]'); if (!d2 || d2.value !== op.value) throw new Error(ddN + ' did not keep the choice'); } };
        try { await pick('cbNaibTehsildar', 'ddlNaibTehsildar', route.nt); await pick('cbGirdhawar', 'ddlGirdhawar', route.gq); await pick('cbPatwari', 'ddlPatwari', ph); }
        catch (e) { return e.lost ? { lost: 1 } : e.changed ? { changed: 1 } : { ok: 0, note: e.message }; }
        var rm = f.querySelector('textarea[name$="txtMemberRemarks"]'), sb = f.querySelector('input[name$="btnRemarks"]'); if (!rm || !sb) return { changed: 1 };
        var L3 = formList(AF()); L3 = fset(L3, rm.name, String(S.remark || '').replace(/[^A-Za-z0-9 ,\/-]/g, '').trim()); L3 = fset(L3, '__EVENTTARGET', ''); L3 = fset(L3, '__EVENTARGUMENT', ''); L3 = L3.filter(function (x) { return !/ScriptManager/i.test(x[0]); }); L3.push([sb.name, sb.value || 'Submit']);
        var fin = await page(url(), L3); if (lost(fin)) return { lost: 1 };
        if (/Your Review Has Been Submitted/i.test(fin.__t)) return { ok: 1 };
        return { ok: 0, note: 'Revenue Plus did not say "Your Review Has Been Submitted"' };
      } catch (e) { if (e.lost) return { lost: 1 }; if (e.changed) return { changed: 1 }; return { ok: 0, note: e.message }; }
    }
  }
};
window.__daftrRdVer = "2.7.24";
