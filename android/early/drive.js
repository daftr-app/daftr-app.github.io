/* Daftr reader (25.0.0): forwarding new JanSugam inbox applications to the Dealing Assistant, the way the BCG does it by hand.
 * It acts only when the reader, started by a click on the Daftr reader button, has left a forwarding list in this tab
 * (sessionStorage "daftrFwd", dropped after 30 minutes). Page by page: the inbox list of one service (up to 25), the
 * "Tehsildar Action Form" (only "Forward to Dealing Assistant" and the remark are filled; JanSugam's own Submit is pressed),
 * then "Successfully Submitted". Each group is logged in Daftr at once. Any other form, or any other page: it stops that
 * group and goes on. At the end it returns to Sent Applications. */
(function () {
  if (window.__daftrDrive) return; window.__daftrDrive = 1;
  var K = 'daftrFwd', rq = 0, rp = {};
  var get = function () { try { return JSON.parse(sessionStorage.getItem(K) || 'null'); } catch (e) { return null; } }, put = function (P) { sessionStorage.setItem(K, JSON.stringify(P)); };
  window.addEventListener('message', function (e) { if (e.source === window && e.data && e.data.t === 'pend20x-r' && rp[e.data.id]) { rp[e.data.id](e.data); delete rp[e.data.id]; } });
  var call = function (body) { return new Promise(function (res) { var id = 'dv' + Date.now() + (++rq), t = setTimeout(function () { delete rp[id]; res({ err: 'The Daftr extension did not answer.' }); }, 60000); rp[id] = function (m) { clearTimeout(t); res(m); }; window.postMessage({ t: 'pend20x', id: id, body: body }, location.origin); }); };
  var txt = function (n) { return n ? String(n.textContent || '').replace(/\s+/g, ' ').trim() : ''; };
  var tok = function () { return (document.querySelector('input[name="OWASP_CSRFTOKEN"]') || {}).value || (document.documentElement.innerHTML.match(/OWASP_CSRFTOKEN["'=\s]*(?:value=["'])?([A-Z0-9]{4}(?:-[A-Z0-9]{4}){7})/) || [])[1] || ''; };
  var box = null;
  function say(title, line, end, go9) { if (!document.body) return; if (!box) { box = document.createElement('div'); box.id = 'daftr-fwd'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Daftr reader'); box.style.cssText = 'position:fixed;z-index:2147483647;right:24px;top:72px;width:400px;max-width:calc(100vw - 48px);background:#fff;color:#14202E;border-radius:12px;box-shadow:0 12px 32px rgba(15,42,74,.28);padding:20px;font:15px/1.45 Inter,system-ui,Segoe UI,sans-serif;text-align:left'; document.body.appendChild(box); }
    box.textContent = ''; var h = document.createElement('b'); h.textContent = 'Daftr reader: JanSugam'; h.style.cssText = 'display:block;font-size:16px;margin-bottom:10px'; box.appendChild(h);
    var t = document.createElement('div'); t.textContent = title; t.style.cssText = 'font-weight:600;margin-bottom:6px;color:' + (end === 'ok' ? '#15803D' : end === 'warn' ? '#B45309' : end === 'err' ? '#B91C1C' : '#14202E'); box.appendChild(t);
    if (line) { var l = document.createElement('div'); l.textContent = line; l.style.cssText = 'font-size:14px;color:#475569;white-space:pre-line'; box.appendChild(l); }
    if (end && go9) { var g = document.createElement('button'); g.textContent = go9[0]; g.style.cssText = 'margin-top:14px;width:100%;min-height:44px;font:inherit;font-weight:600;border-radius:8px;border:none;background:#FFC93C;color:#02414A;cursor:pointer'; g.onclick = go9[1]; box.appendChild(g); }
    if (end) { var b = document.createElement('button'); b.textContent = 'Close'; b.style.cssText = 'margin-top:14px;width:100%;min-height:44px;font:inherit;font-weight:600;border-radius:8px;border:none;background:#02414A;color:#fff;cursor:pointer'; b.onclick = function () { box.remove(); box = null; }; box.appendChild(b); } }
  var formList = function (form) { var o = []; [].forEach.call(form.elements, function (e) { if (!e.name || e.disabled) return; var t = String(e.type || '').toLowerCase(); if (/^(submit|button|image|file|reset)$/.test(t)) return; if ((t === 'checkbox' || t === 'radio') && !e.checked) return;
    if (e.tagName === 'SELECT') { [].forEach.call(e.options, function (op, i) { if (op.selected || (!e.multiple && e.selectedIndex === i)) o.push([e.name, op.value]); }); return; } o.push([e.name, e.value]); }); return o; };
  var fset = function (L, k, v) { L = L.filter(function (x) { return x[0] !== k; }); L.push([k, v]); return L; };
  var go = function (url, L) { var f = document.createElement('form'); f.method = 'POST'; f.action = url; L.forEach(function (p) { var i = document.createElement('input'); i.type = 'hidden'; i.name = p[0]; i.value = p[1]; f.appendChild(i); }); document.body.appendChild(f); HTMLFormElement.prototype.submit.call(f); };
  var all = function (P) { return P.groups.reduce(function (a, g) { return a + g.rows.length; }, 0); };
  var okN = function (P) { return P.log.filter(function (x) { return x.ok; }).length; };
  async function logNow(items) { if (!items.length) return; await call({ action: 'rd25KFwd', portal: 'JanSugam', list: items.map(function (x) { return { ref: x.ref, to: 'Dealing Assistant', ok: x.ok, note: x.note || (x.ok && x.w) || '' }; }) }); }
  async function skip(P, note) { var g = P.groups[P.i], L = (g.now || g.rows).map(function (x) { return { ref: x.ref, ok: 0, note: note }; }); L.forEach(function (x) { P.log.push(x); }); await logNow(L); return next(P); }
  async function next(P) { P.i++; P.step = 'open'; put(P); if (P.i < P.groups.length) return openGroup(P); return end(P); }
  async function end(P) { var ok = okN(P), no = P.log.length - ok;
    await call({ action: 'rd25KDone', portal: 'JanSugam', kind: 'forward', result: no ? 'MISMATCH' : 'OK', n: ok, fwd: { ok: ok, no: no }, errs: P.log.filter(function (x) { return !x.ok; }).slice(0, 30).map(function (x) { return x.ref + ': ' + x.note; }), ver: P.ver });
    P.step = 'back'; put(P); return run(); }
  async function openGroup(P) { var g = P.groups[P.i]; say('Forwarding: service ' + (P.i + 1) + ' of ' + P.groups.length, g.sname.replace(/^Application for (the )?Issuance of /i, '') + ': ' + g.rows.length + ' to the Dealing Assistant.\nKeep this tab open.');
    try { var L = g.list.map(function (x) { return x[0] === 'OWASP_CSRFTOKEN' ? [x[0], tok() || x[1]] : x; });
      var r = await fetch('approvalApplicationList.do', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(L).toString(), signal: window.AbortSignal && AbortSignal.timeout ? AbortSignal.timeout(120000) : undefined }).then(function (x) { return x.text(); });
      var d = new DOMParser().parseFromString(r, 'text/html'), lf = d.forms.applicationListForm; if (!lf) return skip(P, 'The inbox list of this service did not open');
      var ids = [].map.call(d.querySelectorAll('input[name="approvedApplication"]'), function (c) { return c.value; }), want = g.rows.filter(function (x) { return ids.indexOf(x.id) >= 0; }), gone = g.rows.filter(function (x) { return ids.indexOf(x.id) < 0; }).map(function (x) { return { ref: x.ref, ok: 0, note: 'No longer in the inbox' }; });
      gone.forEach(function (x) { P.log.push(x); }); await logNow(gone); if (!want.length) return next(P); g.now = want;
      var L2 = formList(lf); [['bulkIds', want.map(function (x) { return x.id; }).join(',')], ['processFlowId', g.task], ['spdiStateId', '1'], ['spdiServiceId', g.svc], ['taskName', g.tname], ['OWASP_CSRFTOKEN', tok()]].forEach(function (x) { L2 = fset(L2, x[0], x[1]); });
      P.step = 'form'; P.at = Date.now(); put(P); go('renderOfficialForm.do', L2);
    } catch (e) { return skip(P, 'JanSugam did not answer: ' + e.message); } }
  async function onForm(P) { var g = P.groups[P.i], f = document.forms.OfficialForm;
    if (!f) return skip(P, 'The Tehsildar Action Form did not open');
    var radio = [].filter.call(f.querySelectorAll('input[type="radio"][data-type="action"]'), function (r) { return /forward to dealing assistant/i.test(txt(r.closest('label') || r.parentElement)); })[0], rm = f.querySelector('textarea[data-type="remarks"]'), sb = document.getElementById('SubmitButton') || f.querySelector('button[type="submit"]');
    var bulk = (f.querySelector('input[name="bulkIds"]') || {}).value || '', ids = (g.now || g.rows).map(function (x) { return x.id; });
    if (!radio || !rm || !sb) return skip(P, 'The form has no "Forward to Dealing Assistant" choice: left for the BCG');
    if (!ids.every(function (id) { return bulk.split(',').indexOf(id) >= 0; })) return skip(P, 'The form did not carry these applications: nothing done');
    var other = [].filter.call(f.querySelectorAll('[required]'), function (x) { if (x === rm || x.getAttribute('data-type') === 'action' || x.type === 'hidden' || x.disabled) return false; if (x.offsetParent === null) return false; if (x.type === 'radio' || x.type === 'checkbox') return !f.querySelector('input[name="' + x.name + '"]:checked'); return !String(x.value || '').trim(); });
    if (other.length) return skip(P, 'The form asks for more than the remark: left for the BCG');
    say('Forwarding: service ' + (P.i + 1) + ' of ' + P.groups.length, ids.length + ' to the Dealing Assistant. Pressing Submit.');
    radio.click(); radio.checked = true; rm.value = g.remark || P.remark; ['input', 'change', 'keyup'].forEach(function (ev) { rm.dispatchEvent(new Event(ev, { bubbles: true })); radio.dispatchEvent(new Event(ev, { bubbles: true })); });
    window.confirm = function () { return true; };   // only on this form, only for this Submit
    P.step = 'sent'; P.at = Date.now(); put(P); setTimeout(function () { sb.click(); }, 400);
    setTimeout(function () { var Q = get(); if (Q && Q.step === 'sent' && Q.i === P.i && document.forms.OfficialForm) { Q.step = 'open'; put(Q); skip(Q, 'JanSugam did not accept the form'); } }, 30000); }
  async function onSent(P) { var g = P.groups[P.i], ok = /Successfully Submitted/i.test(txt(document.body)), L = (g.now || g.rows).map(function (x) { return { ref: x.ref, ok: ok ? 1 : 0, w: g.w || '', note: ok ? '' : 'JanSugam did not say "Successfully Submitted"' }; });
    L.forEach(function (x) { P.log.push(x); }); await logNow(L); return next(P); }
  /* 30.1 a daily reading cut short by a logout: after the next login, within the hour, it goes on by itself. Not when a file is being opened: that comes first */
  var DK = 'daftrD', mark9 = function () { try { localStorage.setItem(DK, JSON.stringify({ t: Date.now() })); } catch (e) {} };
  var goOn9 = function () { var m = null; try { m = JSON.parse(localStorage.getItem(DK) || 'null'); } catch (e) {} if (!m) return false; if (!(Date.now() - (Number(m.t) || 0) < 60 * 60000)) { localStorage.removeItem(DK); return false; }
    try { if (sessionStorage.getItem('daftrNext')) return false; } catch (e) {} if (!tok() || ![].some.call(document.querySelectorAll('a'), function (x) { return /^\s*sent applications?\s*$/i.test(txt(x)); })) return false;
    localStorage.removeItem(DK); window.postMessage({ t: 'daftr-run', kind: 'daily' }, location.origin); return true; };
  /* 30.0.2 a daily reading opens the Inbox first and comes back to Sent Applications (rd25bm.js, daftrInb): on each of the two pages the reader is started again */
  var INB = 'daftrInb', inb = function () { try { var C = JSON.parse(sessionStorage.getItem(INB) || 'null'); return C && Date.now() - C.t < 45 * 60000 ? C : null; } catch (e) { return null; } };
  var chainGo = function () { var C = inb(); if (!C) return goOn9(); if (!tok() && /log ?in|sign in|captcha/i.test(txt(document.body).slice(0, 800))) { sessionStorage.removeItem(INB); if (window.__daftrCall) window.__daftrCall('progress', { t: 'Reading stopped: JanSugam logged you out', l: (C.msg ? C.msg + ' ' : '') + 'What was read is kept. Log in, and Daftr goes on by itself.', end: 'end', res: 'OUT', k: 'daily' }).then(function (r) { if (!(r && r.ok)) mark9(); }, mark9); else mark9(); return; }
    if (C.asked || !(C.step === 'in' ? /\/approval(Service|Application)List/i : /wfpapprovedServiceList/i).test(location.pathname)) return; C.asked = 1; sessionStorage.setItem(INB, JSON.stringify(C)); window.postMessage({ t: 'daftr-run' }, location.origin); };
  /* forwarded: back to Sent Applications, where the reading goes on */
  var toSent = function (P) { var ok = okN(P), no = P.log.length - ok, m = 'Inbox: ' + ok + ' forwarded to the Dealing Assistant' + (no ? ', ' + no + ' not: ' + P.log.filter(function (x) { return !x.ok; }).slice(0, 3).map(function (x) { return x.ref + ' (' + x.note + ')'; }).join('; ') : '') + '.'; sessionStorage.setItem(INB, JSON.stringify({ t: Date.now(), step: 'sent', msg: m })); say('Forwarded ' + ok, 'Now Sent Applications.');
    var a = [].filter.call(document.querySelectorAll('a'), function (x) { return /^\s*sent applications?\s*$/i.test(txt(x)); })[0]; if (a) a.click(); else go('wfpapprovedServiceList.do', [['OWASP_CSRFTOKEN', tok()]]); };
  async function run() { var P = get(); if (!P) { try { var O = JSON.parse(sessionStorage.getItem('daftrOld') || 'null'); if (O && /wfpapprovedServiceList/i.test(location.pathname)) { sessionStorage.removeItem('daftrOld'); if (Date.now() - O.t < 5 * 60000) return window.postMessage({ t: 'daftr-run', kind: 'old' }, location.origin); } } catch (e) {} return chainGo(); }   // 30.0 reading older applications goes on after the page was opened again
    if (Date.now() - (P.t || 0) > 30 * 60000) { sessionStorage.removeItem(K); return; }
    var login = !tok() && /log ?in|sign in|captcha/i.test(txt(document.body).slice(0, 800));
    if (login) { sessionStorage.removeItem(K); await call({ action: 'rd25KDone', portal: 'JanSugam', kind: 'forward', result: 'STOPPED', n: okN(P), why: 'JanSugam login ended while forwarding', ver: P.ver }); return say('JanSugam logged you out', okN(P) + ' were forwarded. Log in, and Daftr goes on by itself with the rest.', 'warn', ['Go on', function () { mark9(); location.href = 'https://jansugam.jk.gov.in/'; }]); }
    if (P.step === 'back' && P.led) { sessionStorage.removeItem(K); return toSent(P); }
    if (P.step === 'back') { sessionStorage.removeItem(K); var ok = okN(P), no = P.log.length - ok;
      return say(no ? 'Forwarded ' + ok + ', not forwarded ' + no : 'Forwarded ' + ok + ' to the Dealing Assistant', (P.msg || '') + (no ? '\nNot forwarded: ' + P.log.filter(function (x) { return !x.ok; }).slice(0, 5).map(function (x) { return x.ref + ' (' + x.note + ')'; }).join('; ') + (no > 5 ? '…' : '') + '. Listed in Daftr.' : ''), no ? 'warn' : 'ok'); }
    if (P.step === 'open') return openGroup(P);
    if (P.step === 'form') return onForm(P);
    if (P.step === 'sent') { if (document.forms.OfficialForm && !/Successfully Submitted/i.test(txt(document.body))) return; return onSent(P); } }
  window.addEventListener('message', function (e) { if (e.source === window && e.data && e.data.t === 'daftr-fwd-go') run(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
