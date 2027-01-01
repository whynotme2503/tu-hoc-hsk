/* Tàu cao tốc, Quán mì đêm, Xây tháp chữ */
(function () {
  'use strict';
  var H = window.H, $ = H.$, $$ = H.$$, esc = H.esc, K = H.G.kit, more = H.G.more, KAI = '"LXGW WenKai Screen","LXGW WenKai","Kaiti SC",KaiTi,serif', UI = '"Be Vietnam Pro",sans-serif';
  function stage(st, step) {
    var c = document.createElement('canvas'); st.appendChild(c); var x = c.getContext('2d'), v = { c: c, x: x, w: 0, h: 0 }, raf, last = 0, dead = false;
    function size() { var d = Math.min(devicePixelRatio || 1, 2); v.w = st.clientWidth; v.h = st.clientHeight; c.width = v.w * d; c.height = v.h * d; x.setTransform(d, 0, 0, d, 0, 0); }
    function loop(t) { if (dead) return; var dt = Math.min(.05, (t - last) / 1000 || 0); last = t; step(dt, v); raf = requestAnimationFrame(loop); }
    addEventListener('resize', size); size(); raf = requestAnimationFrame(loop); v.stop = function () { dead = true; cancelAnimationFrame(raf); removeEventListener('resize', size); }; return v;
  }
  function rr(x, a, b, w, h, r) { r = Math.min(r, w / 2, h / 2); x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  function txt(x, t, a, b, size, col, f) { x.fillStyle = col; x.font = size + 'px ' + (f || KAI); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, a, b); }
  var HUD = '<span class="sc num" id="sc">0</span><span class="cb" id="cb"></span><span class="num" id="lf"></span><span class="lives" id="lv"></span>';
  function hud(el, o) { $('#sc', el).textContent = o.score; $('#cb', el).textContent = o.combo > 1 ? 'x' + Math.min(o.combo, 8) : ''; $('#lf', el).textContent = o.label; $('#lv', el).textContent = '●'.repeat(Math.max(0, o.lives)) + '○'.repeat(5 - Math.max(0, o.lives)); $('#lv', el).setAttribute('aria-label', 'Còn ' + o.lives + ' mạng'); }
  function trio(ws, w) { return H.shuffle(H.shuffle(ws.filter(function (q) { return q !== w && q.w !== w.w; })).slice(0, 2).concat([w])); }
  function deck(ws, n) { var o = []; while (o.length < n) o = o.concat(H.shuffle(ws)); return o.slice(0, n); }

  /* ================= TÀU CAO TỐC ================= */
  more.tau = function (src) {
    var N = 20, ws = K.pool(src, 8).slice(0, 40), q = deck(ws, N), i = 0, lane = 1, pos = 1, z = 1, opts, o = { score: 0, combo: 0, lives: 5, label: '' }, miss = [], over = false, T = 0, dist = 0, sp = [], flash = 0, boost = 0, show = 0;
    var el = K.shell('tau', HUD, '<div class="stage"></div><div class="ask-b"></div>'), v;
    function setup() { opts = trio(ws, q[i]); z = 1; o.label = 'Cổng ' + (i + 1) + '/' + N; hud(el, o); $('.ask-b', el).innerHTML = '<b>' + esc(q[i].v) + '</b>'; }
    /* phối cảnh: p = 0 ở chân trời, 1 ở mũi tàu */
    function Y(p) { return v.h * (.3 + .56 * p); } function X(l, p) { return v.w / 2 + (l - 1) * Math.min(v.w * .3, 250) * (.04 + .96 * p); }
    function gate() {
      var ok = opts[lane] === q[i]; if (ok) { o.combo++; o.score += 50 * Math.min(o.combo, 8); boost = .5; H.sfx('ok', o.combo - 1); H.say(q[i].w, q[i].au); for (var k = 0; k < (K.calm ? 0 : 24); k++) sp.push({ x: X(lane, 1), y: Y(.9), vx: (Math.random() - .5) * 420, vy: -Math.random() * 380, a: 1 }); }
      else { o.lives--; o.combo = 0; flash = 1; show = 1.3; miss.push(q[i]); H.sfx('no'); H.say(q[i].w, q[i].au); }
      i++; if (o.lives <= 0 || i >= N) { over = true; hud(el, o); setTimeout(function () { if (document.body.contains(el)) K.result(el, 'tau', o.score, o.lives <= 0 ? 'Hết mạng ở cổng ' + i + '.' : 'Tàu đã về ga.', miss, function () { more.tau(src); }); }, 900); } else setup();
    }
    function step(dt) {
      var x = v.x, W = v.w, Hh = v.h; T += dt; boost = Math.max(0, boost - dt); show = Math.max(0, show - dt); var speed = (1 / (4.6 - i * .075)) * (1 + boost * .5); dist += dt * (.9 + i * .02 + boost * 2); pos += (lane - pos) * Math.min(1, dt * 11);
      var g = x.createLinearGradient(0, 0, 0, Hh * .34); g.addColorStop(0, '#EE8CA2'); g.addColorStop(1, '#FCE3D0'); x.fillStyle = g; x.fillRect(0, 0, W, Hh);
      x.fillStyle = '#FFF6DC'; x.beginPath(); x.arc(W * .72, Hh * .19, Math.min(54, W * .08), 0, 7); x.fill();
      [['#C98BA6', .3, 90, .12], ['#7FA68F', .305, 52, .3]].forEach(function (m, n) { x.fillStyle = m[0]; x.beginPath(); x.moveTo(0, Hh * m[1] + 2); for (var a = 0; a <= W + 20; a += 20) x.lineTo(a, Hh * m[1] - m[2] * (.55 + .45 * Math.sin(a * .006 * (n + 1) + n * 2 + (pos - 1) * m[3])) * (Hh / 760)); x.lineTo(W, Hh * m[1] + 2); x.fill(); });
      x.fillStyle = '#2F8A6B'; x.fillRect(0, Hh * .3, W, Hh * .7); for (var b = 0; b < 12; b++) { var p0 = ((b + dist * 1.6) % 12) / 12, yy = Y(p0 * p0 * 1.4); x.fillStyle = b % 2 ? '#2A7E61' : '#2F8A6B'; var p1 = ((b + .5 + dist * 1.6) % 12) / 12; if (p1 > p0) x.fillRect(0, yy, W, Math.max(0, Y(p1 * p1 * 1.4) - yy)); }
      for (var l = 0; l < 3; l++) { var hw = Math.min(W * .105, 88); x.fillStyle = l === lane ? '#1B5A4A' : '#0E3B32'; x.beginPath(); x.moveTo(X(l, 0) - hw * .05, Y(0)); x.lineTo(X(l, 1.3) - hw * 1.25, Y(1.3)); x.lineTo(X(l, 1.3) + hw * 1.25, Y(1.3)); x.lineTo(X(l, 0) + hw * .05, Y(0)); x.fill();
        x.fillStyle = '#9C7B5B'; for (var s = 0; s < 14; s++) { var p = ((s + dist * 2.2) % 14) / 14; p = p * p * 1.3; var w1 = hw * (.05 + .8 * p); x.fillRect(X(l, p) - w1, Y(p), w1 * 2, 1 + 7 * p); }
        x.strokeStyle = '#F6DCE0'; [-1, 1].forEach(function (d) { x.lineWidth = 3.5; x.beginPath(); x.moveTo(X(l, 0) + d * hw * .03, Y(0)); x.lineTo(X(l, 1.3) + d * hw * .74, Y(1.3)); x.stroke(); }); }
      if (!over) { z -= dt * speed; var pz = .2 + .8 * Math.pow(1 - Math.max(0, z), 1.9); drawGate(x, pz); if (z <= .06) gate(); }
      train(x, W, Hh);
      sp.forEach(function (q) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 700 * dt; q.a -= dt * 1.4; if (q.a > 0) { x.globalAlpha = q.a; x.fillStyle = '#F4E24B'; x.fillRect(q.x, q.y, 7, 7); } }); x.globalAlpha = 1; sp = sp.filter(function (q) { return q.a > 0; });
      if (flash > 0) { x.fillStyle = 'rgba(222,42,100,' + flash * .4 + ')'; x.fillRect(0, 0, W, Hh); flash -= dt * 2.5; }
      if (show > 0 && miss.length) { var mw = miss[miss.length - 1]; x.fillStyle = '#0E3B32'; rr(x, W / 2 - 150, Hh * .05, 300, 62, 14); x.fill(); txt(x, mw.w, W / 2 - 70, Hh * .05 + 32, 34, '#F4E24B'); txt(x, mw.py, W / 2 + 62, Hh * .05 + 32, 18, '#fff', UI); }
    }
    function drawGate(x, p) { var y = Y(p), s = .1 + .9 * p, gap = Math.min(v.w * .3, 250) * (.04 + .96 * p), w = gap * .86, h = Math.max(6, w * .56); for (var l = 0; l < 3; l++) { var a = X(l, p); x.fillStyle = '#A91A48'; x.fillRect(a - w / 2, y - h * 1.9, Math.max(2, 8 * s), h * 1.9); x.fillRect(a + w / 2 - Math.max(2, 8 * s), y - h * 1.9, Math.max(2, 8 * s), h * 1.9); x.fillStyle = '#FFFCF4'; rr(x, a - w / 2, y - h * 2.05, w, h, 10 * s); x.fill(); x.lineWidth = Math.max(1, 5 * s); x.strokeStyle = l === lane ? '#DE2A64' : '#0E3B32'; x.stroke(); var t = opts[l].w; txt(x, t, a, y - h * 1.53, Math.min(h * .78, w * .86 / t.length), '#0E3B32'); } }
    function train(x, W, Hh) { var a = X(pos, 1), y = Hh * .9, s = Math.min(1, W / 620), sh = flash > 0 && !K.calm ? Math.sin(T * 60) * 6 : Math.sin(T * 24) * .7, tl = (lane - pos) * .13; x.save(); x.translate(a + sh, y); x.rotate(tl); x.scale(s, s); x.fillStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.ellipse(0, 46, 76, 13, 0, 0, 7); x.fill();
      x.fillStyle = '#FFFCF4'; x.beginPath(); x.moveTo(-64, 44); x.quadraticCurveTo(-70, -42, -40, -74); x.quadraticCurveTo(0, -96, 40, -74); x.quadraticCurveTo(70, -42, 64, 44); x.closePath(); x.fill(); x.fillStyle = '#14694F'; x.fillRect(-65, 4, 130, 15); x.fillStyle = '#DE2A64'; x.fillRect(-64, 24, 128, 20); x.fillStyle = '#123'; x.beginPath(); x.moveTo(-41, -22); x.quadraticCurveTo(-38, -60, -24, -66); x.quadraticCurveTo(0, -76, 24, -66); x.quadraticCurveTo(38, -60, 41, -22); x.closePath(); x.fill(); x.fillStyle = 'rgba(255,255,255,.25)'; x.beginPath(); x.moveTo(-30, -26); x.lineTo(-20, -62); x.lineTo(-6, -66); x.lineTo(-16, -26); x.fill(); x.fillStyle = '#F4E24B'; [-46, 46].forEach(function (d) { x.beginPath(); x.ellipse(d, 33, 9, 6, 0, 0, 7); x.fill(); }); x.restore(); }
    function go(d) { if (!over) { lane = Math.max(0, Math.min(2, lane + d)); H.sfx('tap'); } }
    function key(e) { if ($('.card-g', el)) return; if (e.key === 'ArrowLeft' || e.key === 'a') { e.preventDefault(); go(-1); } if (e.key === 'ArrowRight' || e.key === 'd') { e.preventDefault(); go(1); } }
    addEventListener('keydown', key); v = stage($('.stage', el), step); v.c.addEventListener('pointerdown', function (e) { if (over) return; var x = e.clientX - v.c.getBoundingClientRect().left, best = 1, D = 1e9; [0, 1, 2].forEach(function (l) { var d = Math.abs(X(l, .8) - x); if (d < D) { D = d; best = l; } }); if (best !== lane) { lane = best; H.sfx('tap'); } });
    setup(); H.snd.fx('coi'); K.set({ stop: function () { over = true; v.stop(); removeEventListener('keydown', key); }, test: { st: function () { return { i: i, lane: lane, right: over ? -1 : opts.indexOf(q[i]), o: o, z: z }; }, go: go } });
  };

  /* ================= QUÁN MÌ ĐÊM ================= */
  function plain(p) { return String(p).toLowerCase().replace(/[üǖǘǚǜ]/g, 'v').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, ''); }
  more['quan-mi'] = function (src) {
    var N = 20, ws = K.pool(src, 12).filter(function (w) { return w.w.length < 5 && !/\//.test(w.py); }).slice(0, 40), q = deck(ws, N), come = 0, served = 0, gone = 0, guests = [], wait = .5, o = { score: 0, combo: 0, lives: 5, label: '' }, miss = [], over = false, T = 0, bowls = [], note = null;
    var el = K.shell('quan', HUD, '<div class="stage"></div><div class="cook"><label for="py" style="font-weight:700">Gõ pinyin</label><input id="py" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" inputmode="text"></div>'), ip = $('#py', el), v;
    var SK = ['#F6CDA4', '#EAB688', '#FAD9BB'], HA = ['#2A1A14', '#57301D', '#1C1C2B', '#8A3B2A'], CL = ['#F4E24B', '#8FD0B5', '#F3A6BC', '#8EB8E8', '#F5A25D'];
    function seats() { return v.w < 620 ? 3 : 5; } function sx(s) { return v.w * (s + .5) / seats(); }
    function lab() { o.label = 'Khách ' + Math.min(served + gone, N) + '/' + N; hud(el, o); }
    function add() { var used = guests.map(function (g) { return g.s; }), fr = []; for (var s = 0; s < seats(); s++) if (used.indexOf(s) < 0) fr.push(s); if (!fr.length || come >= N) return; var w = q[come++], c = function (a) { return a[Math.floor(Math.random() * a.length)]; }; while (guests.some(function (g) { return plain(g.w.py) === plain(w.py); }) && come < N) { q.push(w); w = q[come++]; if (q.length > 60) break; } H.snd.fx('chuong'); guests.push({ w: w, s: c(fr), t: 0, max: Math.max(11, 20 - served * .35 + w.w.length * 1.5), in: 0, sk: c(SK), ha: c(HA), cl: c(CL), h: Math.floor(Math.random() * 3), st: 0 }); }
    function fin() { if (over) return; over = true; ip.blur(); setTimeout(function () { if (document.body.contains(el)) K.result(el, 'quan-mi', o.score, (o.lives <= 0 ? 'Khách bỏ đi nhiều quá, quán đóng cửa sớm. ' : 'Hết khách, đóng quán. ') + 'Phục vụ được ' + served + ' khách.', miss, function () { more['quan-mi'](src); }); }, 900); }
    ip.oninput = function () { var t = plain(ip.value.replace(/u:/g, 'v')); if (!t || over) return; var g = guests.filter(function (g) { return !g.st && (plain(g.w.py) === t || plain(g.w.py).replace(/v/g, 'u') === t); }).sort(function (a, b) { return b.t / b.max - a.t / a.max; })[0]; if (!g) return; g.st = 1; g.t2 = 0; served++; o.combo++; o.score += Math.round((60 + 60 * (1 - g.t / g.max)) * Math.min(o.combo, 8) / 2 + 20); ip.value = ''; H.sfx('ok', o.combo - 1); H.say(g.w.w, g.w.au); bowls.push({ s: g.s, p: 0 }); note = [g.w, 2]; lab(); };
    function step(dt) {
      var x = v.x, W = v.w, Hh = v.h, cy = Hh * .68, R = Math.min(W / seats() * .25, Hh * .12, 62); T += dt;
      if (!over) { wait -= dt; if (wait <= 0 && guests.length < Math.min(seats(), 2 + Math.floor((served + gone) / 4))) { add(); wait = 1.5; } guests.forEach(function (g) { g.in = Math.min(1, g.in + dt * 3); if (!g.st && g.in >= 1) { g.t += dt; if (g.t >= g.max) { g.st = 2; g.t2 = 0; gone++; o.lives--; o.combo = 0; miss.push(g.w); note = [g.w, 2.6]; H.sfx('no'); lab(); if (o.lives <= 0) fin(); } } }); }
      guests.forEach(function (g) { if (g.st) g.t2 += dt; }); guests = guests.filter(function (g) { return !(g.st && g.t2 > (g.st === 1 ? 1.7 : .7)); }); if (!over && served + gone >= N && !guests.length) fin();
      /* nền quán */
      x.fillStyle = '#3B1420'; x.fillRect(0, 0, W, Hh); x.fillStyle = '#4C1A2A'; for (var a = 0; a < W; a += 74) x.fillRect(a, 0, 4, cy); x.fillStyle = '#5B2132'; x.fillRect(0, Hh * .09, W, 7);
      for (a = 0; a < Math.ceil(W / 150); a++) { var lx = a * 150 + 75 + Math.sin(T + a) * 3; x.fillStyle = 'rgba(255,150,70,.13)'; x.beginPath(); x.arc(lx, Hh * .09 + 44, 66, 0, 7); x.fill(); x.fillStyle = '#E2472F'; x.beginPath(); x.ellipse(lx, Hh * .09 + 40, 24, 29, 0, 0, 7); x.fill(); x.fillStyle = '#F4B942'; x.fillRect(lx - 12, Hh * .09 + 8, 24, 6); x.fillRect(lx - 12, Hh * .09 + 66, 24, 6); txt(x, '面', lx, Hh * .09 + 41, 24, '#F9DD8C'); }
      guests.forEach(function (g) { guest(x, g, cy, R); });
      x.fillStyle = '#7E2335'; x.fillRect(0, cy, W, Hh - cy); x.fillStyle = '#A5394D'; x.fillRect(0, cy, W, 13); x.fillStyle = '#641A2A'; for (a = 0; a < W; a += 110) x.fillRect(a, cy + 13, 3, Hh);
      bowls.forEach(function (b) { b.p = Math.min(1, b.p + dt * 2.6); b.l = (b.l || 0) + dt; var e = 1 - Math.pow(1 - b.p, 3); bowl(x, W / 2 + (sx(b.s) - W / 2) * e, Hh - 20 + (cy - 4 - Hh + 20) * e, R * .72); }); bowls = bowls.filter(function (b) { return b.l < 1.7; });
      if (note && note[1] > 0) { note[1] -= dt; x.globalAlpha = Math.min(1, note[1] * 2); x.fillStyle = '#FFFCF4'; var nw = Math.min(W - 24, 400); rr(x, W / 2 - nw / 2, Hh - 74, nw, 56, 13); x.fill(); txt(x, note[0].w, W / 2 - nw * .32, Hh - 45, 31, '#0E3B32'); txt(x, note[0].py + ', ' + (note[0].v.length > 20 ? note[0].v.slice(0, 19) + '…' : note[0].v), W / 2 + nw * .14, Hh - 45, W < 500 ? 13 : 16, '#0E3B32', UI); x.globalAlpha = 1; }
    }
    function bowl(x, a, b, r) { x.fillStyle = '#F5D77A'; x.beginPath(); x.ellipse(a, b - r * .5, r * .86, r * .27, 0, 0, 7); x.fill(); x.fillStyle = '#2F8A6B'; x.fillRect(a - r * .4, b - r * .62, r * .3, r * .12); x.fillStyle = '#FFFCF4'; x.beginPath(); x.moveTo(a - r, b - r * .55); x.quadraticCurveTo(a - r * .8, b + r * .35, a - r * .35, b + r * .38); x.lineTo(a + r * .35, b + r * .38); x.quadraticCurveTo(a + r * .8, b + r * .35, a + r, b - r * .55); x.quadraticCurveTo(a, b - r * .1, a - r, b - r * .55); x.fill(); x.fillStyle = '#DE2A64'; x.fillRect(a - r * .74, b - r * .05, r * 1.48, r * .1); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 3; [-.35, 0, .35].forEach(function (k) { x.beginPath(); for (var t = 0; t < 1; t += .1) x.lineTo(a + r * k + Math.sin(t * 7 + T * 4 + k * 9) * 4, b - r * .8 - t * r * .7); x.stroke(); }); }
    function guest(x, g, cy, R) {
      var X = sx(g.s), up = (1 - g.in) * R * 2.6 + (g.st === 2 ? g.t2 * R * 4 : 0), y = cy - R * 1.02 + up, r = g.t / g.max, mad = !g.st && r > .68, hop = g.st === 1 && !K.calm ? -Math.abs(Math.sin(g.t2 * 9)) * 9 : 0; y += hop;
      x.fillStyle = g.cl; x.beginPath(); x.moveTo(X - R * 1.15, cy + 20 + up); x.quadraticCurveTo(X - R * 1.05, y + R * .72, X, y + R * .72); x.quadraticCurveTo(X + R * 1.05, y + R * .72, X + R * 1.15, cy + 20 + up); x.fill();
      x.fillStyle = g.ha; x.beginPath(); x.arc(X, y - R * .06, R * .86, 0, 7); x.fill(); if (g.h === 1) { [-1, 1].forEach(function (d) { x.beginPath(); x.arc(X + d * R * .72, y - R * .72, R * .3, 0, 7); x.fill(); }); } if (g.h === 2) { x.fillRect(X - R * .86, y, R * 1.72, R * .8); }
      x.fillStyle = mad ? '#F2A58C' : g.sk; x.beginPath(); x.arc(X, y + R * .1, R * .74, 0, 7); x.fill(); x.fillStyle = g.ha; x.beginPath(); x.ellipse(X, y - R * .5, R * .68, R * .24, 0, 0, 7); x.fill();
      x.fillStyle = '#1B1210'; x.strokeStyle = '#1B1210'; x.lineWidth = Math.max(2, R * .06); [-1, 1].forEach(function (d) { if (g.st === 1) { x.beginPath(); x.arc(X + d * R * .29, y + R * .1, R * .11, Math.PI, 0); x.stroke(); } else { x.beginPath(); x.arc(X + d * R * .29, y + R * .08, R * .075, 0, 7); x.fill(); } if (mad) { x.beginPath(); x.moveTo(X + d * R * .44, y - R * .17); x.lineTo(X + d * R * .17, y - R * .06); x.stroke(); } });
      x.beginPath(); if (g.st === 1) x.arc(X, y + R * .32, R * .2, 0, Math.PI); else if (mad) x.arc(X, y + R * .58, R * .18, Math.PI, 0); else { x.moveTo(X - R * .13, y + R * .42); x.lineTo(X + R * .13, y + R * .42); } x.stroke(); x.fillStyle = 'rgba(222,42,100,.25)'; [-1, 1].forEach(function (d) { x.beginPath(); x.arc(X + d * R * .47, y + R * .3, R * .11, 0, 7); x.fill(); });
      if (g.in < 1 || g.st) return; var n = g.w.w.length, fs = Math.min(46, R * .92), bw = Math.min(v.w / seats() - 8, Math.max(92, n * fs + 30)), bh = fs * 1.5 + 16, by = y - R * 1.15 - bh; fs = Math.min(fs, (bw - 20) / n); x.fillStyle = '#FFFCF4'; rr(x, X - bw / 2, by, bw, bh, 14); x.fill(); x.beginPath(); x.moveTo(X - 11, by + bh - 1); x.lineTo(X, by + bh + 13); x.lineTo(X + 11, by + bh - 1); x.fill(); txt(x, g.w.w, X, by + bh / 2 - 6, fs, '#0E3B32');
      x.fillStyle = '#F5CCD4'; rr(x, X - bw / 2 + 11, by + bh - 15, bw - 22, 7, 4); x.fill(); x.fillStyle = mad ? '#DE2A64' : '#14694F'; rr(x, X - bw / 2 + 11, by + bh - 15, Math.max(7, (bw - 22) * (1 - r)), 7, 4); x.fill();
      if (r > .5) { var h = plain(g.w.py), k = r > .78 ? Math.ceil(h.length / 2) : 1; txt(x, h.slice(0, k) + '…', X, by - 13, 17, '#F4E24B', UI); }
    }
    v = stage($('.stage', el), step); v.c.addEventListener('pointerdown', function (e) { e.preventDefault(); ip.focus(); }); lab(); ip.focus();
    K.set({ stop: function () { over = true; v.stop(); }, test: { guests: function () { return guests.filter(function (g) { return !g.st && g.in >= 1; }).map(function (g) { return plain(g.w.py); }); }, o: o, n: function () { return [served, gone]; } } });
  };

  /* ================= XÂY THÁP CHỮ ================= */
  more.thap = function (src) {
    var N = 15, ws = K.pool(src, 8).slice(0, 40), q = deck(ws, N), i = 0, o = { score: 0, combo: 0, lives: 5, label: '' }, miss = [], over = false, T = 0, blocks = [], cur = null, scraps = [], cam = 0, phase = 'hoi', W0 = 0, msg = null, wind = 0;
    var el = K.shell('thap', HUD, '<div class="stage"></div><div class="ask-b" style="flex-direction:column;gap:10px;min-height:150px"></div>'), ask = $('.ask-b', el), v, COL = ['#DE2A64', '#14694F', '#27589E', '#E8823A', '#0E3B32'];
    function BH() { return Math.max(44, Math.min(66, v.h * .1)); }
    function question() {
      phase = 'hoi'; var w = q[i], op = trio(ws, w); o.label = 'Tầng ' + (i + 1) + '/' + N; hud(el, o); ask.innerHTML = '<b>' + esc(w.v) + '</b><div class="pk3">' + op.map(function (p, j) { return '<button class="mj k" data-j="' + j + '">' + esc(p.w) + '</button>'; }).join('') + '</div>'; var bad = false;
      $('.pk3', ask).onclick = function (e) { var b = e.target.closest('[data-j]'); if (!b || b.disabled || phase !== 'hoi') return; if (op[+b.dataset.j] === w) { H.sfx('tap'); H.say(w.w, w.au); var top = blocks[blocks.length - 1], wd = top.w * (bad ? .8 : 1); cur = { w: wd, x: 0, t: i % 2 ? Math.PI : 0, word: w, c: COL[i % COL.length], bad: bad }; phase = 'du'; ask.innerHTML = '<b>' + esc(w.w) + ' <span style="color:var(--lemon)">' + esc(w.py) + '</span></b><button class="btn" data-drop style="min-width:220px">Thả khối</button>'; $('[data-drop]', ask).onclick = drop; } else { b.disabled = true; bad = true; o.combo = 0; miss.push(w); H.sfx('no'); msg = ['Khối sẽ nhỏ hơn', 1.1]; hud(el, o); } };
    }
    function drop() {
      if (phase !== 'du') return; phase = 'roi'; cur.y = 0; cur.vy = 0;
    }
    function land() {
      var top = blocks[blocks.length - 1], d = cur.x - top.x, ad = Math.abs(d), lim = Math.max(7, W0 * .035);
      if (ad >= (top.w + cur.w) / 2 - 6) { scraps.push({ x: cur.x, w: cur.w, y: blocks.length, vy: 0, vx: Math.sign(d) * 60, c: cur.c, r: 0 }); o.lives--; o.combo = 0; H.sfx('no'); msg = ['Trượt mất rồi', 1.2]; hud(el, o); if (o.lives <= 0) return fin('Tháp dừng ở tầng ' + (blocks.length - 1) + '.'); cur = { w: cur.w, x: 0, t: 0, word: cur.word, c: cur.c }; phase = 'du'; return; }
      var nw, nx; if (ad <= lim && !cur.bad) { nx = top.x; nw = Math.min(W0, cur.w + W0 * .06); o.combo++; o.score += 100 * Math.min(o.combo, 8); msg = ['Chuẩn!', 1]; H.sfx('ok', o.combo); }
      else { var L = Math.max(top.x - top.w / 2, cur.x - cur.w / 2), R = Math.min(top.x + top.w / 2, cur.x + cur.w / 2); nw = R - L; nx = (L + R) / 2; if (cur.w - nw > 3) scraps.push({ x: d > 0 ? R + (cur.w - nw) / 2 : L - (cur.w - nw) / 2, w: cur.w - nw, y: blocks.length, vy: 0, vx: Math.sign(d) * 70, c: cur.c, r: 0 }); nw = Math.max(nw, W0 * .16); o.combo = 0; o.score += 50; H.sfx('tap'); }
      blocks.push({ x: nx, w: nw, c: cur.c, word: cur.word.w }); cur = null; i++; hud(el, o); if (i >= N) return fin('Xây xong 15 tầng!'); question();
    }
    function fin(why) { over = true; phase = 'het'; hud(el, o); ask.innerHTML = '<b>' + why + '</b>'; setTimeout(function () { if (document.body.contains(el)) K.result(el, 'thap', o.score, why, miss, function () { more.thap(src); }); }, 1100); }
    function step(dt) {
      var x = v.x, W = v.w, Hh = v.h, h = BH(), cx = W / 2; T += dt; if (!W0) { W0 = Math.min(W * .5, 300); blocks = [{ x: 0, w: W0 * 1.25, c: '#48665E', word: '' }]; }
      var want = Math.max(0, (blocks.length - Math.floor(Hh * .42 / h)) * h); cam += (want - cam) * Math.min(1, dt * 4); var base = Hh - 24 + cam;
      var g = x.createLinearGradient(0, 0, 0, Hh), k = Math.min(1, cam / (h * 10)); g.addColorStop(0, k > .5 ? '#5F8FC4' : '#8CC6D6'); g.addColorStop(1, '#DDF0EC'); x.fillStyle = g; x.fillRect(0, 0, W, Hh);
      x.fillStyle = 'rgba(255,255,255,.8)'; for (var c = 0; c < 7; c++) { var ax = (c * 211 + T * (7 + c * 2)) % (W + 240) - 120, ay = (c * 131 % 460) - 120 + cam * .55 - c * 90; if (ay > -60 && ay < Hh) { x.beginPath(); x.ellipse(ax, ay, 48, 17, 0, 0, 7); x.ellipse(ax + 27, ay - 11, 30, 18, 0, 0, 7); x.fill(); } }
      x.fillStyle = '#A8CFB6'; for (c = 0; c < W / 90 + 1; c++) { var bh = 50 + (c * 53 % 90); x.fillRect(c * 90, base - bh + 6, 70, bh); } x.fillStyle = '#2F8A6B'; x.fillRect(0, base, W, Hh);
      blocks.forEach(function (b, n) { blk(x, cx + b.x, base - (n + 1) * h, b.w, h, b.c, b.word); });
      var topY = base - blocks.length * h, cy = Math.max(34, topY - h * 3.4);
      if (cur) { var sw = Math.min(W / 2 - 30, W0 * .5 + 130); if (phase === 'du') { cur.t += dt * (1.35 + i * .055); cur.x = Math.sin(cur.t) * sw; cur.y = cy; } else if (phase === 'roi') { if (!cur.y) cur.y = cy; cur.vy += 2600 * dt; cur.y += cur.vy * dt; if (cur.y >= topY - h) { land(); } }
        if (cur) { if (phase === 'du') { x.strokeStyle = '#0E3B32'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx + cur.x, -10); x.lineTo(cx + cur.x, cur.y); x.stroke(); x.fillStyle = 'rgba(14,59,50,.12)'; x.fillRect(cx + cur.x - cur.w / 2, cur.y + h, cur.w, topY - cur.y - h); } blk(x, cx + cur.x, cur.y || cy, cur.w, h, cur.c, cur.word.w); } }
      scraps.forEach(function (s) { s.vy += 1500 * dt; s.dy = (s.dy || 0) + s.vy * dt; s.x += s.vx * dt; s.r += dt * 3 * Math.sign(s.vx); x.save(); x.translate(cx + s.x, base - (s.y + .5) * h + s.dy); x.rotate(s.r); blk(x, 0, -h / 2, s.w, h, s.c, ''); x.restore(); }); scraps = scraps.filter(function (s) { return (s.dy || 0) < Hh * 1.5; });
      if (msg && msg[1] > 0) { msg[1] -= dt; x.globalAlpha = Math.min(1, msg[1] * 2); txt(x, msg[0], cx, Math.max(60, topY - h * 1.5), 34, '#A91A48', 'Phudu,sans-serif'); x.globalAlpha = 1; }
    }
    function blk(x, a, y, w, h, c, t) { x.fillStyle = c; rr(x, a - w / 2, y, w, h - 3, 8); x.fill(); x.fillStyle = 'rgba(255,255,255,.2)'; x.fillRect(a - w / 2 + 6, y + 5, Math.max(0, w - 12), 4); if (t) txt(x, t, a, y + h / 2, Math.min(h * .64, (w - 8) / t.length), '#fff'); }
    function key(e) { if ($('.card-g', el) || over) return; if ((e.key === ' ' || e.key === 'Enter') && phase === 'du') { e.preventDefault(); drop(); } else if (phase === 'hoi' && /^[123]$/.test(e.key)) { var b = $('[data-j="' + (e.key - 1) + '"]', ask); if (b) b.click(); } }
    addEventListener('keydown', key); v = stage($('.stage', el), step); v.c.addEventListener('pointerdown', drop); W0 = Math.min(v.w * .5, 300); blocks = [{ x: 0, w: W0 * 1.25, c: '#48665E', word: '' }]; question();
    K.set({ stop: function () { over = true; v.stop(); removeEventListener('keydown', key); }, test: { st: function () { return { phase: phase, right: q[i] && q[i].w, dx: cur ? cur.x - blocks[blocks.length - 1].x : 0, i: i, o: o }; }, drop: drop } });
  };
  /* dùng chung cho các trò viết sau */
  K.u = { stage: stage, rr: rr, txt: txt, HUD: HUD, hud: hud, deck: deck, note: function (x, W, y, w, bad) { var nw = Math.min(W - 24, 380), v = w.v || w.vi; x.fillStyle = bad ? '#A91A48' : '#0E3B32'; rr(x, W / 2 - nw / 2, y, nw, 58, 14); x.fill(); txt(x, w.w, W / 2 - nw * .31, y + 31, Math.min(32, nw * .32 / w.w.length), '#F4E24B'); var t = w.py + ', ' + v; txt(x, t.length > 30 ? t.slice(0, 29) + '…' : t, W / 2 + nw * .16, y + 30, t.length > 22 || W < 420 ? 13 : 16, '#fff', UI); } };
})();
