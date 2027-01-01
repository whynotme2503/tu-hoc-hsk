/* Âm thanh trò chơi: nhạc nền và hiệu ứng, tất cả tự tổng hợp bằng Web Audio nên không phải tải file nào.
   Giai điệu viết riêng cho web này, theo thang năm cung. */
(function () {
  'use strict';
  var H = window.H, A = null, musicOn = true, cur = null, timer = 0, duckT = 0, nz = null;
  try { var m0 = localStorage.getItem('thh-nhac'); musicOn = m0 ? m0 === '1' : !H.muted(); } catch (e) {}

  /* ---- bộ trộn: nhạc -> vang nhẹ -> hạ tiếng khi có giọng đọc; hiệu ứng đi riêng ---- */
  function rig(c) {
    var o = c.createDynamicsCompressor(), mu = c.createGain(), du = c.createGain(), fx = c.createGain(), dl = c.createDelay(1), fb = c.createGain(), wet = c.createGain(), lp = c.createBiquadFilter();
    o.threshold.value = -9; o.knee.value = 8; o.ratio.value = 10; o.attack.value = .002; o.release.value = .14; o.connect(c.destination); mu.connect(du); du.connect(o); fx.gain.value = .9; fx.connect(o);
    dl.delayTime.value = .27; fb.gain.value = .26; wet.gain.value = .2; lp.type = 'lowpass'; lp.frequency.value = 2400; mu.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(wet); wet.connect(du); mu.gain.value = 0;
    return { c: c, mu: mu, du: du, fx: fx };
  }
  function on() { if (!A) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; try { A = rig(new C()); } catch (e) { return null; } } if (A.c.state !== 'running' && !document.hidden) { var p = A.c.resume(); if (p && p.catch) p.catch(function () {}); } return A; }

  /* ---- nhạc cụ ---- */
  function osc(c, to, type, f, t, d, g, atk, f2) { var o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g, t + (atk || .004)); a.gain.exponentialRampToValueAtTime(Math.max(.0001, g * .015), t + d); a.gain.linearRampToValueAtTime(0, t + d + .02); o.connect(a); a.connect(to); o.start(t); o.stop(t + d + .03); return o; }
  function noise(c, to, t, d, g, type, f, q, f2, atk) { if (!nz || nz.sampleRate !== c.sampleRate) { nz = c.createBuffer(1, c.sampleRate, c.sampleRate); var b = nz.getChannelData(0); for (var i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1; } var s = c.createBufferSource(), l = c.createBiquadFilter(), a = c.createGain(); s.buffer = nz; s.loop = true; l.type = type; l.frequency.setValueAtTime(f, t); if (f2) l.frequency.exponentialRampToValueAtTime(f2, t + d); l.Q.value = q || 1; a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g, t + (atk || .003)); a.gain.exponentialRampToValueAtTime(Math.max(.0001, g * .015), t + d); a.gain.linearRampToValueAtTime(0, t + d + .02); s.connect(l); l.connect(a); a.connect(to); s.start(t, Math.random() * .5); s.stop(t + d + .03); }
  var INS = {
    dan: function (c, to, f, t, d, g) { osc(c, to, 'triangle', f * 1.006, t, Math.max(.5, d * 1.3), g, .003, f); osc(c, to, 'sawtooth', f, t, .16, g * .16); osc(c, to, 'sine', f * 2, t, .32, g * .24); },
    sao: function (c, to, f, t, d, g) { var o = c.createOscillator(), a = c.createGain(), v = c.createOscillator(), vg = c.createGain(), e = Math.max(.16, d * .96); o.type = 'sine'; o.frequency.value = f; v.frequency.value = 5.2; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * .007, t + Math.min(.4, e)); v.connect(vg); vg.connect(o.frequency); a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(g * .95, t + .05); a.gain.setValueAtTime(g * .85, t + e * .7); a.gain.linearRampToValueAtTime(.0001, t + e + .08); o.connect(a); a.connect(to); o.start(t); v.start(t); o.stop(t + e + .1); v.stop(t + e + .1); osc(c, to, 'triangle', f * 2, t, e, g * .1, .05); },
    chuong: function (c, to, f, t, d, g) { osc(c, to, 'sine', f, t, 1.5, g); osc(c, to, 'sine', f * 2.76, t, .5, g * .28); osc(c, to, 'sine', f * 5.4, t, .16, g * .12); },
    go: function (c, to, f, t, d, g) { osc(c, to, 'sine', f, t, .34, g * 1.15, .002); osc(c, to, 'sine', f * 4, t, .07, g * .42, .002); }
  };
  var DR = {
    k: function (c, to, t) { osc(c, to, 'sine', 128, t, .2, .3, .002, 46); },
    t: function (c, to, t) { osc(c, to, 'sine', 175, t, .34, .42, .002, 62); noise(c, to, t, .06, .1, 'lowpass', 900); },
    h: function (c, to, t) { noise(c, to, t, .045, .045, 'highpass', 6500); },
    w: function (c, to, t) { osc(c, to, 'triangle', 980, t, .05, .1, .001, 820); },
    s: function (c, to, t) { noise(c, to, t, .11, .09, 'bandpass', 1900, .8); }
  };
  /* mỗi chữ là một nốt móc đơn: số là bậc trong thang, gạch là ngân, chấm là nghỉ. Hát theo lối A A B A */
  var P5 = [0, 2, 4, 7, 9], M5 = [0, 3, 5, 7, 10], BA = { P: [[0, -3, -5, 0], [-7, 0, -5, 0]], M: [[0, -4, -2, 0], [-5, -4, -2, 0]] };
  var TR = {
    'mat-chuoc': ['dan', 96, 62, 'P', '5-4-2-4-5-7-5---4-2-1-2-0-------', '7-7-5-4-5-4-2---2-4-5-7-5-------', 'k..hw..h', 0.79],
    'den-troi': ['chuong', 72, 67, 'P', '2---4---5-4-2---1---2---0-------', '5---7---9-7-5---4---5---2-------', '', 0.53],
    tau: ['go', 138, 57, 'P', '024542457.5.4.2.124542120.2.0...', '775754245.5.4.2.442421010...0...', 'khshkhsh', 0.61],
    'quan-mi': ['dan', 112, 62, 'M', '0.02.4.20-..2.4.5.54.2.42-....2.', '7.75.4.54-..5.7.5.42.0.20-......', 'k.hhw.h.', 0.84],
    thap: ['go', 104, 60, 'P', '0.2.4.5.4.2.4...1.2.4.2.0.......', '5.7.5.4.2.4.5...4.2.1.2.0.......', 'k..hs..h', 0.87],
    ran: ['go', 126, 57, 'M', '0.0.2.0.4.2.0...0.0.2.4.5.4.2...', '7.5.4.5.4.2.4...2.4.2.1.0.......', 'khwhkkwh', 0.67],
    'cau-ca': ['sao', 84, 65, 'P', '4---2-4-5-----4-2---1-2-0-------', '7---5-7-9-----7-5---4-2-4-------', '....h...', 0.27],
    'tha-dieu': ['sao', 88, 67, 'P', '2-4-5---7-5-4-5-2-4-2---1-2-0---', '7-9-a---9-7-5-7-4-5-7---5-------', 'h...h...', 0.26],
    thuyen: ['dan', 132, 62, 'M', '0-2-4-2-5-4-2---4-4-5-7-5-------', '7-7-9-7-5-7-5---4-5-4-2-0-------', 't.wtt.w.', 0.46],
    'banh-bao': ['go', 120, 65, 'P', '4.4.2.4.5.4.2...1.1.2.4.2.......', '7.5.7.5.4.5.4...2.4.2.1.0.......', 'k.hhs.hh', 0.84],
    suong: ['chuong', 66, 64, 'M', '0---4---2-------5---4---2-------', '7---5---4---2---1---2---0-------', '', 0.92],
    'o-chu': ['dan', 90, 67, 'P', '0-2-4---2-4-5---7-5-4-2-4-------', '5-5-7---4-4-5---2-4-2-1-0-------', '..h...h.', 0.82],
    ech: ['go', 108, 62, 'P', '0..2..4.2..0....2..4..5.4..2....', '7..5..4.5..4....2..1..2.0.......', 'k..w..h.', 0.89]
  };
  function hz(n) { return 440 * Math.pow(2, (n - 69) / 12); }
  /* phát một bước (nốt móc đơn) của bài */
  function stepAt(r, T, n, t) {
    var c = r.c, to = r.mu, e = 30 / T[1], sec = Math.floor(n / 32) % 4, B = sec === 2, i = n % 32, L = T[B ? 5 : 4], sc = T[3] === 'P' ? P5 : M5, ch = L[i], bar = Math.floor(i / 8), q = i % 8, ba = BA[T[3]][B ? 1 : 0][bar];
    if (ch !== '-' && ch !== '.') { var d = parseInt(ch, 16), len = 1; while (L[i + len] === '-') len++; INS[T[0]](c, to, hz(T[2] + sc[d % 5] + 12 * Math.floor(d / 5)), t, len * e, .17); if (sec === 1 && i % 8 === 0) INS.chuong(c, to, hz(T[2] + 12 + sc[d % 5]), t, .5, .035); }
    if (q === 0 || q === 4) osc(c, to, 'triangle', hz(T[2] - 24 + ba + (q ? 7 : 0)), t, e * 3.2, .17, .008);
    if (q === 2 || q === 6 || (q === 5 && T[1] > 100)) { osc(c, to, 'triangle', hz(T[2] - 12 + ba + (q === 2 ? 7 : 12)), t, .3, .045); }
    var dr = T[6][q]; if (DR[dr]) DR[dr](c, to, t);
  }
  function play(game) {
    halt(0); cur = game; if (!musicOn || !TR[game]) return; var r = on(); if (!r) return; var T = TR[game], n = 0, e = 30 / T[1], nx = 0, my = timer = setInterval(tick, 70), g = r.mu.gain;
    function tick() { if (timer !== my) return clearInterval(my); if (r.c.state !== 'running') { nx = 0; return; } if (!nx || nx < r.c.currentTime - .25) { nx = r.c.currentTime + .08; g.cancelScheduledValues(0); g.setValueAtTime(Math.max(.0001, g.value), r.c.currentTime); g.linearRampToValueAtTime(T[7], r.c.currentTime + .7); } while (nx < r.c.currentTime + .3) { stepAt(r, T, n++, nx); nx += e; } } tick();
  }
  function halt(f) { if (timer) { clearInterval(timer); timer = 0; } if (A) { var g = A.mu.gain, t = A.c.currentTime; g.cancelScheduledValues(0); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + (f || .08)); } }
  function duck(ms) { if (!A) return; var g = A.du.gain, t = A.c.currentTime; clearTimeout(duckT); g.cancelScheduledValues(0); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(.16, t + .08); duckT = setTimeout(function () { var q = A.c.currentTime; g.cancelScheduledValues(0); g.setValueAtTime(g.value, q); g.linearRampToValueAtTime(1, q + .5); }, ms); }
  var say = H.say; H.say = function (t, f) { if (timer) duck(1000 + String(t || '').length * 330); return say(t, f); };

  /* ---- hiệu ứng ---- */
  var FX = {
    cach: function (c, o, t) { noise(c, o, t, .05, .5, 'bandpass', 2300, 1.2); osc(c, o, 'triangle', 1150, t, .04, .12, .001, 760); },
    bum: function (c, o, t) { noise(c, o, t, .1, .25, 'lowpass', 700); osc(c, o, 'sine', 150, t, .24, .5, .002, 48); },
    nuoc: function (c, o, t) { noise(c, o, t, .42, .36, 'bandpass', 1700, .7, 420, .012); [0, .1, .17].forEach(function (d, i) { osc(c, o, 'sine', 420 + i * 130, t + .08 + d, .09, .13, .005, 820 + i * 180); }); },
    tom: function (c, o, t) { osc(c, o, 'sine', 620, t, .13, .26, .003, 210); noise(c, o, t + .04, .16, .12, 'bandpass', 1300, .8, 500); },
    trong: function (c, o, t) { [0, .13].forEach(function (d) { osc(c, o, 'sine', 185, t + d, .3, .55, .002, 60); noise(c, o, t + d, .05, .16, 'lowpass', 1200); }); },
    gio: function (c, o, t) { noise(c, o, t, .55, .2, 'bandpass', 420, 1.1, 1700, .2); },
    vut: function (c, o, t) { noise(c, o, t, .28, .26, 'bandpass', 500, 1, 2600, .08); },
    nap: function (c, o, t) { [0, .09, .17].forEach(function (d) { osc(c, o, 'triangle', 640 + d * 900, t + d, .07, .16, .001, 420); noise(c, o, t + d, .04, .15, 'bandpass', 1500, 1); }); noise(c, o, t + .06, .6, .08, 'highpass', 3600, .5, 0, .12); },
    bup: function (c, o, t) { osc(c, o, 'sine', 360, t, .1, .34, .003, 980); },
    nhai: function (c, o, t) { [0, .09].forEach(function (d) { noise(c, o, t + d, .055, .42, 'bandpass', 950, 1.6, 420); }); },
    chuong: function (c, o, t) { INS.chuong(c, o, 1568, t, .6, .16); INS.chuong(c, o, 2093, t + .1, .6, .1); },
    linh: function (c, o, t) { [1047, 1319, 1568, 2093].forEach(function (f, i) { osc(c, o, 'sine', f, t + i * .055, .5, .1); }); },
    nhay: function (c, o, t) { osc(c, o, 'sine', 270, t, .17, .3, .004, 760); },
    op: function (c, o, t) { [0, .15].forEach(function (d) { for (var i = 0; i < 4; i++) osc(c, o, 'sawtooth', 165 + i * 12, t + d + i * .024, .024, .1, .002); }); },
    kit: function (c, o, t) { osc(c, o, 'sine', 1250 + Math.random() * 350, t, .09, .05, .02, 1900); noise(c, o, t, .13, .07, 'bandpass', 2600, 1.5, 1700, .03); },
    coi: function (c, o, t) { [0, .42].forEach(function (d, i) { [311, 392, 466].forEach(function (f) { osc(c, o, 'triangle', f, t + d, i ? .8 : .3, .13, .03); }); }); },
    roi: function (c, o, t) { osc(c, o, 'triangle', 720, t, .5, .2, .01, 170); },
    do: function (c, o, t) { for (var i = 0; i < 4; i++) noise(c, o, t + i * .07, .1, .3 - i * .05, 'lowpass', 900 - i * 120); osc(c, o, 'sine', 120, t, .3, .4, .002, 44); },
    reo: function (c, o, t) { noise(c, o, t, .9, .13, 'bandpass', 1300, .7, 1900, .25); [784, 988, 1175].forEach(function (f, i) { osc(c, o, 'triangle', f, t + i * .07, .4, .11); }); },
    dem: function (c, o, t) { osc(c, o, 'triangle', 660, t, .14, .22); }, di: function (c, o, t) { osc(c, o, 'triangle', 1320, t, .4, .24); FX.trong(c, o, t); }
  };
  var V = {cach: 8, bum: 0.89, nuoc: 2.15, tom: 2.57, trong: 0.39, gio: 3.69, vut: 4.75, nap: 2.06, bup: 2.5, nhai: 8, chuong: 1.03, linh: 1.47, nhay: 1.78, op: 6.86, kit: 2.76, coi: 0.97, roi: 1.77, do: 0.98, reo: 1.25, dem: 3.46, di: 0.39};   /* bù âm lượng để các hiệu ứng to đều nhau */
  /* mỗi trò nghe một kiểu: [chọn, đúng, sai] */
  var KIT = { 'mat-chuoc': ['cach', 'cach', ''], 'den-troi': ['cach', 'linh', 'roi'], tau: ['vut', 'vut', 'do'], 'quan-mi': ['cach', 'chuong', ''], thap: ['bum', 'bum', 'do'], ran: ['cach', 'nhai', 'bum'], 'cau-ca': ['tom', 'nuoc', 'nuoc'], 'tha-dieu': ['cach', 'gio', 'roi'], thuyen: ['trong', 'trong', 'nuoc'], 'banh-bao': ['nap', 'bup', ''], suong: ['cach', 'linh', ''], 'o-chu': ['cach', 'bup', ''], ech: ['nhay', 'op', 'nuoc'] };
  function fx(k, d) { if (H.muted()) return; var r = on(); if (r && FX[k] && r.c.state !== 'closed') FX[k](r.c, vol(r, k), r.c.currentTime + (d || 0) + .005); }
  function vol(r, k) { var g = r.c.createGain(); g.gain.value = V[k] || 1; g.connect(r.fx); return g; }
  var PT = [523, 587, 659, 784, 880, 1047, 1175, 1319];
  H.sfx = function (k, n) {
    if (H.muted()) return; var r = on(); if (!r) return; var c = r.c, o = r.fx, t = c.currentTime + .005, G = cur && KIT[cur];
    if (k === 'tap') fx(G ? G[0] : 'cach');
    else if (k === 'ok') { var f = PT[Math.min(n || 0, 7)]; fx(G ? G[1] : 'cach'); osc(c, o, 'triangle', f, t, .25, .15); osc(c, o, 'triangle', f * 1.5, t + .07, .3, .13); if (cur && (n === 4 || n === 9 || n === 14)) fx('reo', .12); }
    else if (k === 'no') { if (G && G[2]) fx(G[2]); osc(c, o, 'sawtooth', 170, t, .2, .07); osc(c, o, 'sawtooth', 130, t + .09, .25, .07); }
    else if (k === 'win') { [0, 2, 4, 5, 7].forEach(function (i, j) { osc(c, o, 'triangle', PT[i], t + j * .1, .45, .15); INS.chuong(c, o, PT[i] * 2, t + j * .1, .4, .05); }); [523, 659, 784].forEach(function (f) { osc(c, o, 'triangle', f, t + .58, 1, .09, .01); }); if (cur) { fx('trong', .55); fx('reo', .6); } }
  };
  H.snd = { game: play, stop: function (f) { halt(f); cur = null; }, rest: function () { halt(.5); }, fx: fx, music: function (v) { if (v !== undefined) { musicOn = v; try { localStorage.setItem('thh-nhac', v ? '1' : '0'); } catch (e) {} if (v) play(cur); else halt(.2); } return musicOn; },
    test: { tracks: TR, kit: KIT, fx: FX, rig: rig, step: stepAt, vol: vol, V: V, st: function () { return { cur: cur, playing: !!timer, state: A && A.c.state, music: A && A.mu.gain.value, duck: A && A.du.gain.value }; } } };
  /* rời tab hoặc khóa màn hình thì im hẳn */
  document.addEventListener('visibilitychange', function () { if (!A) return; if (document.hidden) { if (A.c.suspend) A.c.suspend(); } else on(); });
  /* trình duyệt chỉ cho phát tiếng sau lần chạm đầu tiên */
  ['pointerup', 'keydown', 'touchend'].forEach(function (ev) { addEventListener(ev, function () { if (timer || cur) on(); }, true); });
})();
