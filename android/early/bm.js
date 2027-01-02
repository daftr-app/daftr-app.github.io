/* the Daftr reader, in the Daftr app */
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

window.__daftrRd = function daftrRd(DA, VER, API, KEY, TID, EXT, OPT) {
  OPT = OPT || {};
  var host = location.hostname, isJS = host === 'jansugam.jk.gov.in', isRP = host === 'revenue.jk.gov.in', isAA = host === 'aas.jk.gov.in', isRC = host === 'rccms.jk.gov.in', PORTAL = isJS ? 'JanSugam' : isAA ? 'Auto Appeal' : isRC ? 'RCCMS' : 'Revenue Plus', OLD = OPT.kind === 'old', KIND = OLD && isJS ? 'old' : OPT.kind === 'year' || (OLD && isRP) ? 'year' : 'daily';   // 30.0 old: every quarter back to the first application (JanSugam); the full list and the finished files' own pages (Revenue Plus)
  var BTN = OPT.app ? 'Daftr reader' : EXT ? 'the Daftr reader button' : 'the Daftr reader bookmark';   // 29.10.1 the app's own button
  if (!isJS && !isRP && !isAA && !isRC) { alert('Open JanSugam, Revenue Plus, RCCMS or the Auto Appeal System, log in with the office login, then click ' + BTN + ' again.'); return; }
  if (window.__drd) return; window.__drd = 1; var ME = window.__drdN = (window.__drdN || 0) + 1;   // 30.0.2 the box of an earlier reading goes when a new one starts (22:43 on 1 Jan: two ends stood on the screen)
  [].forEach.call(document.querySelectorAll('#daftr-rd'), function (x) { x.remove(); });
  var DO = DA.replace(/^(https?:\/\/[^/]+).*$/, '$1'), box = document.createElement('div');
  box.id = 'daftr-rd'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Daftr reader');
  box.style.cssText = 'position:fixed;z-index:2147483647;right:24px;top:72px;width:400px;max-width:calc(100vw - 48px);max-height:calc(100vh - 96px);overflow:auto;background:#fff;color:#14202E;border-radius:12px;box-shadow:0 12px 32px rgba(15,42,74,.28);padding:20px;font:15px/1.45 Inter,system-ui,Segoe UI,sans-serif;text-align:left';
  [['display', 'block'], ['visibility', 'visible'], ['opacity', '1'], ['position', 'fixed'], ['z-index', '2147483647']].forEach(function (p) { box.style.setProperty(p[0], p[1], 'important'); });   // a portal's own style cannot hide it
  document.body.appendChild(box);
  var el = function (tag, css, txt) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
  var stop = false, done = false, YR = '', again = function (on) { if (!APP || !OLD || !isJS) return; try { if (on) localStorage.setItem('daftrY', JSON.stringify({ t: Date.now(), y: YR })); else localStorage.removeItem('daftrY'); } catch (x) {} };   // 30.0.2 a year cut short by a logout goes on by itself after the next login (portal.js)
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
  var keep = function () { if (window.__drdN !== ME) { shut = true; box.remove(); return; } if (shut || box.isConnected) return; gone++; try { ((gone > 1 ? null : document.body) || document.documentElement).appendChild(box); } catch (x) {} };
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
  /* res: how it ended (OK, PART, OUT logged out, STOP slow or no internet, CHANGED, FAIL, USER); box: the page shows it, so the app needs no second card.
   * Apps before 1.4.2 that read by themselves know a logout only by the words "stopped halfway" */
  var tell = function (t, l, end, res, bx) { if (!APP) return; if (end && res === 'OUT' && OPT.auto) { t = 'Stopped halfway'; l = 'login: ' + l; } else if (end && res === 'STOP' && OPT.auto) t = 'Reading stopped: ' + t; pq = { t: String(t || ''), l: String(l || '').slice(0, 300), end: end ? 'end' : '', res: res || '', box: bx ? 1 : 0, k: OLD ? 'old' : 'daily' };
    var go = function () { ptm = 0; if (!pq) return; pt = Date.now(); var m = pq; pq = null; try { window.__daftrCall('progress', m); } catch (x) {} };
    if (end) { if (ptm) clearTimeout(ptm); return go(); } if (!ptm) ptm = setTimeout(go, Math.max(0, 1000 - (Date.now() - pt))); };
  var boxNow = function () { try { var r = box.getBoundingClientRect(), cs = getComputedStyle(box), c = box.isConnected, x = Math.max(0, Math.min(innerWidth - 1, r.left + r.width / 2)), y = Math.max(0, Math.min(innerHeight - 1, r.top + 8)), at = c && r.width ? document.elementFromPoint(x, y) : null, mine = !!at && (at === box || box.contains(at));
    return { conn: c, gone: gone, in: box.parentNode ? box.parentNode.nodeName : '', r: [r.left, r.top, r.width, r.height].map(Math.round), d: cs.display, v: cs.visibility, o: cs.opacity, pos: cs.position, seen: mine,
      over: at && !mine ? (at.nodeName + (at.id ? '#' + at.id : '') + (typeof at.className === 'string' && at.className ? '.' + at.className.trim().split(/\s+/)[0] : '')).slice(0, 60) : '', vw: innerWidth, vh: innerHeight, app: APP ? 1 : 0,
      vv: VV ? [VV.offsetLeft, VV.offsetTop, VV.width, VV.height].map(Math.round).concat([Math.round(VV.scale * 100) / 100]) : null,
      shown: VV ? r.right > VV.offsetLeft && r.left < VV.offsetLeft + VV.width && r.bottom > VV.offsetTop && r.top < VV.offsetTop + VV.height : null }; } catch (x) { return { err: String(x).slice(0, 100) }; } };
  /* the box: A reading, B read OK, C read but something is left, D not finished, E page changed, F reader out of date.
   * 30.1 (Pushpak, 1 Jan 2027: results nobody could act on): C and D say what happened and carry one button, Go on. */
  function say(title, line, pct, end, btn2, res) {
    keep(); tell(title, line, end, res, 1); place();
    box.textContent = '';
    var hd = el('div', 'display:flex;align-items:center;gap:10px;margin-bottom:12px'), lg = el('b', 'width:32px;height:32px;border-radius:8px;background:#02414A;color:#FFC93C;display:flex;align-items:center;justify-content:center;font-weight:700', 'D');
    hd.appendChild(lg); hd.appendChild(el('b', 'font-size:16px', 'Daftr reader: ' + PORTAL + (YR ? ', ' + YR : OLD || (isRP && KIND === 'year') ? ', all years' : KIND === 'year' ? ', this year' : ''))); box.appendChild(hd);
    var col = { err: '#B91C1C', ok: '#15803D', warn: '#B45309' }[end] || '';
    box.appendChild(el('div', 'font-weight:600;margin-bottom:6px' + (col ? ';color:' + col : ''), title));
    if (pct != null) { var bar = el('div', 'height:10px;background:#EEF1F5;border-radius:5px;overflow:hidden;margin:10px 0'); bar.appendChild(el('div', 'height:10px;background:#00666B;width:' + Math.max(3, Math.min(100, pct)) + '%')); box.appendChild(bar); }
    if (line) box.appendChild(el('div', 'font-size:14px;color:#475569;white-space:pre-line', line));
    if (btn2) { var b2 = el('button', 'margin-top:14px;width:100%;min-height:44px;font:inherit;font-weight:600;border-radius:8px;cursor:pointer;border:none;background:#02414A;color:#fff', btn2[0]); b2.onclick = btn2[1]; box.appendChild(b2); }
    var b = el('button', 'margin-top:10px;width:100%;min-height:44px;font:inherit;font-weight:600;border-radius:8px;cursor:pointer;' + (end && !btn2 ? 'border:none;background:#02414A;color:#fff' : 'border:1px solid #DCE2EA;background:#fff;color:#475569'), end ? 'Close' : 'Stop');
    b.onclick = function () { if (!end && !done) tell('Reading stopped', 'You pressed Stop.', 'warn', 'USER', 1);   // 26.0.6: the app's notice ends too
      if (!end && !done && OLD && isJS) { again(0); call({ action: 'rd25KOld', portal: PORTAL, pause: 1 }).catch(function () {}); }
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
  var N0 = function (n) { return Number(n || 0).toLocaleString('en-IN'); }, pad = function (n) { return String(n).padStart(2, '0'); }, dmy = function (d) { return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear(); }, ymd = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, now = new Date(), STARTED = ymd(now) + ' ' + pad(now.getHours()) + ':' + pad(now.getMinutes()) + ':' + pad(now.getSeconds());
  var parse = function (t) { return new DOMParser().parseFromString(t, 'text/html'); }, txt = function (n) { return n ? String(n.textContent || '').replace(/\s+/g, ' ').trim() : ''; };
  var MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  var dt = function (s) { s = String(s || ''); var m = s.match(/(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4})/); if (m && MON[m[2].toLowerCase()]) return m[3] + '-' + pad(MON[m[2].toLowerCase()]) + '-' + pad(m[1]); m = s.match(/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/); return m ? m[3] + '-' + pad(m[2]) + '-' + pad(m[1]) : ''; };
  /* 29.11.0 Revenue Plus writes "Application Date / Resubmit Date" in one cell: the second date, when there is one */
  var rsub = function (s) { var p = String(s || '').split(/\s+\/\s*|\/\s+/), a = dt(p[0]), b = p.length > 1 ? dt(p[p.length - 1]) : ''; return b && b !== a ? b : ''; };
  /* 30.0.1 (Pushpak, 1 Jan 2027: a reading stood 50 minutes): ms = give up after so long, for reading only; a form that acts is never cut short or sent twice */
  var hung = 0, post = function (url, P, ms) { var ac = ms && window.AbortController ? new AbortController() : null, cut = false, tm = ac ? setTimeout(function () { cut = true; ac.abort(); }, ms) : 0, body = Array.isArray(P) ? new URLSearchParams(P.map(function (x) { return [x[0], x[1]]; })) : new URLSearchParams(P || {});
    return fetch(url, P === null ? { credentials: 'include', signal: ac ? ac.signal : undefined } : { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString(), signal: ac ? ac.signal : undefined }).then(function (r) { if (!r.ok) throw new Error(PORTAL + ' answered ' + r.status); return r.text().then(function (t) { return { t: t, url: r.url }; }); })
      .then(function (x) { clearTimeout(tm); hung = 0; return x; }, function (e) { clearTimeout(tm); if (cut) { hung++; var ec = new Error(PORTAL + ' did not answer'); ec.slow = 1; throw ec; } throw e; }); };
  /** 30.1.1 any other page that is only read, on every portal: 2 minutes, then it is given up in plain words (nothing waits without end) */
  var fget = function (u, o) { var ac = new AbortController(); setTimeout(function () { ac.abort(new Error(PORTAL + ' did not answer')); }, Number(OPT.waitMs) * 4 || 120000); return fetch(u, Object.assign({ signal: ac.signal }, o || {})); };
  /** a page that is only read: 60 seconds, then once more */
  var readP = async function (url, P) { var ms = Number(OPT.waitMs) || 60000; try { return await post(url, P, ms); } catch (e) { if (stop || / answered \d/.test(e.message)) throw e; await sleep(1500); return post(url, P, ms); } };
  /** a form as the browser would send it (no button unless named) */
  var formList = function (form) { var o = []; if (!form) return o; [].forEach.call(form.elements, function (e) { if (!e.name || e.disabled) return; var t = String(e.type || '').toLowerCase();
    if (/^(submit|button|image|file|reset)$/.test(t)) return; if ((t === 'checkbox' || t === 'radio') && !e.checked) return;
    if (e.tagName === 'SELECT') { [].forEach.call(e.options, function (op, i) { if (op.selected || (!e.multiple && e.selectedIndex === i)) o.push([e.name, op.value]); }); return; }
    o.push([e.name, (t === 'checkbox' || t === 'radio') && !e.hasAttribute('value') ? 'on' : e.value]); }); return o; };
  var fset = function (L, k, v) { L = L.filter(function (x) { return x[0] !== k; }); if (v != null) L.push([k, v]); return L; };
  var STOP_LOGIN = function (doc) { var t = (txt(doc.querySelector('title')) + ' ' + txt(doc.body).slice(0, 600)).toLowerCase(); return /log ?in|sign in|captcha|session (has )?expired|parichay/.test(t) && !/logout|log out/.test(t); };
  /* the end of a reading: always logged, also when it stops */
  var errs = [];
  /* one button on every end that is not complete. Go on: the same reading again on this page (what was read is kept, so only what is left is opened).
   * After a logout: the portal's login page; after the login the reading goes on by itself (drive.js, or the app). */
  var START = { JanSugam: 'https://jansugam.jk.gov.in/', 'Revenue Plus': 'https://revenue.jk.gov.in/revenueplus/', 'Auto Appeal': 'https://aas.jk.gov.in/', RCCMS: 'https://rccms.jk.gov.in/' };
  var goOn = function () { var K9 = OLD ? 'old' : KIND; stop = true; shut = true; box.remove(); window.__drd = 0;
    var here = function () { try { daftrRd(DA, VER, API, KEY, TID, EXT, OPT); } catch (x) {} };
    if (!APP) return here(); window.__daftrCall('run', { kind: K9 }).then(function (r) { if (!(r && r.ok) && !isJS) here(); }, here); };
  var logIn = function () { try { if (isJS) localStorage.setItem(OLD ? 'daftrY' : 'daftrD', JSON.stringify({ t: Date.now(), y: YR })); } catch (x) {} stop = true; shut = true; box.remove(); window.__drd = 0;
    var w = function () { location.href = START[PORTAL]; }; if (!APP || (OLD && isJS)) return w(); window.__daftrCall('again', { kind: OLD ? 'old' : 'daily' }).then(function (r) { if (!(r && r.ok)) return w(); try { localStorage.removeItem('daftrD'); } catch (x) {} }, w); };   // one of the two takes it up after the login, never both
  var GO = { PART: ['Go on', goOn], STOP: ['Go on', goOn], FAIL: ['Go on', goOn], OUT: ['Log in and go on', logIn] };
  var codeOf = function (result, why) { return result === 'OK' ? 'OK' : result === 'MISMATCH' ? 'PART' : result === 'CHANGED' ? 'CHANGED' : /login has ended|logged you out|allows 30 minutes/i.test(why || '') ? 'OUT' : 'STOP'; };
  /* read, but something is left: named in words, and Go on. The second time the same day with the very same rest, the portal itself does not give it: said so, no button */
  function ended(ok, n, extra, title, line, what) { if (ok) return finish('OK', n, extra, title, line, 'ok'); var sig = ymd(now) + '|' + what.join('|'), k = 'daftrM' + PORTAL.replace(/ /g, ''), same = false; try { same = localStorage.getItem(k) === sig; localStorage.setItem(k, sig); } catch (x) {}
    extra = extra || {}; extra.check = Object.assign({}, extra.check, { left: what.slice(0, 6) }, same ? { same: 1 } : {});
    return finish('MISMATCH', n, extra, same ? 'Read. ' + PORTAL + ' itself does not give the rest' : 'Read, but something is left', what.slice(0, 3).join('\n') + (what.length > 3 ? '\nand ' + (what.length - 3) + ' more, listed in Daftr' : '') + (same ? '\nAsked twice today. Nothing more to do here.' : '\nTap Go on: Daftr asks for it again.') + '\n' + line, 'warn'); }
  function finish(result, n, extra, title, line, end) { if (stop) { done = true; return Promise.resolve(); }   // 26.0.6: after Stop nothing more is saved or shown
    done = true; bye(); var d = Object.assign({ action: 'rd25KDone', portal: PORTAL, kind: KIND, result: result, n: n, errs: errs.slice(0, 40), ver: VER, started: STARTED, box: boxNow() }, extra || {});
    setTimeout(function () { if (!shut) { shut = true; clearInterval(kt); } }, 120000);
    var cd = codeOf(result, extra && extra.why); if (cd === 'PART' && !(extra && extra.more) && (KIND !== 'daily' || (extra.check || {}).same)) cd = 'DONE';   // nothing a second reading would change
    say(title, line, null, end, GO[cd], cd); window.__drd = 0;
    /* 27.1.1 the server adds what changed since the last read and today's last-day files */
    var p = call(d).then(function (r) { if (r && r.dl && !stop && window.__drdN === ME) say(title, line + '\n' + r.dl, null, end, GO[cd], cd); return r; }).catch(function () {}); return p; }
  /* 30.1 in plain words: who ended it, what is kept, what the one button does */
  function stopped(where, why, ck) { if (OLD && isJS) again(1); var out = codeOf('STOPPED', why) === 'OUT', slow = !!(ck && ck.slow) || /did not answer|not answering|too slow/i.test(why), net = /internet/i.test(why);
    var t = out ? PORTAL + ' logged you out' : slow ? PORTAL + ' is too slow just now' : net ? 'The internet dropped' : 'The reading stopped';
    var k = isRP && OLD ? 'The reading of all the years starts afresh, about 4 minutes.' : 'What was read is kept.', g = out ? (isJS || APP ? 'Log in, and Daftr goes on by itself' + (OLD && isJS ? ' with ' + (YR || 'the year') : '') + '.' : 'Log in, then click ' + BTN + '.') : slow ? 'Tap Go on, or try again after some time.' : 'Tap Go on.';
    return finish('STOPPED', 0, { where: where, why: why, check: ck || null }, t, why + '\n' + k + ' ' + g, 'warn'); }
  /* 29.10.1 JanSugam's own page counts its 30 minutes from when it opened, then shows "Session expired please login again" and
   * opens its login half a second later, which ends the reader with the page. Daftr leaves that timer as it is: it sees the
   * message, saves the reading as stopped halfway (the year's finished parts and every application read stay) and says so. */
  if (isJS) { var sx = function () { if (done || stop) return true; if ([].some.call(document.querySelectorAll('.blockMsg,.blockUI'), function (m) { return /session\s+(?:has\s+)?expired/i.test(txt(m)); })) { stopped('session', 'JanSugam logged you out: its page allows 30 minutes.'); return true; } return false; };
    try { var sxo = new MutationObserver(function () { if (sx()) sxo.disconnect(); }); sxo.observe(document.body, { childList: true }); } catch (x) {} }
  function changed(where) { return finish('CHANGED', 0, { where: where, why: 'Page not as expected: ' + where }, PORTAL + ': this page has changed', 'Daftr does not know this page (' + where + '). It stopped, and nothing wrong was saved.\nThe Tehsildar should be told: Daftr needs an update.', 'err'); }
  function fail(m) { if (stop) return; bye(); done = true; say('Not sent to Daftr', m, null, 'err', GO.FAIL, 'FAIL'); window.__drd = 0; }
  var atHm = function () { var a = new Date(); return (a.getHours() % 12 || 12) + ':' + pad(a.getMinutes()) + (a.getHours() < 12 ? ' AM' : ' PM'); };

  (async function () {
    say('Connecting to Daftr', 'Keep this tab open.', 2);
    var S;
    try { S = await call({ action: 'rd25KStart', portal: PORTAL, kind: OLD ? 'old' : KIND }); }
    catch (e) { if (e.daftr || !e.pop) return fail(String(e.message || e));
      S = await new Promise(function (res) { say('One more click', 'The browser held back the small Daftr window.', null, null, ['Send to Daftr', function () { if (!openW()) { fail('The browser stopped the Daftr window. Allow pop-ups for this site (icon at the right of the address bar), then click again.'); return res(null); } say('Connecting to Daftr', 'A small Daftr window opens and closes by itself. Keep this tab open.', 2); call({ action: 'rd25KStart', portal: PORTAL, kind: OLD ? 'old' : KIND }).then(res, function (x) { fail(x.message); res(null); }); }]); });
      if (!S) return; }
    /* F: the extension is older than Daftr's reader */
    var vv = String(VER).replace(/^ext-/, ''); if (EXT && S.ext && vv.split('.').map(Number).join('.') !== '' && cmpV(vv, S.ext) < 0) { bye(); window.__drd = 0; return say('This reader is out of date', 'Daftr has a new reader (' + S.ext + '). Nothing was read.\nIn Daftr on this computer: Me, Portal readings, Update the reader. Then click the Daftr reader button again.', null, 'err'); }
    if (S.pick) { S = await pickYear(S.pick); if (!S) return; }
    if (S.y) YR = String(S.y); if (S.mode === 'year') KIND = 'year'; again(0);
    if (S.started) STARTED = S.started;
    if (isJS) await jansugam(S); else if (isAA) await autoappeal(S); else if (isRC) await rccms(S); else await revplus(S);
  })().catch(function (e) { if (!done) fail(String(e && e.message || e)); });
  /* 30.0.2 which year: the years with what is read of each, and one part of a year for a shorter reading */
  function pickYear(K) { return new Promise(function (res) { var Q4 = ['Jan to Mar', 'Apr to Jun', 'Jul to Sep', 'Oct to Dec'], more = 0, yb = function (t, s, css) { var b = el('button', 'display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;min-height:50px;margin-top:8px;padding:8px 14px;border-radius:12px;border:1px solid #c3d3d2;background:#fff;color:#0c2224;font:inherit;text-align:left;cursor:pointer' + (css || '')); b.appendChild(el('b', 'font-size:17px;white-space:nowrap', t)); if (s) b.appendChild(el('span', 'font-size:14px;color:#506466;text-align:right', s)); return b; }, GO = ';background:#ffc93c;border-color:#ffc93c';
      var go = function (y, k) { say('Opening ' + y, 'One moment.', 3); call({ action: 'rd25KStart', portal: PORTAL, kind: 'old', y: y, k: k }).then(res, function (e) { fail(String(e.message || e)); res(null); }); };
      var add = function (L) { var last = box.lastChild; L.forEach(function (b) { box.insertBefore(b, last); }); box.scrollTop = 0; };
      var years = function () { say('Read a year', 'Tap the year. Daftr reads 3 months at a time, the latest first.'); var L = []; if (K.go) { var g = yb('Go on with ' + K.go.y, 'from ' + K.go.name, GO); g.onclick = function () { go(K.go.y, K.go.k); }; L.push(g); }
        var A = K.years.slice(); for (var i = 0; i < more; i++) A.push({ y: String(Number(A[A.length - 1].y) - 1), d: 0, of: 4, n: 0, st: ['', '', '', ''] });
        A.forEach(function (y) { var b = yb(y.y, y.of && y.d >= y.of ? 'Read' + (y.n ? ', ' + N0(y.n) : '') : y.d ? y.d + ' of ' + y.of + ' parts read' : 'Not read yet'); b.onclick = function () { part(y); }; L.push(b); });
        var o = yb('Older years', ''); o.onclick = function () { more += 3; years(); }; L.push(o); add(L); };
      var part = function (y) { say('Read ' + y.y, 'The whole year, or one part of it. One part takes about 10 to 25 minutes.'); var a = yb('Whole year', '', GO + ';justify-content:center'), L = [a]; a.onclick = function () { go(y.y, ''); };
        [3, 2, 1, 0].forEach(function (k) { if (y.st[k] === 'f') return; var b = yb(Q4[k], y.st[k] === 'd' ? 'Read' : y.st[k] === 't' ? 'Read every day' : y.st[k] === 'p' ? 'Half read' : 'Not read yet'); b.onclick = function () { go(y.y, k); }; L.push(b); });
        var r = yb('Another year', ''); r.onclick = years; L.push(r); add(L); };
      years(); }); }
  function cmpV(a, b) { a = String(a).split('.').map(Number); b = String(b).split('.').map(Number); for (var i = 0; i < 3; i++) { if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) < (b[i] || 0) ? -1 : 1; } return 0; }

  /* ================= JanSugam ================= */
  async function jansugam(S) {
    var H = document.documentElement.innerHTML, tok = (H.match(/OWASP_CSRFTOKEN["'=\s]*(?:value=["'])?([A-Z0-9]{4}(?:-[A-Z0-9]{4}){7})/) || [])[1];
    if (!tok) return stopped('JanSugam login', 'Your JanSugam login has ended.');
    if (KIND === 'old' && (!S.old || S.old.fin)) { bye(); window.__drd = 0; return say((YR || 'The year') + ' is read', 'Nothing of it is left.', 100, 'ok'); }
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
    var RR = { on: KIND === 'daily', have: {}, n: 0, max: 150, B: [] };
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
    var dwr = function (fn, a, b, ms) { return new Promise(function (res) { var t = setTimeout(function () { res(null); }, ms || 30000); try { W.SpeServiceProcessFlowService[fn](a, b, { callback: function (d) { clearTimeout(t); res(d || []); }, errorHandler: function () { clearTimeout(t); res(null); } }); } catch (e) { clearTimeout(t); res(null); } }); };
    /* 30.0.2 (Pushpak, 1 Jan 2027: "Inbox to be forwarded first and then sent applications to be read"): a daily reading started on Sent Applications opens the Inbox,
     * forwards what is new there, comes back and reads Sent Applications. The mark daftrInb {t, step: in | sent, msg} leads it; drive.js starts the reader on each page */
    var H9 = null, HK9 = 'daftrInb', msg9 = ''; try { H9 = JSON.parse(sessionStorage.getItem(HK9) || 'null'); } catch (x) {} if (H9 && Date.now() - H9.t > (H9.step === 'in' ? 3 : 45) * 60000) H9 = null;
    var hop9 = async function (step, msg, t, l) { try { sessionStorage.setItem(HK9, JSON.stringify({ t: Date.now(), step: step, msg: msg || '' })); } catch (x) { return false; } say(t, l, 4); done = true; bye(); await sleep(700); if (stop) { sessionStorage.removeItem(HK9); return true; }
      var re9 = step === 'in' ? /^\s*inbox\s*$/i : /^\s*sent applications?\s*$/i, a9 = [].filter.call(D.querySelectorAll('a'), function (a) { return re9.test(txt(a)); })[0]; if (a9) a9.click(); else { var f9 = D.createElement('form'); f9.method = 'POST'; f9.action = step === 'in' ? 'approvalServiceList.do' : 'wfpapprovedServiceList.do'; var h9 = D.createElement('input'); h9.type = 'hidden'; h9.name = 'OWASP_CSRFTOKEN'; h9.value = tk; f9.appendChild(h9); D.body.appendChild(f9); f9.submit(); } return true; };
    if (KIND === 'daily' && !ONINBOX) { try { sessionStorage.removeItem(HK9); } catch (x) {} if (EXT && !OPT.noInbox && !OPT.noFwd && !H9 && await hop9('in', '', 'First the Inbox', 'New applications are forwarded first. Then Daftr reads Sent Applications.')) return; if (H9) msg9 = H9.step === 'sent' ? H9.msg : 'The Inbox did not open this time.'; }
    var LED = ONINBOX && EXT && !OPT.noInbox && !OPT.noFwd;   // started on the Inbox by hand: the same way, Sent Applications follow
    if (ONINBOX) try { sessionStorage.removeItem(HK9); } catch (x) {}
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
        /* 2 Jan 2027, 11:05 AM: an Inbox with nothing in it has no service in its list. Daftr then asked for the same page again by a plain address, without JanSugam's
         * own token, and JanSugam closes a login for that: logged out after every empty Inbox. The page in front is the answer; nothing of JanSugam is ever asked for without the token */
        if (!IS.length) { await sleep(1500); IS = opts(idoc); }
        inbox.diag = { n: IS.length, form: !!IF, len: String(ib.t || '').length, title: (idoc.title || '').slice(0, 60) };
        if (!IF) errs.push('Inbox: JanSugam gave no service list'); else if (!IS.length) inbox.empty = 1;
        for (var i = 0; i < IS.length && !stop; i++) { var v = IS[i].value.split('-'), T = await dwr('getServiceReportInboxAllVersion', parseInt(v[1], 10), parseInt(uid, 10)); if (!T) { errs.push(txt(IS[i]) + ': inbox tasks could not be read'); continue; }
          inbox.svcs = (inbox.svcs || 0) + 1; inbox.tasks = (inbox.tasks || 0) + T.length;
          for (var j = 0; j < T.length; j++) { var t = T[j], tname = String(t[1] || '').trim(), mark = /^tehsildar$/i.test(tname); if (String(t[6]) === '15' || String(t[2]) === 'Y') continue;
            /* 25.3.1 as the Inbox page sends it: the chosen service and task in their own boxes, the report-list fields left out */
            var tval = [0, 2, 3, 4, 5, 6].map(function (q) { return t[q] == null ? 'null' : String(t[q]); }).join('-');
            var L = formList(IF).filter(function (x) { return ['reportTepId', 'applAttrString', 'officialAttrString', 'defaultAttrString', 'attrStringEdit', 'currentHold'].indexOf(x[0]) < 0; });
            L = fset(L, 'serviceList', IS[i].value); L = fset(L, 'taskIdBox', tval); L.push(['currentHold', 'C']); [['serviceId', v[0]], ['coverageLocationId', v[2]], ['serviceName', "''"], ['taskIdValue', String(t[0])], ['currentHoldStatus', 'C'], ['offSet', '0'], ['currentPage', '1'], ['fromDate', '01/01/2017'], ['toDate', dmy(new Date())], ['OWASP_CSRFTOKEN', tk]].forEach(function (x) { L = fset(L, x[0], x[1]); });
            var lp = await post('approvalApplicationList.do', L, 150000), ld = parse(lp.t); if (gone(ld)) return stopped('inbox', 'Your JanSugam login has ended.');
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
    var iso = function (s) { return new Date(Number(s.slice(0, 4)), Number(s.slice(5, 7)) - 1, Number(s.slice(8, 10))); }, qpart = function (o) { have = {}; (o.have || []).forEach(function (r) { have[r] = 1; }); var p = [iso(o.from), iso(o.to)]; p.o = o; return p; };
    var Y = Number(S.year) || now.getFullYear(), parts = KIND === 'year' ? [[new Date(Y, 0, 1), new Date(Y, 2, 31)], [new Date(Y, 3, 1), new Date(Y, 5, 30)], [new Date(Y, 6, 1), new Date(Y, 8, 30)], [new Date(Y, 9, 1), new Date(Math.min(Date.now(), new Date(Y, 11, 31).getTime()))]]
      : KIND === 'old' ? [qpart(S.old)] : ONINBOX ? [] : [[(function () { var d = new Date(Date.now() - 89 * 864e5), m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(S.oldest || ''); if (m) { var o = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])); if (o < d) d = o; } return d; })(), new Date()]];   // 29.13.1 back to the oldest file open in Daftr
    if (KIND === 'year') { parts.forEach(function (p, i) { p.ci = i; }); if (S.order) parts.reverse(); }   // 30.0.2 the latest part first
    var QN4 = ['January to March', 'April to June', 'July to September', 'October to December'], nP = S.order ? 4 - (S.done || []).length : 4, iP = 0;
    /* 25.2.0 applications behind auto appeals that Daftr does not have yet: one more look back, only those numbers are read */
    var FETCH = {}, fl = KIND === 'daily' ? (S.fetch || []) : []; fl.forEach(function (x) { FETCH[x.ref] = 1; });
    if (fl.length && !ONINBOX) { var f0 = fl.map(function (x) { return x.from; }).filter(Boolean).sort()[0]; var fd = f0 ? new Date(f0 + 'T00:00:00') : new Date(now.getFullYear(), 0, 1); fd.setDate(fd.getDate() - 3); if (fd < new Date(Date.now() - 89 * 864e5)) parts.push([fd, new Date()]); }
    /* 30.0.1 the last 85 days are listed at every reading; the months before them once a day: their list is kept on this phone (numbers only, no name), so
     * a second reading, or one that goes on after a logout, starts from it. Every open file is still read each time, old ones too */
    var SLOW = 'JanSugam is not answering just now.', LK = 'daftrL1', LU = ymd(now) + '|' + uid, LC = {}, keptN = 0, NL = {}, stuckN = 0, slowest = [0, ''], near = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 31), HELD = S.held || {}, heldN = 0, LW = {}, keptBad = 0, dayN = Math.floor(Date.now() / 864e5);
    try { var l1 = JSON.parse(localStorage.getItem(LK) || 'null'); if (l1 && l1.u === 'w|' + uid) { LC = l1.w || {}; Object.keys(LC).forEach(function (k) { if (!LC[k] || dayN - LC[k].d > 13) delete LC[k]; }); } else localStorage.removeItem(LK); } catch (x) {}
    /* 30.0.2 the months before this one are listed once a week, one quarter at a time: the quarter listed longest ago, when that is six days or more */
    (function () { var R = {}; Object.keys(LC).forEach(function (k) { var r = k.split('|').slice(-2).join('|'); R[r] = Math.min(R[r] || 1e9, LC[k].d); }); var o = Object.keys(R).sort(function (a, b) { return R[a] - R[b]; })[0]; if (o && dayN - R[o] >= 6) LW[o] = 1; })();
    /* 30.0.2 and the lists of the last days too, while it is the same reading that goes on within the hour */
    try { var l2 = JSON.parse(localStorage.getItem('daftrL2') || 'null'); if (l2 && l2.u === LU && l2.s === STARTED + KIND && Date.now() - l2.t < 60 * 60000) NL = l2.w || {}; else localStorage.removeItem('daftrL2'); } catch (x) {}
    var keepL = function (k, L) { LC[k] = { d: dayN, l: L.map(function (x) { return [x.id, x.ref, x.cb, x.task, x.applied]; }) }; try { localStorage.setItem(LK, JSON.stringify({ u: 'w|' + uid, w: LC })); } catch (x) { delete LC[k]; } }, keepN = function (k, L) { NL[k] = L.map(function (x) { return [x.id, x.ref, x.cb, x.task, x.applied]; }); try { localStorage.setItem('daftrL2', JSON.stringify({ u: LU, s: STARTED + KIND, t: Date.now(), w: NL })); } catch (x) { delete NL[k]; } };
    var daySteps = function (a, b) { if (a >= near) return steps85(a, b); var o = steps85(near, b), e = new Date(now.getFullYear(), now.getMonth(), 0); while (e >= a) { var q = new Date(e.getFullYear(), Math.floor(e.getMonth() / 3) * 3, 1); o.push([q, e, 0, 1]); e = new Date(q.getFullYear(), q.getMonth(), q.getDate() - 1); } return o; };
    var steps85 = function (a, b) { var o = [], d1 = new Date(a.getFullYear(), a.getMonth(), a.getDate()), end = new Date(b.getFullYear(), b.getMonth(), b.getDate());
      while (d1 <= end) { var y1 = new Date(d1.getFullYear(), 11, 31), e1 = y1 < end ? y1 : end, days = Math.round((e1 - d1) / 864e5) + 1, k = Math.ceil(days / 85);
        for (var i1 = 0; i1 < k; i1++) o.push([new Date(d1.getFullYear(), d1.getMonth(), d1.getDate() + Math.floor(days * i1 / k)), new Date(d1.getFullYear(), d1.getMonth(), d1.getDate() + Math.floor(days * (i1 + 1) / k) - 1), 0]);
        d1 = new Date(e1.getFullYear(), e1.getMonth(), e1.getDate() + 1); } return o.reverse(); };
    /* 30.0 JanSugam's page counts its own 30 minutes: before that, Daftr opens Sent Applications again by its own menu and goes on there */
    var quartersN = 0, pageOld = function () { var t = performance.timeOrigin || (performance.timing || {}).navigationStart || 0; return t > 0 && Date.now() - t > (Number(OPT.oldMs) || 24 * 60000); };
    var reopen0 = async function () { try { sessionStorage.setItem('daftrOld', JSON.stringify({ t: Date.now() })); } catch (x) { return stopped('page time', 'The page has to be opened again.'); } say('Opening the page again', 'JanSugam allows 30 minutes for a page. Daftr goes on by itself.', 50); done = true; bye(); await sleep(600);
      var a9 = [].filter.call(D.querySelectorAll('a'), function (a) { return /^\s*sent applications?\s*$/i.test(txt(a)); })[0]; if (a9) a9.click(); else { var f9 = D.createElement('form'); f9.method = 'POST'; f9.action = 'wfpapprovedServiceList.do'; var h9 = D.createElement('input'); h9.type = 'hidden'; h9.name = 'OWASP_CSRFTOKEN'; h9.value = tk; f9.appendChild(h9); D.body.appendChild(f9); f9.submit(); } };
    /* 30.2 (Pushpak, 2 Jan 2027, 1:50 PM: "2026 is read, with gaps"): JanSugam did not say the tasks of 14 services within 30 seconds and they were passed over. The task of a service does
     * not change: the one it gave before is kept on this phone (30 days) and used when it does not answer; without one the service waits till the others are read, and is asked again */
    var TK9 = {}, left9 = []; try { TK9 = JSON.parse(localStorage.getItem('daftrT1') || '{}'); } catch (x) {} if (!TK9 || TK9.u !== uid) TK9 = { u: uid, s: {} };
    var tasksOf = async function (base, late) { var k = TK9.s[base], had = k && dayN - k.d <= 30 && k.t, w9 = Number(OPT.waitMs) || 0, r = await dwr('getAssignedTask', parseInt(base, 10), parseInt(uid, 10), w9 || (had ? 12000 : late ? 60000 : 30000));
      if (r && r.length) { var mine = [].filter.call(r, function (x) { return String(x[1]).trim().toLowerCase() === 'tehsildar'; }); TK9.s[base] = { d: dayN, t: mine.map(function (x) { return [].slice.call(x, 0, 8); }) }; try { localStorage.setItem('daftrT1', JSON.stringify(TK9)); } catch (x) {} return r; } return had && had.length ? had : r; };
    var short9 = function (x) { return x.replace(/^Application for (the )?issuance of /i, '').replace(/ by Tehsildar\b.*$/i, ''); };
    var doneParts = S.done || [], listed = 0, gotHist = 0, skipped = 0, sentN = 0, complete = true, allRefs = [], svcs = [];
    for (var pi = 0; pi < parts.length && !stop; pi++) {
      if (KIND === 'year' && doneParts.indexOf(parts[pi].ci) >= 0) continue;
      if (parts[pi][0] > new Date()) { if (KIND === 'year') await call({ action: 'rd25KDone', portal: PORTAL, kind: 'year', result: 'OK', n: 0, chunk: parts[pi].ci, ver: VER, started: STARTED }).catch(function () {}); continue; }
      var isF = KIND === 'daily' && pi > 0, todo = [], pn = isF ? 'Files behind auto appeals. ' : KIND === 'old' ? parts[pi].o.name + '. ' : KIND === 'year' ? S.order ? QN4[parts[pi].ci] + ' ' + Y + (nP > 1 ? ' (part ' + (++iP) + ' of ' + nP + ')' : '') + '. ' : 'Part ' + (pi + 1) + ' of 4 (' + dmy(parts[pi][0]).slice(0, 5) + ' to ' + dmy(parts[pi][1]).slice(0, 5) + '). ' : '';
      /* 30.0.2 (Pushpak, 1 Jan 2027, 10:43 PM: "Reader stopping midway again and again": the Domicile list took longer than the 60 seconds of 30.0.1). A list that does not come
       * in 2 minutes is asked for in smaller dates; a service that still does not come waits till the others are read; only when two do not come is the portal taken as not answering */
      var QS = SV.slice(), lf9 = left9.length; stuckN = 0;
      for (var si = 0; si < QS.length && !stop; si++) { var s = QS[si], sid = s.v.split('-')[0], base = s.v.split('-')[1];
        var sayS = function (x) { say(KIND === 'old' ? 'Reading ' + (YR || 'older applications') : KIND === 'year' ? (YR ? 'Reading ' + YR : 'Reading this year') : 'Reading JanSugam', pn + (s.again ? 'Once more: ' : 'Service ' + (si + 1) + ' of ' + SV.length + '\n') + s.name.replace(/^Application for (the )?Issuance of /i, '') + (x ? '\n' + x : ''), 5 + (pi * 95 / parts.length) + 30 / parts.length * Math.min(1, si / SV.length)); }; sayS('');
        var TT = await tasksOf(base, s.again); if (stop) return; if (!TT && si === 0 && pi === 0) return finish('STOPPED', 0, { where: 'tasks', why: 'JanSugam did not answer on this page' }, 'Reload this page first', 'JanSugam did not answer on this page. Press F5 on Sent Applications, then click ' + BTN + ' again.', 'warn');
        if (!TT) { if (!s.again) { QS.push({ v: s.v, name: s.name, again: 1 }); continue; } errs.push(s.name + ': JanSugam did not answer for it, asked twice'); left9.push(s.name); complete = false; continue; }
        var t0 = TT.filter(function (x) { return String(x[1]).trim().toLowerCase() === 'tehsildar'; })[0]; if (!t0) { if (pi === 0) svcs.push({ id: sid, name: s.name, n: 0 }); continue; }
        if (String(t0[2]) === 'Y') { errs.push(s.name + ': its Tehsildar task is a report list, not read'); complete = false; continue; }
        var tv = [0, 2, 3, 4, 5, 6, 7].map(function (j) { return t0[j] == null ? '' : String(t0[j]); }).join('-');
        var sl = D.getElementById('serviceList') || D.querySelector('select[name="spdv_service_name"]'), tb = byIN(D, 'taskIdBox'); OV = {}; if (sl) { sl.value = s.v; OV[sl.name || 'spdv_service_name'] = s.v; }
        if (tb && tb.options) { tb.options.length = 0; var op = D.createElement('option'); op.value = tv; op.text = String(t0[1]); tb.add(op); tb.value = tv; } else if (tb) tb.value = tv; OV.taskIdBox = tv;
        var tp = tv.split('-'); set('isTaskWithCallback', tp[4] || ''); set('taskType', tp[5] || ''); set('serviceId', sid); var ra = D.getElementById('actionTakenas1'); if (ra) ra.checked = true;
        /* 25.7.0 the list shows 50 a page: every page is read (offset 50 x page, as JanSugam's own page numbers do), and the count is checked
         * against JanSugam's own total; if pages do not give them all, the dates are halved until each part fits on its pages */
        var n = 0, ok = true, lost = false, stuck = false, seenL = {}, all9 = [];
        var askL = async function (body, fd, tdt, cutN) { var t1 = Date.now(), tk1 = setInterval(function () { if (stop || done) return clearInterval(tk1); var z = Math.round((Date.now() - t1) / 1000); if (z >= 20) sayS('JanSugam is slow. Waiting for its list, ' + (z < 60 ? z + ' seconds' : Math.floor(z / 60) + ' min ' + pad(z % 60) + ' s') + '.'); }, 5000);
          try { return (await post('wfpapprovedApplicationList.do', body, Number(OPT.waitMs) || (cutN ? 90000 : 120000))).t; } finally { clearInterval(tk1); var ms1 = Date.now() - t1; if (ms1 > slowest[0]) slowest = [ms1, s.name.slice(0, 80) + ', ' + dmy(fd) + ' to ' + dmy(tdt)]; } };
        var listRange = async function (fd, tdt, depth, cutN) { cutN = cutN || 0;
          set('fromDate', dmy(fd)); set('toDate', dmy(tdt)); var got = 0, total = null, tpg = 1, mine = {};
          for (var p = 1, t9 = 0; p <= tpg && p <= 200 && !stop; p++) { set('offSet', String((p - 1) * 50)); set('currentPage', String(p)); var body = {}; new FormData(F).forEach(function (v2, k2) { body[k2] = v2; }); Object.keys(OV).forEach(function (k3) { if (k3 in body || k3 === 'taskIdBox') body[k3] = OV[k3]; });
            var html; try { html = await askL(body, fd, tdt, cutN); } catch (e) { if (stop) return;
              if (e.slow && cutN < 2) { await sleep(Math.min(3000, Number(OPT.waitMs) || 3000)); if (tdt - fd < 10 * 864e5) return listRange(fd, tdt, depth, cutN + 1); var md = new Date(fd.getFullYear(), fd.getMonth(), fd.getDate() + Math.floor((tdt - fd) / 2 / 864e5)); await listRange(fd, md, depth, cutN + 1); if (stop || lost || stuck) return; return listRange(new Date(md.getFullYear(), md.getMonth(), md.getDate() + 1), tdt, depth, cutN + 1); }
              if (e.slow) { stuck = true; return; } if (!t9 && !/ answered \d/.test(e.message)) { t9 = 1; p--; await sleep(1500); continue; } errs.push(s.name + ': ' + e.message); ok = false; return; }
            var doc = parse(html); if (gone(doc)) { lost = true; return; }
            if (p === 1) { var mt = html.match(/var\s+totalNoOfRecord\s*=\s*'?(\d+)/), mp = html.match(/var\s+totalPages\s*=\s*'?(\d+)/); total = mt ? Number(mt[1]) : null; tpg = mp ? Math.max(1, Number(mp[1])) : 1; }
            var fresh = 0;
            [].forEach.call(doc.querySelectorAll('a[onclick*="viewDetail"]'), function (a) { var m = String(a.getAttribute('onclick')).match(/viewDetail\(\s*'(\d+)'\s*,\s*'[^']*'\s*,\s*'([^']+)'/); if (!m || mine[m[2]]) return; mine[m[2]] = 1; fresh++; got++;
              var tr = a.closest('tr'), c = tr ? tr.querySelectorAll('td') : [], cb = doc.querySelector('input[name="' + m[1] + '"]'), x9 = { id: m[1], ref: m[2], cb: cb ? cb.value : '', task: String(t0[0]), applied: c[2] ? txt(c[2]) : '', svc: sid, svc_name: s.name }; all9.push(x9);   // the list of its dates, whole; what stands in an earlier list too is read once
              if (seenL[m[2]]) return; seenL[m[2]] = 1; n++; todo.push(x9); });
            await sleep(120); if (p > 1 && !fresh) break; }
          if (stop || lost || stuck) return;
          var short = total != null ? got < total : got > 0 && got % 50 === 0;   // no total on the page: a round 50, 100 ... may be cut
          if (short && depth < 7 && tdt - fd >= 864e5) { var mid = new Date(fd.getTime() + Math.floor((tdt - fd) / 2 / 864e5) * 864e5); await listRange(fd, mid, depth + 1, cutN); if (stop || lost || stuck) return; await listRange(new Date(mid.getTime() + 864e5), tdt, depth + 1, cutN); return; }
          if (short && total != null) { errs.push(s.name + ': JanSugam shows ' + total + ', only ' + got + ' could be listed (' + dmy(fd) + ' to ' + dmy(tdt) + ')'); ok = false; } };
        /* 29.14.1 (his 1 Jan 2027, 0 listed): JanSugam gives no list at all for more than 3 months, so a long look back goes in even steps of 85 days or less, never across a year's end */
        if (!parts[pi].w) parts[pi].w = KIND === 'year' || KIND === 'old' ? [[parts[pi][0], parts[pi][1], 1]] : daySteps(parts[pi][0], parts[pi][1]);
        for (var wi = 0; wi < parts[pi].w.length && !stop && !lost && !stuck; wi++) { all9 = []; var w1 = parts[pi].w[wi], wa = s.v + '|' + ymd(w1[0]) + '|' + ymd(w1[1]), wk = w1[3] ? wa : '', KL = wk ? LC[wk] && !LW[ymd(w1[0]) + '|' + ymd(w1[1])] && LC[wk].l || NL[wa] : NL[wa];
          if (KL) { all9 = KL; if (wk) keptN++; KL.forEach(function (x) { if (seenL[x[1]]) return; seenL[x[1]] = 1; n++; todo.push({ id: x[0], ref: x[1], cb: x[2], task: x[3], applied: x[4], svc: sid, svc_name: s.name, kept: 1 }); }); }
          else { await listRange(w1[0], w1[1], 0); if (ok && !lost && !stop && !stuck) { stuckN = 0; if (wk) keepL(wk, all9); keepN(wa, all9); } } parts[pi].w[wi][2] = (parts[pi].w[wi][2] || 0) + all9.length; }
        if (lost) return stopped('Sent Applications', 'Your JanSugam login has ended.');
        if (stuck) { stuckN++; if (stuckN > 1 && !s.again || QS.length === 1) return stopped('Sent Applications: ' + slowest[1], SLOW, { slow: slowest }); if (!s.again) { QS.push({ v: s.v, name: s.name, again: 1 }); continue; } errs.push(s.name + ': JanSugam did not give its list this time. The next reading asks again.'); left9.push(s.name); ok = false; }
        if (!ok) complete = false; if (pi === 0 || KIND === 'year') svcs.push({ id: sid, name: s.name, n: n }); }
      if (stop) return;
      /* 29.14.1 a step of a month or more without one file of any service was refused, not empty: said aloud, and nothing is closed on its strength */
      if (KIND === 'daily' && !isF) (parts[pi].w || []).forEach(function (w) { if (!w[2] && w[1] - w[0] > 45 * 864e5) { complete = false; errs.push('JanSugam gave no list for ' + dmy(w[0]) + ' to ' + dmy(w[1])); } });
      var seenR = {}; todo = todo.filter(function (x) { if (seenR[x.ref]) return false; seenR[x.ref] = 1; return isF ? !!FETCH[x.ref] : true; }); if (!isF) { listed += todo.length; todo.forEach(function (x) { allRefs.push(x.ref); }); }
      if (KIND === 'daily' && !isF) { var cl9 = todo.filter(function (x) { return closed[x.ref] && !have[x.ref]; }); for (var q9 = 0; q9 < 20 && cl9.length; q9++) SPOT[cl9.splice(Math.floor(Math.random() * cl9.length), 1)[0].ref] = 1; }   // 29.13.1 his plan: 20 finished files read again each day
      var need = todo.filter(function (x) { if (SPOT[x.ref]) return true; if (KIND === 'daily' && !isF && HELD[x.ref] && HELD[x.ref] === dt(x.applied)) { skipped++; heldN++; return false; } if (have[x.ref] || (closed[x.ref] && !(KIND === 'year' && !NM[x.ref]))) { skipped++; return false; } return true; }), batch = [];   // 25.8.0 the year read also fetches the applicant of a closed file Daftr has no name for
      if (KIND === 'old') {   // 30.0 three files at a time; each batch is kept at once, so a logout loses nothing
        var q0 = parts[pi].o.q, nx0 = 0, e0 = 0, out0 = null, b0 = [], put0 = async function () { var b1 = b0; b0 = []; if (b1.length) await call({ action: 'rd25KOld', portal: PORTAL, q: q0, apps: b1 }); };
        var one0 = async function () { while (nx0 < need.length && !stop && !out0) { if (pageOld()) { out0 = 'again'; return; } var a0 = need[nx0++];
          say('Reading ' + (YR || 'older applications'), pn + 'Application ' + nx0 + ' of ' + need.length + (skipped ? ' (' + skipped + ' already in Daftr)' : '') + '\n' + a0.ref, 30 + 65 * nx0 / Math.max(1, need.length));
          for (var t0r = 0; t0r < 2; t0r++) try { var p0 = { OWASP_CSRFTOKEN: tk, sentAppFlag: 'Y', appId: a0.id, loggedTaskId: a0.task }; p0[a0.id] = a0.cb; var d0r = parse((await post('viewApplicationDetailXML.do', p0, 60000)).t); if (gone(d0r)) { out0 = out0 || 'login'; return; } var o0 = detail(d0r);
              if (o0.hist.length && (!o0.name || !o0.father || !o0.village)) await citizen(d0r, o0, form, tk, gone); if (!o0.hist.length) throw new Error('its history could not be read');
              gotHist++; b0.push({ ref: a0.ref, svc: a0.svc, svc_name: a0.svc_name, applied: o0.applied || a0.applied, due: o0.due || '', hist: o0.hist, name: o0.name || '', father: o0.father || '', village: o0.village || '' }); if (b0.length >= 25) await put0(); break; }
            catch (x0) { if (x0.daftr) { out0 = x0.message; return; } if (!t0r) { await sleep(1500); continue; } if (/Failed to fetch|NetworkError/i.test(x0.message)) { out0 = 'net'; return; } e0++; errs.push(a0.ref + ': ' + x0.message); } } };
        await Promise.all([one0(), one0(), one0()]); if (stop) return; try { await put0(); } catch (x1) { return stopped(parts[pi].o.name, x1.message); }
        if (out0 === 'again') return reopen0(); if (out0) return stopped(parts[pi].o.name, out0 === 'login' ? 'Your JanSugam login has ended.' : out0 === 'net' ? 'The internet dropped.' : out0);
        var r0e = await call({ action: 'rd25KOld', portal: PORTAL, q: q0, end: 1, listed: todo.length, err: e0 + (complete ? 0 : 1) }); complete = true; quartersN++;
        if (r0e.next && !r0e.next.fin) { parts.push(qpart(r0e.next)); if (pageOld()) return reopen0(); } continue; }
      if (RR.on && need.length) { try { var hv = await call({ action: 'rr29KHave', refs: need.map(function (x) { return x.ref; }) }); RR.have = (hv && hv.have) || {}; } catch (e) { RR.on = false; } }   // 29.13.0
      var flush = async function (last) { if (!batch.length && !last) return; var b = batch; batch = []; var r = await call({ action: 'rd25KJs', kind: KIND, part: last && KIND === 'daily' ? 0 : 1, apps: b, svcs: svcs, errs: last ? errs : [], complete: !!(last && KIND === 'daily' && complete && listed > 0), refs: last && KIND === 'daily' ? allRefs : [], from: ymd(keptN && near > parts[pi][0] ? near : parts[pi][0]), to: ymd(parts[pi][1]), inbox: null, ver: VER }); sentN += b.length; return r; };
      for (var j2 = 0; j2 < need.length && !stop; j2++) { var a = need[j2]; say(KIND === 'year' ? (YR ? 'Reading ' + YR : 'Reading this year') : 'Reading JanSugam', pn + 'Application ' + (j2 + 1) + ' of ' + need.length + (skipped ? ' (' + skipped + ' already in Daftr)' : '') + '\n' + a.ref, 5 + (pi * 95 / parts.length) + (30 + 60 * j2 / Math.max(1, need.length)) / parts.length);
        var PP = { OWASP_CSRFTOKEN: tk, sentAppFlag: 'Y', appId: a.id, loggedTaskId: a.task }; PP[a.id] = a.cb;
        try { var dd = parse((await readP('viewApplicationDetailXML.do', PP)).t); if (gone(dd)) { await flush(false).catch(function () {}); return stopped('history ' + a.ref, 'Your JanSugam login has ended after ' + gotHist + ' files.'); } var o = detail(dd);
          if (o.hist.length && (!o.name || !o.village) && !NM[a.ref]) await citizen(dd, o, form, tk, gone);   // 29.13.1 also when the village is missing   // 25.8.0 daily and year read
          if (!o.hist.length) { errs.push(a.ref + ': its history could not be read'); complete = false; if (a.kept) keptBad++; } else { gotHist++; batch.push({ ref: a.ref, app_id: a.id, svc: a.svc, svc_name: a.svc_name, applied: o.applied || a.applied, due: o.due || '', hist: o.hist, name: o.name || '', father: o.father || '', mobile: o.mobile || '', village: o.village || '' });
            var rw = await rrRead(a.ref, dd); if (rw === 'gone') { await flush(false).catch(function () {}); await rrFlush(); return stopped('history ' + a.ref, 'Your JanSugam login has ended after ' + gotHist + ' files.'); } } }
        catch (e) { errs.push(a.ref + ': ' + e.message); complete = false; if (hung > 1) { await flush(false).catch(function () {}); return stopped('history ' + a.ref, SLOW + ' ' + gotHist + ' files were read and kept.'); } if (/Failed to fetch|NetworkError/i.test(e.message)) { await flush(false).catch(function () {}); return stopped('history ' + a.ref, 'The internet dropped after ' + gotHist + ' files.'); } }
        if (batch.length >= 60) { try { await flush(false); } catch (e) { return fail(e.message); } await rrFlush(); } await sleep(100); }
      if (stop) return;
      try { await flush(KIND === 'daily' && !isF); } catch (e) { return fail(e.message); }
      await rrFlush();   // 29.13.0 the steps' remarks
      /* a part with a service left out is not called read: Go on asks for that service (the lists already given are kept an hour). The same rest an hour or more later on the same day: the portal does not give it, and the part counts as read */
      if (KIND === 'year' && left9.length > lf9) { var sg9 = ymd(now) + '|' + Y + parts[pi].ci + '|' + left9.slice(lf9).join('|'), twice = false; try { var o9 = JSON.parse(localStorage.getItem('daftrG') || '{}'); twice = o9.k === sg9 && Date.now() - o9.t > 36e5; if (o9.k !== sg9) localStorage.setItem('daftrG', JSON.stringify({ k: sg9, t: Date.now() })); } catch (x) {} if (!twice) continue; left9.length = lf9; }
      if (KIND === 'year') await call({ action: 'rd25KDone', portal: PORTAL, kind: 'year', result: 'OK', n: todo.length, chunk: parts[pi].ci, ver: VER, started: STARTED }).catch(function () {});
    }
    if (KIND === 'old') return finish(errs.length ? 'MISMATCH' : 'OK', listed, { check: { listed: listed, read: gotHist, skipped: skipped, errs: errs.length, quarters: quartersN } }, (YR || 'The year') + ' is read', (listed ? N0(listed) + ' applications' + (skipped ? ', ' + N0(skipped) + ' of them were in Daftr already' : '') + '.' : 'JanSugam has no application of these months.') + '\nHow they ended, and the Excel: in Daftr, Portals, Read a year.' + (errs.length ? '\n' + errs.length + ' could not be read.' : ''), errs.length ? 'warn' : 'ok');
    if (keptBad) try { localStorage.removeItem(LK); localStorage.removeItem('daftrL2'); } catch (x) {}   // the kept list no longer opens its files: listed afresh the next time
    /* ----- 3. the self-check: every application listed was read (or is already final in Daftr) ----- */
    var pend = null; try { var hd = parse((await post('home.do', { OWASP_CSRFTOKEN: tk })).t); [].forEach.call(hd.querySelectorAll('div,span,td'), function (x) { if (pend == null && /^pending applications$/i.test(txt(x))) { var nx = x.nextElementSibling || (x.parentElement && x.parentElement.nextElementSibling); var v2 = txt(nx).replace(/,/g, ''); if (/^\d+$/.test(v2)) pend = Number(v2);
      /* 29.13.1 the number is a link inside the same box (furtherDeatils): look up to 3 boxes out */
      for (var up = x.parentElement, k9 = 0; pend == null && up && k9 < 3; up = up.parentElement, k9++) { var nn = [].filter.call(up.querySelectorAll('a,span,div,h1,h2,h3,h4,b,strong'), function (y) { return /^[\d,]+$/.test(txt(y)); }); if (nn.length === 1) pend = Number(txt(nn[0]).replace(/,/g, '')); } } }); } catch (e) {}
    inbox.pending = pend;
    if (KIND === 'daily' && !listed && !ONINBOX) errs.push('Sent Applications showed no application: open Message Box, Sent Applications, then click again.');
    var okc = listed === gotHist + skipped && complete && (KIND !== 'daily' || listed > 0 || ONINBOX), check = { listed: listed, read: gotHist, skipped: skipped, errs: errs.length, portal_pending: pend, slow: slowest, held: heldN, form: form, spot: Object.keys(SPOT).length };
    var result = okc ? 'OK' : 'MISMATCH', line = (KIND === 'daily' && !ONINBOX && listed ? N0(gotHist) + (gotHist === 1 ? ' file' : ' files') + ' opened: the new ones and those still open.' + (skipped ? '\n' + (skipped === 1 ? '1 other has' : N0(skipped) + ' others have') + ' no change' + (heldN ? ', ' + N0(heldN) + ' of them with the applicants' : '') + '.' : '') : N0(listed) + ' listed on JanSugam, ' + N0(gotHist) + ' read now' + (skipped ? ', ' + N0(skipped) + ' already in Daftr' : '') + '.') + (pend != null ? '\nJanSugam dashboard: ' + pend + ' pending.' : '') + (KIND === 'daily' && !OPT.noInbox && ONINBOX ? '\nInbox: ' + (inbox.svcs ? (inbox.left.length ? inbox.left.length + ' new for marking' : 'nothing waiting for marking') + ' (' + inbox.svcs + ' services read)' : 'could not be read') + '.' : '') + (KIND === 'daily' && !listed ? '\nNo application listed: was this the Sent Applications page?' : '');
    if (ONINBOX) line = 'Inbox only: Sent Applications not read (for the full read, click on Sent Applications).\nInbox: ' + (inbox.svcs ? (inbox.left.length ? inbox.left.length + ' new for marking' : 'nothing waiting for marking') + ' (' + inbox.svcs + ' services read)' : inbox.empty ? 'nothing there' : 'could not be read') + '.';
    /* ----- 4. forwarding the inbox to the Dealing Assistant (extension only) ----- */
    var fw = groups.reduce(function (a, g) { return a + g.rows.length; }, 0);
    if (KIND === 'year' && left9.length) { var L9 = left9.filter(function (x, i) { return left9.indexOf(x) === i; }).map(short9); check.left = L9.slice(0, 6); return finish('MISMATCH', listed, { check: check, fin: 0, more: 1 }, (YR || 'This year') + ' is read, but ' + (L9.length === 1 ? '1 service is' : L9.length + ' services are') + ' left',
      L9.slice(0, 3).join(', ') + (L9.length > 3 ? ' and ' + (L9.length - 3) + ' more' : '') + '.\nJanSugam did not answer for ' + (L9.length === 1 ? 'it' : 'them') + '. What was read is kept.\nTap Go on: Daftr asks only for what is left.', 'warn'); }
    if (KIND === 'year' && result !== 'OK') line = errs.slice(0, 3).join('\n') + (errs.length > 3 ? '\nand ' + (errs.length - 3) + ' more, listed in Daftr' : '') + (errs.length ? '\n' : '') + line;
    if (KIND === 'year') { await finish(result, listed, { check: check, fin: S.order && !S.whole ? 0 : 1 }, YR ? YR + (result === 'OK' ? ' is read' : ' is read, but not every file') : result === 'OK' ? 'This year read: OK' : 'This year is read, but not every file', line + '\nHow they ended, and the Excel: in Daftr, Portals, Read a year.', result === 'OK' ? 'ok' : 'warn'); return; }
    if (LED) { line = 'Inbox: ' + (inbox.svcs || inbox.empty ? fw ? fw + ' new' : 'nothing new' : 'could not be read') + '.'; if (!fw) { await call({ action: 'rd25KDone', portal: PORTAL, kind: 'inbox', result: result, n: listed, check: check, inbox: inbox, errs: errs.slice(0, 40), ver: VER, started: STARTED }).catch(function () {}); await hop9('sent', line, 'Inbox read', line + '\nNow Sent Applications.'); return; } }
    if (fw && EXT && !OPT.noFwd) {
      /* 30.0 (his words, 1 Jan 2027: "before forwarding ... cross check with the database for earlier issued certificates"): each new file's
       * applicant is read from its form, Daftr looks for the same certificate already issued, and a file that has one goes by itself with a
       * remark naming the earlier application. Anything that does not work here changes nothing: the file goes as it always did. */
      var dupN = 0; try { var NF = []; groups.forEach(function (g) { g.rows.forEach(function (r) { NF.push({ g: g, r: r }); }); }); var t44 = Date.now(), ask = [];
        for (var n4 = 0; n4 < NF.length && n4 < 80 && Date.now() - t44 < 150000; n4++) { var q4 = NF[n4]; say('Looking for earlier certificates', 'New file ' + (n4 + 1) + ' of ' + NF.length + '\n' + q4.r.ref, 93);
          try { var P4 = { OWASP_CSRFTOKEN: tk, sentAppFlag: 'N', appId: String(q4.r.id).split('_')[0], loggedTaskId: q4.g.task }; P4[P4.appId] = q4.r.id; var d4 = parse((await post('viewApplicationDetailXML.do', P4)).t); if (gone(d4)) break; var o4 = detail(d4); if (!o4.name || !o4.father || !o4.village) await citizen(d4, o4, form, tk, gone);
            if (o4.name) ask.push({ ref: q4.r.ref, name: o4.name, father: o4.father || '', mobile: o4.mobile || '', village: o4.village || '', applied: o4.applied || '' }); } catch (e) {} await sleep(80); }
        if (ask.length) { var r4 = await call({ action: 'rd25KDup', portal: PORTAL, list: ask, ver: VER }), M4 = (r4 && r4.m) || {}, own4 = [];
          groups.forEach(function (g) { var keep = []; g.rows.forEach(function (r) { var m = M4[r.ref]; if (m && m.r) { dupN++; own4.push({ svc: g.svc, sname: g.sname, task: g.task, tname: g.tname, list: g.list, rows: [r], remark: String(m.r).slice(0, 900), w: String(m.w || '').slice(0, 190) }); } else keep.push(r); }); g.rows = keep; });
          groups = groups.filter(function (g) { return g.rows.length; }).concat(own4); } } catch (e) {}
      if (dupN) line += '\n' + dupN + (dupN === 1 ? ' new file is of a person who already has the certificate: it goes with its own remark.' : ' new files are of persons who already have the certificate: each goes with its own remark.');
      await call({ action: 'rd25KDone', portal: PORTAL, kind: ONINBOX ? 'inbox' : 'daily', result: result, n: listed, check: check, inbox: inbox, errs: errs.slice(0, 40), ver: VER, started: STARTED }).catch(function () {});
      try { sessionStorage.setItem('daftrFwd', JSON.stringify({ t: Date.now(), i: 0, step: 'open', led: LED ? 1 : 0, remark: S.remark, groups: groups.map(function (g) { return { svc: g.svc, sname: g.sname, task: g.task, tname: g.tname, list: g.list, rows: g.rows, remark: g.remark || '', w: g.w || '' }; }), log: [], msg: result === 'OK' ? 'Read OK. ' + line : 'Something is left. ' + line, ver: VER })); } catch (e) { return fail('This browser would not keep the forwarding list: ' + e.message); }
      say('Forwarding ' + fw + ' new ' + (fw === 1 ? 'application' : 'applications'), 'To the Dealing Assistant, remark "' + S.remark + '".\nThe page changes a few times. Keep this tab open.', 95);
      bye(); done = true; await sleep(800); return window.postMessage({ t: 'daftr-fwd-go' }, location.origin);
    }
    var note = fw && !EXT ? '\n' + fw + ' new in the inbox: they are forwarded only from the Daftr reader button on the office computer.' : '';
    if (msg9) line = msg9 + '\n' + line;
    await ended(okc, listed, ONINBOX ? { check: check, inbox: inbox, kind: 'inbox' } : { check: check }, (ONINBOX ? 'Inbox read at ' : 'Read OK, sent to Daftr at ') + atHm(), line + note, errs.length ? errs : ['JanSugam lists ' + N0(listed) + ', Daftr could open ' + N0(gotHist + skipped)]);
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
    var j = function (u) { return fget(u, { credentials: 'include', headers: { Accept: 'application/json' } }).then(function (r) { if (r.status === 401 || /login/i.test(r.url)) { var e = new Error('login'); e.lost = 1; throw e; } if (!r.ok) throw new Error('AAS answered ' + r.status); return r.text().then(function (t) { try { return JSON.parse(t); } catch (x) { var e2 = new Error('AAS did not send data'); if (STOP_LOGIN(parse(t))) e2.lost = 1; else e2.changed = 1; throw e2; } }); }); };
    var roles = [], seenRole = {};
    [].forEach.call(document.querySelectorAll('li[onclick*="SetSession"]'), function (li) { var a = li.querySelector('a[href*="/Home"]'), m = String(li.getAttribute('onclick')).match(/SetSession\(\s*'([^']*)'\s*,\s*'([^']*)'\s*\)/); if (!a || !m) return;
      var u = new URL(a.getAttribute('href'), location.href), c = (txt(li).match(/In-Process\)?\s*:\s*(\d+)/i) || [])[1], role = /Home_DO\.aspx/i.test(u.pathname) ? 'DO' : 'FGRA', k = role + u.searchParams.get('Authority') + u.searchParams.get('LocationValue');
      if (seenRole[k]) return; seenRole[k] = 1; roles.push({ role: role, q: u.searchParams, sess: m[1], dept: m[2], n: c == null ? null : Number(c) }); });
    if (!roles.length && /\/Admin\/Home(_DO)?\.aspx/i.test(location.pathname)) roles.push({ role: /Home_DO/i.test(location.pathname) ? 'DO' : 'FGRA', q: new URLSearchParams(location.search), n: null });
    if (!roles.length) { bye(); window.__drd = 0; return say('Open the Auto Appeal home page', 'Log in to aas.jk.gov.in. On the page "Click to Proceed As", click ' + BTN + '. Daftr reads both roles from there.', null, 'warn'); }
    var total = 0, want = 0, sent = 0, linked = 0, fetchN = 0, nw = 0, gaps = [], NM = { DO: 'Designated Officer', FGRA: 'First Grievance Redressal Authority' };
    for (var ri = 0; ri < roles.length && !stop; ri++) { var R = roles[ri];
      say('Reading the Auto Appeal System', NM[R.role] + ': the list of appeals', 5 + 90 * ri / roles.length);
      if (R.sess) { try { await fget(location.origin + '/Admin/landingpage.aspx/SetSession', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: "{name: '" + R.sess + "',deptcode: '" + R.dept + "'}" }); } catch (e) {} }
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
    var ok = !gaps.length, line = total + ' appeals read' + (roles.length > 1 ? ' (' + roles.map(function (r) { return NM[r.role]; }).join(', ') + ')' : ', ' + NM[roles[0].role] + ' only: for both roles click on the home page') + '.\n' + linked + ' linked to JanSugam or Revenue Plus' + (fetchN ? ', ' + fetchN + ' not in Daftr yet (the next JanSugam read fetches them)' : '') + '.' + (nw ? '\nNew since last read: ' + nw + '.' : '');
    await ended(ok, total, { check: { listed: want, read: total, linked: linked, fetch: fetchN } }, 'Read OK, sent to Daftr at ' + atHm(), line, gaps);
  }

  /* ================= RCCMS (25.4.0): the court's cases, read only ================= */
  async function rccms(S) {
    var B = location.origin + '/CCMSApp/', P = 'ctl00$ContentPlaceHolder1$', I = 'ctl00_ContentPlaceHolder1_';
    var get = function (u) { return fget(u, { credentials: 'include' }).then(function (r) { if (!r.ok) throw new Error('RCCMS answered ' + r.status); return r.text().then(function (t) { return { t: t, url: r.url }; }); }); };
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
      try { var rs = await fget(x.u, { credentials: 'include' }), ct = String(rs.headers.get('content-type') || ''), buf = await rs.arrayBuffer(), head = String.fromCharCode.apply(null, new Uint8Array(buf.slice(0, 5)));
        if (!/pdf/i.test(ct) && head !== '%PDF-') { var hd = parse(new TextDecoder().decode(buf)), src = (hd.querySelector('iframe[src],embed[src],object[data]') || {}); var su2 = src.getAttribute ? (src.getAttribute('src') || src.getAttribute('data')) : '';
          if (!su2) { errs.push(x.name + ': not a PDF'); continue; } rs = await fget(new URL(su2, x.u).href, { credentials: 'include' }); ct = String(rs.headers.get('content-type') || ''); buf = await rs.arrayBuffer(); }
        var mime = /image\/(jpeg|png)/i.test(ct) ? ct.match(/image\/(jpeg|png)/i)[0].toLowerCase() : 'application/pdf';
        var rr = await call({ action: 'rd25KRcDoc', ack: x.ack, kind: x.kind, no: x.no, name: x.name, file: { mime: mime, b64: b64(buf) } }); if (rr && (rr.kept || rr.have || rr.ok)) dn++; if (rr && rr.read) dr++; lim = rr && rr.limit ? lim + 1 : 0; }
      catch (e) { errs.push(x.name + ': ' + e.message); } }
    /* 5. the self-check against the dashboard */
    var gaps = []; if (want.pend != null && want.pend !== nY) gaps.push('RCCMS dashboard shows ' + want.pend + ' pending, Daftr read ' + nY);
    gaps.forEach(function (g) { errs.push(g); }); var ok = !gaps.length && !errs.length;
    var line = order.length + ' cases read: ' + nY + ' pending, ' + nD + ' disposed, ' + order.filter(function (a) { return cases[a].status === 'R'; }).length + ' dismissed' + (order.filter(function (a) { return cases[a].status === 'N'; }).length ? ', ' + order.filter(function (a) { return cases[a].status === 'N'; }).length + ' pending for approval' : '') + '.\n' +
      todo.length + ' read in full now' + (made ? ', ' + made + ' new in Court cases' : '') + '.' + (dn ? '\nDocuments: ' + dn + ' kept, ' + dr + ' read for the briefs' + (docs.length > di ? ', ' + (docs.length - di) + ' more next time' : '') + '.' : '');
    await ended(ok, order.length, { check: { listed: want.pend, read: nY, disposed: nD, docs: dn }, yours: yours }, 'Read OK, sent to Daftr at ' + atHm(), line, errs);
  }

  /* ================= Revenue Plus ================= */
  async function revplus(S) {
    var base = location.pathname.match(/^(.*?\/revenueplus\/)/i), DEF = location.origin + (base ? base[1] : '/revenueplus/') + 'pages/App/Default.aspx';
    /* 30.1.1 (Pushpak, 2 Jan 2027, 9:16 AM: stood at Service 6 of 29): nothing here waits without end. A page is asked twice, 45 and 90 seconds (the portal may hold the login's second request behind a dead first one); how = 'once' a late one, 2 minutes;
     * how = 'send' the one Submit of a forward: 3 minutes and never sent twice. */
    var W = Number(OPT.waitMs) || 45000, page = async function (url, L, how) { var r, P0 = L || null;
      if (how) r = await post(url, P0, how === 'send' ? W * 4 : W * 2.7); else try { r = await post(url, P0, W); } catch (e) { if (stop || !e.slow) throw e; await sleep(1000); r = await post(url, P0, W * 2); }
      var d = parse(r.t); d.__url = r.url; d.__t = r.t;
      /* 30.1.1 (Pushpak, 2 Jan 2027: taken as logged in on the page before the login): Revenue Plus answers its ErrorPage to one who is not logged in, and that page has a form1 too.
       * The dashboard asked for plainly settles it: that page again = no login. */
      if (ERRP.test(r.url)) { d.__out = !L && url === DEF; if (!d.__out) try { var r9 = await post(DEF, null, W); d.__out = ERRP.test(r9.url); } catch (e) {} }
      return d; }, ERRP = /\/errorpage\.aspx/i;
    var lost = function (d) { return d.__out || !d.getElementById('form1') && STOP_LOGIN(d) || /login\.aspx|parichay/i.test(String(d.__url || '')); };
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
    var nmOf = function (s) { return String(s || '').toLowerCase().replace(/[^a-z]/g, ''); };
    /* one service's list: p pending, d disposed, r reverted */
    var cur = d0;
    var listOf = async function (sv, st, how, line) { var L = formList(cur.getElementById('form1')); L = fset(L, rbl.name, st); L = fset(L, ddl.name, sv.v); L = fset(L, '__EVENTTARGET', ''); L = fset(L, '__EVENTARGUMENT', ''); L = L.filter(function (x) { return !/ScriptManager/i.test(x[0]); }); L.push([vbtn.name, vbtn.value || 'View']);
      var t0 = Date.now(), tk = line && setInterval(function () { var n = Math.round((Date.now() - t0) / 1000); if (!stop && !done && n >= 15) say(line[0], line[1] + '\nRevenue Plus is slow here: waited ' + n + ' seconds. Daftr goes on by itself.', line[2]); }, 5000), d;
      try { d = await page(DEF, L, how); } finally { clearInterval(tk); } if (lost(d)) { var er = new Error('login'); er.lost = 1; throw er; } if (!d.getElementById('form1')) { var e2 = new Error('changed'); e2.changed = 1; throw e2; } cur = d; return d; };
    var ENDS = {}, NODAY = 0, HEADS = {};
    var rowsOf = function (d, sv, st) { var out = [], tbl = [].filter.call(d.querySelectorAll('table'), function (t) { return /application no/i.test(txt(t.rows[0] || null)) && t.querySelector('th'); })[0];
      if (!tbl) { HEADS[nmOf(sv.name) + st] = [].map.call(d.querySelectorAll('table'), function (t) { return t.rows[0] && !/service name/i.test(txt(t.rows[0])) && t.rows.length + ' rows: ' + txt(t.rows[0]).slice(0, 160); }).filter(Boolean).slice(0, 4).join(' | '); return out; }   // what stood there instead, for the log
      var hdr = [].map.call(tbl.rows[0].cells, function (c) { return txt(c).toLowerCase(); }), col = function (re) { for (var i = 0; i < hdr.length; i++) if (re.test(hdr[i])) return i; return -1; };
      var ix = { app_no: col(/application no/), name: col(/name/), mobile: col(/mobile/), village: col(/village/), khasra: col(/khasra/), purpose: col(/purpose/), applied: col(/application date|applied/), reverts: col(/revert/), days: col(/days passed/), by: col(/action by/), due: col(/delivery date/) };
      /* 30.0.2 the lists of finished files carry how each one ended: Disposal Date, Status, Reason; Revert Date, Remarks, Reverted By */
      if (st === 'd') { ix.fd = col(/dispos\w* date|date of dispos/); ix.fs = col(/^status/); ix.fw = col(/^reason/); ix.reverts = -1; } else if (st === 'r') { ix.fd = col(/revert\w* date|date of revert/); ix.fw = col(/^remarks/); ix.fb = col(/reverted by/); ix.reverts = -1; }
      if (ix.app_no < 0) return null;
      [].slice.call(tbl.rows, 1).forEach(function (tr) { var c = tr.cells; if (c.length < 4) return; var g = function (k) { return ix[k] >= 0 && c[ix[k]] ? txt(c[ix[k]]) : ''; }, no = g('app_no'); if (!/^[A-Za-z0-9][A-Za-z0-9\/-]{3,}$/.test(no)) return;
        var dpc = ix.days >= 0 ? c[ix.days] : null, bg = dpc ? String(dpc.getAttribute('style') || '').toLowerCase() : '', btn = tr.querySelector('input[name$="btnProcessApplication"]');
        out.push({ app_no: no, name: g('name'), mobile: g('mobile'), village: g('village'), khasra: g('khasra'), purpose: g('purpose'), applied: dt(g('applied')), resub: rsub(g('applied')), reverts: num(g('reverts')), days: num(g('days')), by: g('by'), due: dt(g('due')), svc: sv.v, svc_name: sv.name, st: st.toUpperCase(), blue: /background-color:\s*blue/.test(bg), btn: btn ? btn.name : '' });
        if (st !== 'p') { var fs = g('fs'), sk = sv.name + ', ' + (st === 'd' ? 'disposed' : 'reverted') + ': ' + (fs || '-'), z = out[out.length - 1]; ENDS[sk] = (ENDS[sk] || 0) + 1;
          z.fin = { d: dt(g('fd')) || (window.RPF46 ? String(window.RPF46.date(g('fd'))).slice(0, 10) : ''), o: st === 'r' ? 'B' : /reject|refus/i.test(fs) ? 'R' : /revert|return/i.test(fs) ? 'B' : fs ? 'I' : '', why: g('fw').slice(0, 300), by: g('fb').slice(0, 80) }; if (!z.fin.d) NODAY++; } }); return out; };
    var all = [], seenA = {}, gaps = [], forward = [], fwdLog = [], fwdOk = 0, fwdNo = 0, sts = KIND === 'year' ? ['p', 'd', 'r'] : ['p'];
    /* a list that does not answer is asked again after all the others; two services in a row without an answer: the portal itself is down, said at once */
    /* 30.1.1 the portal's own count (the Applications Count grid, when it adds up to the portal's totals) says which services have anything at all: only those are asked. On 2 Jan 2027
     * that is 7 of 29, and the one it stood at, Copy of Mutation, had nothing pending. Where the count does not add up, every service is asked, as before. */
    var gsum = function (k) { return grid.reduce(function (a, g) { return a + (g[k] || 0); }, 0); }, pOk = grid.length && sum.pending != null && gsum('pending') === sum.pending, tOk = grid.length && sum.total != null && gsum('total') === sum.total;
    var need = function (name, st) { var g = grid.filter(function (x) { return nmOf(x.name) === nmOf(name); })[0]; if (st === 'p') return !pOk || !!(g && g.pending); if (!tOk) return true; return !!(g && g.total && (st !== 'd' || g.appr == null || g.rej == null || g.appr + g.rej)); };
    var JOBS = []; SVC.forEach(function (x, i) { sts.forEach(function (y, j) { if (need(x.name, y)) JOBS.push([i, j, 0]); }); }); var NJ = JOBS.length, WS = []; JOBS.forEach(function (J) { if (WS.indexOf(J[0]) < 0) WS.push(J[0]); });
    for (var ji = 0; ji < JOBS.length && !stop; ji++) { var si = JOBS[ji][0], k = JOBS[ji][1], late = JOBS[ji][2], sv = SVC[si];
      { var LN = [KIND === 'year' ? 'Reading all years' : 'Reading Revenue Plus', (late ? 'Asking once more: ' : 'Service ' + (WS.indexOf(si) + 1) + ' of ' + WS.length + ': ') + sv.name + (KIND === 'year' ? ' (' + { p: 'pending', d: 'disposed', r: 'reverted' }[sts[k]] + ')\nRevenue Plus gives every year in one list. You choose the year after this, in Daftr.' : ''), 5 + 70 * Math.min(ji, NJ) / NJ]; say(LN[0], LN[1], LN[2]);
        var dl; try { dl = await listOf(sv, sts[k], late ? 'once' : '', LN); } catch (e) { if (stop) return;
          if (e.slow && hung >= 4) { if (all.length) await call({ action: 'rd25KRp', kind: KIND, rows: all, complete: false }).catch(function () {}); return stopped(sv.name, 'Revenue Plus is not answering just now.'); }
          if (e.slow && !late) { JOBS.push([si, k, 1]); continue; }
          if (e.lost) { if (all.length) await call({ action: 'rd25KRp', kind: KIND, rows: all, complete: false }).catch(function () {}); return stopped(sv.name, 'Your Revenue Plus login has ended.'); } if (e.changed) return changed(sv.name + ' list'); errs.push(sv.name + ': ' + e.message); gaps.push(sv.name); continue; }
        var lb = dl.querySelector('[id$="serviceIdNameTehsil"]'), lbt = lb ? txt(lb).replace(/^for service type\s*:\s*/i, '') : null;
        if (lbt != null && lbt && lbt.toLowerCase() !== sv.name.toLowerCase()) { errs.push(sv.name + ': the portal showed the list of ' + lbt); gaps.push(sv.name); continue; }   // never take another service's list as this one
        var R = rowsOf(dl, sv, sts[k]); if (R === null) { var empty = /no record|no data|not found/i.test(txt(dl.body)) || !dl.querySelector('table'); if (!empty && dl.querySelector('[id*="rptPendingReportTehsil"]')) return changed(sv.name + ' list columns'); R = []; }
        R.forEach(function (r) { if (!seenA[r.st + r.app_no]) { seenA[r.st + r.app_no] = 1; all.push(r); } }); await sleep(150); } }
    if (stop) return;
    /* 25.7.1 Change of Land Use: not in the Statistics list, it has its own page (menu "Change of Land Use", clu.aspx). Read only: Daftr never forwards these. */
    var CLU = { v: 'CLU', name: 'Change Of Land Use' }, cluOk = false;
    try { var ca = [].filter.call(d0.querySelectorAll('a[href*="__doPostBack"]'), function (x) { return /change of land use/i.test(txt(x)); })[0], cm = ca && String(ca.getAttribute('href')).match(/__doPostBack\('([^']+)'/);
      if (!sts.some(function (x) { return need(CLU.name, x); })) cluOk = true; else if (cm) { say(KIND === 'year' ? 'Reading all years' : 'Reading Revenue Plus', 'Change of Land Use', 76);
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
    var nm = nmOf, SN = SVC.map(function (s) { return nm(s.name); }).concat(cluOk ? [nm(CLU.name)] : []), P = all.filter(function (r) { return r.st === 'P'; });
    var exp = 0, notIn = []; grid.forEach(function (g) { if (SN.indexOf(nm(g.name)) >= 0) exp += g.pending || 0; else if (g.pending) notIn.push(g.name + ' (' + g.pending + ')'); });
    var ok = !gaps.length && (grid.length ? exp === P.length : sum.pending == null || sum.pending === P.length);
    var check = { listed: P.length, portal: grid.length ? exp : sum.pending, portal_total: sum.pending, not_listed: notIn, gaps: gaps };
    /* 30.0.2 the year read: the finished files of each service against the portal's own count. What is short is named, never passed over */
    if (KIND === 'year') { var got = {}, short = []; all.forEach(function (r) { if (r.st === 'D') got[nm(r.svc_name)] = (got[nm(r.svc_name)] || 0) + 1; });
      grid.forEach(function (g) { var w = (g.appr || 0) + (g.rej || 0), h = got[nm(g.name)] || 0; if (h < w) { short.push(g.name + ': ' + h + ' of ' + w + ' finished files'); var hd = HEADS[nm(g.name) + 'd']; if (hd) check.heads = ((check.heads ? check.heads + ' || ' : '') + g.name + ': ' + hd).slice(0, 600); } });
      check.short = short; check.miss = short.reduce(function (a, x) { var m = x.match(/(\d+) of (\d+) finished/); return a + Number(m[2]) - Number(m[1]); }, 0); check.ends = ENDS; check.noday = NODAY; short.forEach(function (x) { errs.push('The portal lists only ' + x); }); if (NODAY) errs.push(NODAY + ' finished files have no date on the portal\'s list'); }
    /* ----- forward the new ones (blue): NT, Girdawar, the halqa Patwari ----- */
    var route = S.route || {}, place = S.place || {};
    if (KIND === 'daily' && !OPT.noFwd) {
      forward = P.filter(function (r) { return r.blue; });
      for (var fi = 0; fi < forward.length && !stop; fi++) { var r = forward[fi], hq = place[nm(r.village)] || '', ph = hq && route.ph && route.ph[hq];
        say('Forwarding on Revenue Plus', (fi + 1) + ' of ' + forward.length + ': ' + r.app_no + '\nTo the NT, the Girdawar and the Patwari', 78 + 18 * fi / Math.max(1, forward.length));
        if (!ph || !route.nt || !route.gq) { fwdNo++; fwdLog.push({ ref: r.app_no, to: '', ok: 0, note: !ph ? 'Village "' + r.village + '" not placed in a halqa: Check these' : 'NT or Girdawar not set in Daftr' }); continue; }
        var res = await rpForward(r, ph); fwdLog.push({ ref: r.app_no, to: [route.nt.t, route.gq.t, ph.t].join(', '), ok: res.ok ? 1 : 0, note: res.note || '' }); if (res.ok) { fwdOk++; r.blue = false; } else fwdNo++;
        if (hung >= 4) break;   // 30.1.1 the portal is down: the rest stay new, for the next reading
        if (res.lost) { await call({ action: 'rd25KFwd', portal: PORTAL, list: fwdLog }).catch(function () {}); return stopped('forward ' + r.app_no, 'Your Revenue Plus login has ended while forwarding.'); }
        if (res.changed) { await call({ action: 'rd25KFwd', portal: PORTAL, list: fwdLog }).catch(function () {}); return changed('forward form of ' + r.app_no); } }
      if (fwdLog.length) await call({ action: 'rd25KFwd', portal: PORTAL, list: fwdLog }).catch(function (e) { errs.push('Forward log: ' + e.message); });
    }
    /* ----- 29.13.1 the movement table of each pending mutation and demarcation (file page, GridViewMembersRemarks). Read only:
     * Process opens the page as the forward does, nothing is pressed after it. Files still new (blue) are left to the forward. ----- */
    if (KIND === 'daily' && !OPT.noMoves) { var MV = P.filter(function (r) { return !r.blue; });   // 30.0 every file that is in the field or back from it: who holds it now, and what its page says

      for (var mi = 0; mi < MV.length && !stop; mi++) { say('Reading Revenue Plus', 'File ' + MV[mi].app_no + ' (' + (mi + 1) + ' of ' + MV.length + ')', 90 + 5 * mi / Math.max(1, MV.length));
        try { var mres = await rpMoves(MV[mi]); if (mres && mres.lost) break; if (mres && mres.moves) { MV[mi].moves = mres.moves; if (mres.page) MV[mi].page = mres.page; } } catch (e) { errs.push('Movement ' + MV[mi].app_no + ': ' + e.message); if (hung >= 4) break; } } }
    /* ----- the SVAMITVA property cards ----- */
    /* 29.9.3 (his question 21 Dec 2026, 7:11 PM: "Always report 1 problem"): since Change of Land Use was read first (18 Dec), the card page was
     * asked with the first dashboard's form, and Revenue Plus no longer gave the list after other pages (the forwards learnt the same on 19 Dec):
     * "none found" on every read. Now from a fresh dashboard, then the page itself; the table is found by its Card No heading; if there is still
     * no list, Daftr says which page it got. */
    var cards = null, cardN = null;
    if (!OPT.noCards) { say('Reading Revenue Plus', 'SVAMITVA property cards', 96);
      try { cards = await cardsRead(); cardN = cards.length; } catch (e) { cards = null; errs.push('Property cards: ' + e.message); } }
    /* 30.0 a file that was pending in Daftr and is in no pending list now: how it ended, from that service's disposed and reverted lists, the same day */
    if (KIND === 'daily' && !gaps.length && S.open) { var inP = {}, goneS = {}, goneN = {}; P.forEach(function (r) { inP[r.app_no] = 1; }); S.open.forEach(function (x) { if (!inP[x[0]] && x[1] !== 'CLU') { goneS[x[1]] = 1; goneN[x[0]] = 1; } });
      for (var gi = 0; gi < SVC.length && !stop; gi++) if (goneS[SVC[gi].v]) for (var gk = 0; gk < 2; gk++) try { say('Reading Revenue Plus', 'How the finished files ended', 95); var gR = rowsOf(await listOf(SVC[gi], ['d', 'r'][gk]), SVC[gi], ['d', 'r'][gk]) || []; gR.forEach(function (r) { if (goneN[r.app_no]) { delete goneN[r.app_no]; all.push(r); } }); } catch (e) { if (e.lost) break; } }
    say('Sending to Daftr', P.length + ' pending' + (KIND === 'year' ? ', ' + (all.length - P.length) + ' disposed or reverted' : ''), 98);
    var rr; try { rr = await call({ action: 'rd25KRp', kind: KIND, rows: all.map(function (x) { var y = Object.assign({}, x); delete y.btn; return y; }), complete: KIND === 'daily' && !gaps.length, cards: cards }); } catch (e) { return fail(e.message); }
    var cardTxt = cards ? '\nProperty cards: ' + cardN + (rr.cards && rr.cards.err ? ' (not saved: ' + rr.cards.err + ')' : rr.cards ? ', ' + rr.cards.added + ' new' : '') : '';
    if (check.miss > 5) ok = false;   // one or two that the portal itself does not list are told, and the reading stands
    var byY = {}; all.forEach(function (r) { var y = String(r.applied || '').slice(0, 4); if (!/^20\d\d$/.test(y)) y = String(r.app_no).slice(8, 12); if (/^20[12]\d$/.test(y)) byY[y] = (byY[y] || 0) + 1; }); var yrs9 = Object.keys(byY).sort().reverse().map(function (y) { return y + ': ' + N0(byY[y]); }).join(', ');
    var fin9 = all.filter(function (r) { return r.st === 'D'; }).length, line = (KIND === 'year' ? (yrs9 ? yrs9 + '.\nFor one year and its Excel: in Daftr, Portals, Read a year.\n' : '') + fin9 + ' finished files with their day and result, ' + all.filter(function (r) { return r.st === 'R'; }).length + ' returned.\n' + (check.miss ? 'Not on the portal\'s lists: ' + check.short.join(', ') + '.\n' : '') : '') + P.length + ' pending read' + (check.portal != null ? ', portal shows ' + check.portal : '') + '.' + (notIn.length ? '\nNot in the Statistics list: ' + notIn.join(', ') + '.' : '') + (KIND === 'daily' ? '\nForwarded: ' + fwdOk + (fwdNo ? ', not forwarded: ' + fwdNo + '.\n' + fwdLog.filter(function (x) { return !x.ok; }).slice(0, 4).map(function (x) { return x.ref + ': ' + String(x.note || '').replace(/^Not forwarded: /, ''); }).join('\n') + (fwdNo > 4 ? '\n(more in Daftr)' : '') + '\nForward these by hand today.' : '.') : '') + cardTxt + (errs.length ? '\n' + errs.length + ' problems: listed in Daftr.' : '');
    var x9 = { check: check, grid: grid, sum: sum, cards: cardN, fwd: KIND === 'daily' ? { ok: fwdOk, no: fwdNo } : null, fin: KIND === 'year' ? 1 : 0, chunk: KIND === 'year' ? 0 : null };
    if (KIND === 'year') await finish(ok ? 'OK' : 'MISMATCH', all.length, x9, ok ? 'All years are read' : 'Read, but not in full', line, ok ? 'ok' : 'warn');
    else await ended(ok, all.length, x9, 'Read OK, sent to Daftr at ' + atHm(), line, gaps.length ? errs : ['Revenue Plus counts ' + check.portal + ' pending, its own lists show ' + P.length]);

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
      var out = [], pg = 1, K46 = typeof window !== 'undefined' && window.RPF46, P46 = null; try { P46 = K46 ? K46.read(f) : null; } catch (e) {}
      for (var guard = 0; guard < 6; guard++) { var t = f.querySelector('table[id$="GridViewMembersRemarks"]'); if (!t) break;
        var hd = [].map.call((t.rows[0] || { cells: [] }).cells, function (c) { return txt(c).toLowerCase(); }), ci = function (re, d) { for (var i = 0; i < hd.length; i++) if (re.test(hd[i])) return i; return d; };
        var iI = ci(/^id$/, 0), iB = ci(/forwarded by/, 1), iT = ci(/pending with/, 2), iD = ci(/date/, 3);
        if (K46) out = out.concat(K46.moves(t)); else [].slice.call(t.rows, 1).forEach(function (row) { var c = row.cells; if (!c || c.length < 4 || row.querySelector('table')) return; var o = { id: txt(c[iI]), by: txt(c[iB]), to: txt(c[iT]), at: txt(c[iD]) }; if (o.by || o.to) out.push(o); });
        /* the table's own pager: the next page number, if any */
        var nx = [].filter.call(t.querySelectorAll('a[href*="__doPostBack"]'), function (a) { return txt(a) === String(pg + 1); })[0], m = nx && String(nx.getAttribute('href')).match(/__doPostBack\('([^']+)','([^']*)'\)/);
        if (!m) break; var F = f.getElementById('form1'), L2 = formList(F); L2 = fset(L2, '__EVENTTARGET', m[1]); L2 = fset(L2, '__EVENTARGUMENT', m[2]); L2 = L2.filter(function (x) { return !/ScriptManager/i.test(x[0]) && !/^btn|\$btn/i.test(x[0]); });
        f = await page(new URL(F.getAttribute('action') || f.__url, f.__url || DEF).href, L2); if (lost(f)) return { lost: 1 }; pg++; }
      if (P46) P46.mv = out; return { moves: out, page: P46 }; }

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
        var fin; try { fin = await page(url(), L3, 'send'); } catch (e) { if (!e.slow) throw e; return { ok: 0, note: 'Revenue Plus did not answer after Submit. Daftr looks at this file again in the next reading' }; } if (lost(fin)) return { lost: 1 };
        if (/Your Review Has Been Submitted/i.test(fin.__t)) return { ok: 1 };
        return { ok: 0, note: 'Revenue Plus did not say "Your Review Has Been Submitted"' };
      } catch (e) { if (e.lost) return { lost: 1 }; if (e.changed) return { changed: 1 }; return { ok: 0, note: e.message }; }
    }
  }
};
window.__daftrRdVer = "2.7.30";
