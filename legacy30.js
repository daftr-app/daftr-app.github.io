/* TehsilOS 13 – the older screens, inside the new shell (app.html) or on their own (field staff, until Stage 2). */
"use strict";
/* 18.2.0: the older screens send this phone's key too, so the office's phone approval covers them */
(function () { const f = window.fetch; if (!f || f.__ph18) return;
  const info = () => { let k = ''; try { k = localStorage.getItem('ph18') || ''; } catch (e) {} if (!k) return null; const u = navigator.userAgent;
    return { key: k, k: /Android|iPhone|iPad|iPod|Mobile/i.test(u) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'PHONE' : 'PC', m: (/Android [^;]+; ([^)]+?)(?: Build|\))/.exec(u) || [])[1] || (/iPhone/.test(u) ? 'iPhone' : 'Computer') }; };
  const g = function (url, o) { try { if (o && o.method === 'POST' && typeof o.body === 'string' && o.body.charAt(0) === '{' && !/"ph":/.test(o.body)) { const p = info(); if (p) { const b = JSON.parse(o.body); b.ph = p; o = Object.assign({}, o, { body: JSON.stringify(b) }); } } } catch (e) {} return f.call(this, url, o); };
  g.__ph18 = 1; window.fetch = g; })();
(function () {
const Q = new URLSearchParams(location.search), EMBED = Q.has('embed') && window.parent !== window;
const SHELL = ['teh', 'nt', 'da', 'oq', 'gq', 'ph'];
const rk = () => { try { return (window.T12X && T12X.rk29 && T12X.rk29()) || ''; } catch (e) { return ''; } };
const _login = VIEWS.login;
/* 13.2.2: a DC office report (village / village claimed / sub-district summary) chosen in Portal data › Bucket lists is saved as a DC report, not refused */
try { const _ppf = parsePortalFile; parsePortalFile = async function (file) {
  /* 13.2.4: the claimed-details file has every bucket-list column too; taken as an unclaimed list it marks the whole village "ID made" */
  let cl = false; try { const wb = XLSX.read(await file.arrayBuffer(), { type: 'array', sheetRows: 8 }), A = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: '' });
    cl = A.some(r => { const h = r.map(x => String(x).trim().toLowerCase()); return h.indexOf('bucket id') >= 0 && (h.indexOf('aadhaar name') >= 0 || h.indexOf('enrollement number') >= 0 || h.indexOf('farmer id') >= 0); }); } catch (x) {}
  if (cl) throw new Error(file.name + ' is the portal’s CLAIMED details file (it has Aadhaar Name / Farmer ID). Bucket lists take only the UNCLAIMED details file. Upload claimed and unclaimed files together in Portal reports.');
  try { return await _ppf.apply(this, arguments); }
  catch (e) { let k = null; try { k = OFFICE8() && typeof dcKind15 === 'function' ? await dcKind15(file) : null; } catch (x) {}
    if (k && k.rows && k.rows.length) { await dcx15Upload(file, k); throw new Error('This is a DC office ' + (k.kind === 'SUBDIST' ? 'sub-district' : 'village') + ' report, not a bucket list. It has been saved to the DC figures (Home and the DC pack use it). Nothing to apply here.'); }
    throw e; } }; } catch (e) {}
/* 13.2.1: portal files may take the server a few minutes; wait for them, and never call a slow server "no internet" */
const SLOW30 = /^(uploadApply|regApply|pmkApply|uploadReg|uploadPreview|dcx15Save|dcSheet10Save)$/;
try { const _api0 = api; api = async function (a, p, t) {
  if (SLOW30.test(a)) t = Math.max(Number(t) || 0, 330000);
  try { return await _api0.call(this, a, p, t); }
  catch (e) { const m = String(e && e.message || '');
    if (a === 'uploadApply' && /^BIGDROP: /.test(m)) { const txt = m.replace(/^BIGDROP: /, '');
      if (rk() === 'teh' && window.confirm(txt + '\n\nApply anyway? Only if you are sure this is the complete UNCLAIMED list.')) return await _api0.call(this, a, Object.assign({}, p, { force: 1 }), t);
      throw new Error(txt + (rk() === 'teh' ? '' : ' Ask the Tehsildar if this file is right.')); } if (SLOW30.test(a) && navigator.onLine && /No internet connection/i.test(String(e && e.message))) throw new Error('The server took too long to answer. It may still be working on the file: wait 3 minutes and look at the dates on this page before trying again.'); throw e; } }; } catch (e) {}
/* a front-end patch (13.1.1) runs on the 13.1 server: only a different major.minor means the server needs pasting */
try { let _sv = S.srv92; const mm = x => String(x || '').split('.').slice(0, 2).join('.');
  Object.defineProperty(S, 'srv92', { configurable: true, get: () => _sv, set: v => { _sv = v && mm(v) === mm(APP_V) ? APP_V : v; } }); S.srv92 = _sv; } catch (e) {}

if (!EMBED) {
  if (Q.has('board') || Q.has('practice')) return;
  /* the log-in lives in the new app; office staff use the new app */
  VIEWS.login = function () { if (!S.session) { location.replace('app.html'); return; } return _login.apply(this, arguments); };
  const _r = render; let checked = false;
  render = async function () { if (!checked && S.session && S.boot) { checked = true; let noph = false; try { noph = !!sessionStorage.getItem('os:noph'); } catch (e) {} if (SHELL.indexOf(rk()) >= 0 && !(noph && rk() === 'ph')) { location.replace('app.html'); return; } } return _r.apply(this, arguments); };
  return;
}

/* ---------- inside the shell ---------- */
document.documentElement.classList.add('emb30');
/* 18.0.1: inside the new shell the old field-staff lock ("Welcome back, type your PIN") never shows: sign-in is the shell's */
try { maybeLock = async function () {}; } catch (e) {}
const st = document.createElement('style');
st.textContent = 'html.emb30 #bar,html.emb30 #nav10,html.emb30 #bnav,html.emb30 #netbar,html.emb30 #upd,html.emb30 #up30,html.emb30 #m28h,html.emb30 #pwn95,html.emb30 .pwn95,html.emb30 #dp17,html.emb30 .dp17{display:none!important}'
  + 'html.emb30 body,html.emb30 body.ui26{padding:0!important;margin:0!important}html.emb30 #view{padding-top:0!important;margin-left:0!important;padding-left:0!important;padding-bottom:24px!important;max-width:none!important}@media (max-width:899px){html.emb30 #view{padding-bottom:110px!important}}'
  + '@media (max-width:899px){html.emb30 #task7{top:8px!important;bottom:auto!important;z-index:99}}' + 'html.emb30 body.ui26 #view{margin-left:0!important;padding-left:0!important}@media (min-width:900px){html.emb30 body.ui26 #view,html.emb30 #view{margin-left:0!important}}';
document.head.appendChild(st);
/* 16.4 step 5: the older screens in the new look (Inter, navy, white cards with a hairline, chips, one title in the top bar) */
const st16 = document.createElement('style');
st16.textContent = [
 "@font-face{font-family:Inter;font-weight:400;font-display:swap;src:url(fonts/inter-400.woff2) format('woff2')}@font-face{font-family:Inter;font-weight:500;font-display:swap;src:url(fonts/inter-500.woff2) format('woff2')}@font-face{font-family:Inter;font-weight:600;font-display:swap;src:url(fonts/inter-600.woff2) format('woff2')}@font-face{font-family:Inter;font-weight:700;font-display:swap;src:url(fonts/inter-700.woff2) format('woff2')}@font-face{font-family:'Source Serif 4';font-weight:600;font-display:swap;src:url(fonts/serif-600.woff2) format('woff2')}",
 "html.emb30[class]{--ac:#0F2A4A}","html.emb30 .sheet-in button{max-width:100%;white-space:normal;text-align:left}",
 "html.emb30 body{background:#F3F5F8!important;color:#14202E}",
 "html.emb30 #view,html.emb30 #view button,html.emb30 #view input,html.emb30 #view select,html.emb30 #view textarea,html.emb30 .sheet-in,html.emb30 .sheet-in button{font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif!important}",
 "html.emb30 #view .t12 h1,html.emb30 #view .tp10 b{font-family:'Source Serif 4',Georgia,serif!important;font-weight:600!important;color:#14202E!important}",
 /* cards */
 "html.emb30 #view .t12 .cd,html.emb30 #view .pd10 .c10{background:#fff!important;border:1px solid #DCE2EA!important;border-radius:12px!important;box-shadow:none!important}",
 "html.emb30 #view .pd10 .h10 h2,html.emb30 #view .t12 .cd h3{font-size:14px!important;font-weight:600!important;color:#14202E!important}",
 /* tabs as chips */
 "html.emb30 #view .t12 .seg{display:flex!important;flex-wrap:wrap;gap:8px!important;border:0!important;background:none!important;overflow:visible!important}",
 "html.emb30 #view .t12 .seg button{flex:0 0 auto!important;min-height:36px!important;padding:0 14px!important;border-radius:999px!important;border:1px solid #DCE2EA!important;background:#fff!important;color:#14202E!important;font-weight:500!important;font-size:13px!important}",
 "html.emb30 #view .t12 .seg:not(.g):not(.r) button.on{background:#0F2A4A!important;border-color:#0F2A4A!important;color:#fff!important}",
 "html.emb30 #view .t12 .seg.g button.on{background:#E6F4EA!important;border-color:#15803D!important;color:#15803D!important}html.emb30 #view .t12 .seg.r button.on{background:#FDECEC!important;border-color:#B91C1C!important;color:#B91C1C!important}",
 /* buttons: navy, one shape */
 "html.emb30 #view .btn12:not(.gh),html.emb30 #view .b1w,html.emb30 .sheet-in .btn-primary,html.emb30 #view .btn-primary{background:#0F2A4A!important;color:#fff!important;border-radius:12px!important;font-weight:600!important;font-size:15px!important;min-height:48px;box-shadow:none!important}",
 "html.emb30 #view .btn12.gh{background:#fff!important;color:#14202E!important;border:1px solid #DCE2EA!important;border-radius:12px!important;font-weight:600!important}",
 "html.emb30 #view .pd10 > .tp10 .b1w{width:auto!important;flex:none;padding:0 18px!important;min-height:44px!important}html.emb30 #view .b1w[disabled],html.emb30 #view .btn12[disabled]{background:#CAD4DC!important;color:#5B6778!important}",
 /* status labels */
 "html.emb30 #view .st14{font-weight:600!important;font-size:11px!important}html.emb30 #view .st14.r{background:#FDECEC!important;color:#B91C1C!important}html.emb30 #view .st14.a{background:#FEF3E2!important;color:#B45309!important}html.emb30 #view .st14.g{background:#E6F4EA!important;color:#15803D!important}",
 "html.emb30 #view .dl14{padding:11px 0!important;border-bottom:1px solid #EEF1F5!important}html.emb30 #view .dl14:last-child{border-bottom:0!important}html.emb30 #view .dl14.late b{color:#14202E!important}html.emb30 #view .dl14 b{font-weight:600!important;font-size:14px}html.emb30 #view .dl14 small{color:#5B6778!important;font-size:12px}",
 "html.emb30 #view .t12 button.cd{padding:12px 14px!important}html.emb30 #view .t12 .mu,html.emb30 #view .t12 .sub,html.emb30 #view .hint{color:#5B6778!important}",
 /* figure tiles as one strip (up to 4) */
 "html.emb30 #view .t12 > .g2:not(:has(> :nth-child(5))){display:grid!important;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);grid-template-columns:none!important;gap:0!important;background:#fff;border:1px solid #DCE2EA;border-radius:12px;overflow:hidden}",
 "html.emb30 #view .t12 > .g2:not(:has(> :nth-child(5))) > .k{background:none!important;border:0!important;border-right:1px solid #EEF1F5!important;border-radius:0!important;box-shadow:none!important;padding:10px!important;min-height:0!important}",
 "html.emb30 #view .t12 > .g2:not(:has(> :nth-child(5))) > .k:last-child{border-right:0!important}html.emb30 #view .t12 > .g2 > .k b{font-size:20px!important;font-weight:700!important;line-height:1.2}html.emb30 #view .t12 > .g2 > .k span{font-size:11.5px!important;line-height:1.25;color:#5B6778!important}",
 /* phone: the title is in the top bar */
 "@media (max-width:899px){html.emb30 #view .t12{padding:14px 14px 20px!important}html.emb30 #view .dup30,html.emb30 #view .pd10 > .tp10 > span{display:none!important}html.emb30 #view .pd10{padding:14px 14px 20px!important;gap:12px!important}html.emb30 #view .pd10 > .tp10{justify-content:flex-end}html.emb30 #view .pd10 > .tp10 .b1w{width:auto;min-height:40px!important;padding:0 16px}}",
 /* 18.0: rows, lists, fields and labels the same as the new screens (frozen 08 Dec: no old look anywhere) */
 "html.emb30 #view .t12 .cd .row:not(.cd),html.emb30 #view .t12 .cd button.row:not(.cd){display:flex!important;align-items:center!important;justify-content:space-between!important;gap:10px!important;width:100%!important;box-sizing:border-box!important;min-height:52px!important;padding:12px 2px!important;margin:0!important;border:0!important;border-bottom:1px solid #EEF1F5!important;border-radius:0!important;background:none!important;box-shadow:none!important;text-align:left!important;font-size:15px!important;font-weight:600!important;color:#14202E!important}",
 "html.emb30 #view .t12 .cd .row:last-child{border-bottom:0!important}html.emb30 #view .t12 .row > span:first-child{flex:1;min-width:0;overflow-wrap:anywhere}html.emb30 #view .t12 .row > span:last-child:not(:first-child){flex:none;white-space:nowrap}",
 "html.emb30 #view .t12 .row small,html.emb30 #view .t12 .cd small{display:block!important;font-size:12.5px!important;font-weight:400!important;color:#5B6778!important;margin-top:2px!important;line-height:1.35!important}",
 "html.emb30 #view .t12 .cd .cd{border:0!important;border-bottom:1px solid #EEF1F5!important;border-radius:0!important;margin:0!important;padding:12px 2px!important}html.emb30 #view .t12 .cd .cd:last-child{border-bottom:0!important}",
 "html.emb30 #view .t12 input:not([type=checkbox]):not([type=radio]):not([type=file]),html.emb30 #view .t12 select,html.emb30 #view .t12 textarea{min-height:48px!important;border:1px solid #CBD5E1!important;border-radius:12px!important;padding:10px 14px!important;font-size:15px!important;background:#fff!important;box-sizing:border-box!important;max-width:100%!important}",
 "html.emb30 #view .t12 label.f{font-size:13px!important;font-weight:600!important;color:#14202E!important;margin-top:12px!important}",
 "html.emb30 #view .t12 .pill{font-size:12px!important;font-weight:600!important;padding:3px 9px!important;border-radius:999px!important;border:0!important}html.emb30 #view .t12 .pill.ok{background:#E6F4EA!important;color:#15803D!important}html.emb30 #view .t12 .pill.wt{background:#FFF1D6!important;color:#9A4A00!important}",
 "html.emb30 #view .t12 p.hint{text-align:left!important;font-size:12.5px!important;color:#5B6778!important}html.emb30 #view .t12 .wrn{background:#FFF7E6!important;color:#7A3E00!important;border:1px solid #F5D9A8!important;border-radius:12px!important;padding:10px 14px!important}",
 "html.emb30 #view .t12 table{width:100%;border-collapse:collapse;font-size:13.5px}html.emb30 #view .t12 th{font-size:12px!important;color:#5B6778!important;font-weight:600!important;text-align:left}html.emb30 #view .t12 td,html.emb30 #view .t12 th{padding:9px 8px!important;border-bottom:1px solid #EEF1F5!important}",
,
 /* 18.0: Reports (rep8) tiles become plain rows in one card, as on the frozen board O-Reports */
 "html.emb30 #view .bg10{display:flex!important;flex-direction:column!important;gap:0!important;background:#fff;border:1px solid #E4E8EE;border-radius:14px;overflow:hidden;margin:12px 0}html.emb30 #view .bg10 .tl10{display:flex!important;flex-direction:column!important;align-items:flex-start!important;text-align:left!important;background:#fff!important;border:0!important;border-bottom:1px solid #EEF1F5!important;border-radius:0!important;padding:13px 40px 13px 16px!important;min-height:0!important;box-shadow:none!important;position:relative}html.emb30 #view .bg10 .tl10:last-child{border-bottom:0!important}html.emb30 #view .bg10 .tl10 svg{display:none!important}html.emb30 #view .bg10 .tl10 b{font-size:15px!important;color:#0F2A4A!important;font-weight:600!important}html.emb30 #view .bg10 .tl10 small{font-size:13px!important;color:#5B6778!important;font-weight:400!important}html.emb30 #view .bg10 .tl10:after{content:'›';position:absolute;right:16px;top:50%;transform:translateY(-50%);color:#9AA4B2;font-size:20px}"
,
 /* 18.0.4: selected chips and dark buttons in navy, as on the boards */
 "html.emb30 #view .sg10 button.on,html.emb30 #view .wd10 button.on,html.emb30 #view .dkb10{background:#0F2A4A!important;color:#fff!important;border-color:#0F2A4A!important}html.emb30 #view .wd10 button.on *{color:#fff!important}"
,
 /* 18.0.4: Camps as on the board: the plan for tomorrow first, the suggested villages after it */
 "html.emb30 #view .pd10:has(> #cs15){display:flex;flex-direction:column}html.emb30 #view .pd10 > #cs15{order:99;margin-top:14px}html.emb30 #view .pd10 > .tp10{order:-1}"
].join('');
document.head.appendChild(st16);

const post = m => { try { parent.postMessage(m, location.origin); } catch (e) {} };
const NATIVE = { tos12: 1, inbox12: 1, mods28: 1, users: 1, staff94: 1, pin: 'os-pin', dir14: 'dir14', day19: 'os-fid', svm12: 'svm12', c25: 'c25', m28: 'm28', ins19: 'ins19', m28m: 'm28m', m28e: 'm28e', rep8: 'rep8', pp19: 'pp19', portal: 'pp19', reg14: 'reg14', ins19x: 'ins19x', ppl83: 'ppl83', mast12: 'mast12', svmv12: 'svmv12', svmc12: 'svmc12', svmr12: 'svmr12', svml12: 'svml12' };
/* 18.0.5: Reports is a native list (board O-Reports); each row opens the old page under the name rep8x and runs that one
 * report, so the files are made by exactly the same code as before */
try { const _rep8 = VIEWS.rep8; VIEWS.rep8x = async function (a) { await _rep8(a || {}); const want = a && (a.sel || a.txt); if (!want) return;
  let n = 0; const tick = () => { n++; const b = a.sel ? document.querySelector('#view ' + a.sel) : [...document.querySelectorAll('#view button')].find(x => (x.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase().indexOf(String(a.txt).toLowerCase()) === 0 && (!a.sec || ((x.closest('section') || {}).textContent || '').replace(/\s+/g, ' ').trim().toLowerCase().indexOf(String(a.sec).toLowerCase()) === 0));
    if (b) { b.scrollIntoView({ block: 'center' }); b.click(); } else if (n < 20) setTimeout(tick, 250); }; setTimeout(tick, 150); }; } catch (e) {}
/* 18.0.4: the old per-tehsil accent (rust for Kastigarh, teal for Assar) gives way to the 18.0 palette; pending stays amber */
try { TC10.T_KASTIGARH = ['#D4892A', '#FBF0E1']; TC10.T_ASSAR = ['#D4892A', '#FBF0E1']; } catch (e) {}
/* 18.0: the Patwari's old Farmer ID home opens the new Farmer ID screen */
try { if (rk() === 'ph') NATIVE.home = 'os-pfid'; } catch (e) {}
S.t12Landed = 1;
let gotGo = false, hadSession = false, readySent = false;
function ready() { if (!readySent) { readySent = true; post({ cmd: 'ready' }); } }
const NAME16 = { dir14: 'Directions', m28: 'Other meetings', svm12: 'SVAMITVA', c25: 'Certificates', camps10: 'Camps', cov10: 'Coverage', rep8: 'Reports', rep8x: 'Reports' };
function titleOut() { const c16 = current(); const t = $('#title'); let x = ''; if (t) { const n = t.firstChild; x = (n && n.nodeType === 3 ? n.textContent : n ? n.textContent : '') || t.textContent; } x = String(x).trim(); if (!x || x === 'TehsilOS') { const h = $('#view h1'); if (h) x = h.textContent.trim().slice(0, 40); }
  if (c16 && NAME16[c16.name] && NAV.stack.length === 1) x = NAME16[c16.name];
  try { const top = NAV.stack.length === 1 && c16 && NAME16[c16.name]; $$('#view .t12 > h1').forEach((h, i) => { const dup = (i === 0 && top) || h.textContent.trim() === x; h.classList.toggle('dup30', !!dup); const p = h.previousElementSibling; if (p && p.matches('p.sub') && !p.previousElementSibling) p.classList.toggle('dup30', !!dup); }); } catch (e) {}
  try { $$('#view .t12 > p.sub').forEach(p => { if (/^TEHSILOS\b/i.test(p.textContent)) p.textContent = p.textContent.replace(/^TEHSILOS/i, 'DAFTR'); }); } catch (e) {}
  if (c16 && c16.name === 'dir14') { const b = $('#dn14'); if (b && b.textContent.trim() === 'Direct') b.textContent = '+ Give a direction'; }
  post({ cmd: 'title', title: x, depth: NAV.stack.length }); }

const _go = go;
go = function (n, a) { if (NATIVE[n]) { post({ cmd: 'open', name: typeof NATIVE[n] === 'string' ? NATIVE[n] : n, args: a || {} }); return; } return _go.apply(this, arguments); };
const _render = render;
render = async function () {
  if (S.session) hadSession = true;
  const c = current();
  if (!gotGo && c && c.name !== 'login') { ready(); return; }   // wait for the shell to say which screen
  if (c && NATIVE[c.name] && NAV.stack.length === 1) { post({ cmd: 'open', name: typeof NATIVE[c.name] === 'string' ? NATIVE[c.name] : c.name, args: c.args || {} }); return; }
  try { return await _render.apply(this, arguments); } finally { titleOut(); }
};
VIEWS.login = function () { $('#view').innerHTML = ''; if (hadSession || gotGo) post({ cmd: S.session ? 'logout' : 'expired' }); ready(); };
try { afterLoginCards = function () {}; } catch (e) {}
try { upd83 = function () {}; } catch (e) {}
/* 16.4: the older app's one-time "What's new" sheets describe changes from months ago; inside the new app they only get in the way */
try { const _os16 = openSheet; openSheet = function (f) { try { const o = typeof f === 'function' ? f() : f; if (o && /<h2 class="nm">(What’s new|New: the register|Naya)/.test(String(o.html || ''))) return; } catch (e) {} return _os16.apply(this, arguments); }; } catch (e) {}   // the shell shows the update banner
try { needPin = function () { return false; }; } catch (e) {}

window.addEventListener('message', e => {
  if (e.origin !== location.origin || e.source !== parent) return; const m = e.data || {};
  if (m.cmd === 'go') { gotGo = true; try { closeAllSheets(); } catch (x) {} NAV.stack = [{ name: m.name, args: m.args || {} }]; history.replaceState({ v: 1 }, ''); window.scrollTo(0, 0); render(); }
  else if (m.cmd === 'back') { if (typeof SHEET !== 'undefined' && SHEET) { try { closeAllSheets(); } catch (x) {} return; } if (NAV.stack.length > 1) history.back(); }
  else if (m.cmd === 'quiet') { try { window.Q30 && Q30.quiet('back'); } catch (x) {} }
});
/* 20.2.0 no screen of this older part is shown any more. It stays loaded out of sight only because its file makers give exactly
 * the figures the DC and ACR offices are used to: the new screens ask for a maker by name and get the finished files back. */
window.ENG20 = { x: n => (0, eval)(n), busy: 0, onStep: null, said: [],
  ok: () => !!(S.session && S.boot),
  sync: async () => { try { const b = await kget('boot'); if (b) S.boot = b; const z = await kget('session'); if (z) S.session = z; } catch (e) {} },
  files: [], run: async function (f) { const E = window.ENG20; E.files = []; E.said = []; E.busy++; try { const t = await f(); await new Promise(r => setTimeout(r, 120)); if (t && t.status === 'err') throw new Error(t.msg || 'Could not make the file.'); const L = (t && t.files && t.files.length ? t.files : []).map(x => ({ name: x.name, blob: x.blob })); E.files.forEach(x => { if (!L.some(y => y.name === x.name)) L.push(x); }); if (!L.length && E.said.length) throw new Error(E.said[E.said.length - 1]); return { files: L, msg: t && t.msg || '' }; } finally { E.busy--; E.onStep = null; } } };
try { const _dt = drawTask; drawTask = function (t) { if (ENG20.busy) { try { const i = (t.steps || []).findIndex(x => x.st === 'run'); if (ENG20.onStep && i >= 0) ENG20.onStep(t.steps[i].label, i, t.steps.length); } catch (e) {} return; } return _dt.apply(this, arguments); }; } catch (e) {}
try { const _dn = dlNow13; dlNow13 = function (b, n) { if (ENG20.busy) { ENG20.files.push({ name: n, blob: b }); return; } return _dn.apply(this, arguments); }; } catch (e) {}
try { const _ad = addFile; addFile = function (b, n) { if (ENG20.busy) { ENG20.files.push({ name: n, blob: b }); } return _ad.apply(this, arguments); }; } catch (e) {}
try { const _fg = freshGate; freshGate = function (t, k, f) { return ENG20.busy ? f() : _fg.apply(this, arguments); }; } catch (e) {}
try { const _fl = fail; fail = function (m) { if (ENG20.busy) { ENG20.said.push(String(m || '')); return; } return _fl.apply(this, arguments); }; } catch (e) {}
try { const _cl = HTMLAnchorElement.prototype.click, _ou = URL.createObjectURL.bind(URL), UB = new Map(); URL.createObjectURL = function (b) { const u = _ou(b); if (b && b.size != null) { UB.set(u, b); if (UB.size > 30) UB.delete(UB.keys().next().value); } return u; };
  HTMLAnchorElement.prototype.click = function () { if (ENG20.busy && this.download && UB.has(this.href)) { ENG20.files.push({ name: this.download, blob: UB.get(this.href) }); return; } return _cl.apply(this, arguments); }; } catch (e) {}
/* if the start-up has nothing to draw (no boot yet), still tell the shell the frame is here */
setTimeout(ready, 4000);
})();
