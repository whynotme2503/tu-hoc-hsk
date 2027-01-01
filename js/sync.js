/* Đăng nhập thật và lưu tiến độ lên Google Sheet. Máy nào cũng giữ một bản, hai bản khác nhau thì gộp lại, không bản nào bị mất. */
(function () {
  'use strict';
  var H = window.H, URL = String(window.THH_API || '').trim(), rev = 0, timer = null, busy = false, dirty = false, wait = 20000;
  H.live = !!URL;
  function call(action, p) {
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, 30000), b = { action: action, code: H.session() }; for (var k in p || {}) b[k] = p[k];
    return fetch(URL, { method: 'POST', body: JSON.stringify(b), signal: c.signal, redirect: 'follow' }).then(function (r) { return r.json(); }).catch(function () { return { ok: false, error: 'network' }; }).then(function (r) { clearTimeout(t); return r; });
  }
  function info(v) { var k = 'thh-hs:' + H.session(); if (v !== undefined) { try { if (v) localStorage.setItem(k, JSON.stringify(v)); else localStorage.removeItem(k); } catch (e) {} H._info = v; return v; } if (H._info === undefined) try { H._info = JSON.parse(localStorage.getItem(k)); } catch (e) { H._info = null; } return H._info; }
  H.me = function () { var i = H.live ? info() : null; return i ? i.name : H.session(); };
  H.lvs = function () { var i = H.live ? info() : null, a = i && i.lv ? String(i.lv).split(',').map(Number).filter(function (x) { return x >= 1 && x <= 3; }) : []; return a.length ? a : [1, 2, 3]; };
  /* gói gọn: danh sách câu đã đúng chiếm chỗ nhất nên nối thành một chuỗi */
  function pack(s) { var o = {}; for (var k in s) o[k] = s[k]; o.ok = Object.keys(s.ok || {}).join(' '); o.v = 2; return JSON.stringify(o); }
  function unpack(t) { if (!t) return null; try { var o = JSON.parse(t), m = {}; String(o.ok || '').split(' ').forEach(function (h) { if (h) m[h] = 1; }); o.ok = m; return o; } catch (e) { return null; } }
  function last(s) { return Object.keys(s.log || {}).sort().pop() || ''; }
  function merge(a, b) {   /* a: bản trên máy này, b: bản trên máy chủ */
    if (!b) return a; var big = function (x, y) { x = x || {}; y = y || {}; var o = {}, k; for (k in y) o[k] = y[k]; for (k in x) if (!(o[k] >= x[k])) o[k] = x[k]; return o; }, any = function (x, y) { var o = {}, k; for (k in y || {}) o[k] = y[k]; for (k in x || {}) if (x[k] || !(k in o)) o[k] = x[k]; return o; };
    var o = {}, nw = (a.t || 0) >= (b.t || 0) ? a : b, k; for (k in b) o[k] = b[k]; for (k in a) o[k] = a[k]; ['lv', 'src', 'at'].forEach(function (f) { if (nw[f]) o[f] = nw[f]; });
    o.done = any(a.done, b.done); o.ok = any(a.ok, b.ok); o.heard = any(a.heard, b.heard); o.log = big(a.log, b.log); o.best = big(a.best, b.best); o.sets = big(a.sets, b.sets); o.step = {}; [b.step, a.step].forEach(function (s) { for (var d in s || {}) o.step[d] = any(s[d], o.step[d]); });
    o.wk = {}; [b.wk, a.wk].forEach(function (w) { for (var q in w || {}) { var x = o.wk[q], y = w[q]; if (!x || y[0] + y[1] > x[0] + x[1]) o.wk[q] = y; } }); o.xp = Math.max(a.xp || 0, b.xp || 0); var s = {}; o.tests = (b.tests || []).concat(a.tests || []).filter(function (t) { if (s[t.t]) return false; return s[t.t] = 1; }).sort(function (x, y) { return x.t - y.t; }).slice(-60); o.t = Math.max(a.t || 0, b.t || 0); return o;
  }
  H._merge = merge; H._pack = pack; H._unpack = unpack;
  function sum() {
    var s = H.S(), c = H.current(), l = H.lesson(c.id), d = { 1: 0, 2: 0, 3: 0 }, n = { 1: 0, 2: 0, 3: 0 }, w = H.weak(); [1, 2, 3].forEach(function (v) { H.level(v).forEach(function (x) { n[v] += x.plan.length; d[v] += H.lessonDone(x); }); });
    return { cur: c.all ? 'Đã học hết HSK ' + l.lv : 'HSK ' + l.lv + ', bài ' + l.n + ', ngày ' + H.dayNo(c.id, c.d), lv: l.lv, day: d, tot: n, xp: s.xp, streak: H.streak(), tests: s.tests.slice(-20).map(function (t) { return { t: t.t, name: t.name, sc: t.sc }; }), words: w.filter(function (q) { return q.t === 'w'; }).slice(0, 20).map(function (q) { return q.x; }), gram: w.filter(function (q) { return q.t === 'g'; }).slice(0, 10).map(function (q) { return q.x; }) };
  }
  function push() {
    if (!H.live || busy || !dirty || !info()) return Promise.resolve(); busy = true; dirty = false; clearTimeout(timer); timer = null; var who = H.session();
    return call('sync', { rev: rev, state: pack(H.S()), sum: sum() }).then(function (r) {
      busy = false; if (H.session() !== who) return;
      if (r.ok) { rev = r.rev; wait = 20000; info({ name: r.name, lv: r.lv }); if (dirty) later(); return; }
      if (r.error === 'rev') { rev = r.data.rev; H.setS(merge(H.S(), unpack(r.data.state))); dirty = true; return push(); }
      if (r.error === 'auth') return kick(); dirty = true; wait = Math.min(wait * 2, 300000); later();   /* mất mạng hoặc máy chủ bận: giữ trên máy, thử lại sau */
    });
  }
  function later() { if (!timer) timer = setTimeout(function () { timer = null; push(); }, wait); }
  function kick() { info(null); H.logout(); H.note = 'Mã của bạn đã bị khóa hoặc không còn dùng được. Hỏi lại giáo viên nhé.'; history.replaceState(null, '', location.pathname); H.render(); }
  H.changed = function () { if (!H.live) return; dirty = true; later(); };
  H.flush = function () { return push(); };
  H.signIn = function (code) {
    if (!H.live) { H.login(code); return Promise.resolve({ ok: true }); } var old = H.session(); H.login(code); H._info = undefined;
    return call('login').then(function (r) { if (!r.ok) { H.logout(); if (old) H.login(old); return r; } info({ name: r.name, lv: r.lv }); take(r); return r; });
  };
  function take(r) { rev = r.data.rev; var srv = unpack(r.data.state); H.setS(merge(H.S(), srv)); var a = H.lvs(), s = H.S(); if (a.indexOf(s.lv) < 0) s.lv = a[0]; if (!srv || pack(H.S()) !== r.data.state) { dirty = true; later(); } }
  /* mở lại web: vào học ngay bằng bản trên máy, đồng thời lấy bản mới từ máy chủ */
  H.resume = function () { if (!H.live || !H.session()) return; if (!info()) { H.logout(); return; } var who = H.session(); call('login').then(function (r) { if (H.session() !== who) return; if (r.ok) { var b = pack(H.S()), lv = String(H.lvs()); info({ name: r.name, lv: r.lv }); take(r); if ((pack(H.S()) !== b || String(H.lvs()) !== lv) && /^#?(hom-nay|lo-trinh)?$/.test(location.hash)) H.render(); } else if (r.error === 'auth') kick(); }); };
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') push(); });
  addEventListener('online', function () { if (dirty) push(); });
})();
