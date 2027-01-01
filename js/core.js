/* Tiện ích chung: lưu tiến độ, âm thanh, tách từ */
(function () {
  'use strict';
  var H = window.H = {}, IDX = window.HSK_INDEX, WORDS = window.HSK_WORDS, DICT = window.HSK_DICT;
  var V = H.V = '?v=' + (window.THH_V || '');   /* đổi theo mỗi lần cập nhật để máy học sinh không giữ bản cũ */
  H.$ = function (s, r) { return (r || document).querySelector(s); };
  H.$$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  H.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  /* chữ Hán trong câu lẫn tiếng Việt được đặt phông Khải */
  H.mix = function (s) { return H.esc(s).replace(/[\u4e00-\u9fff][\u4e00-\u9fff\u3000-\u303f\uff00-\uffef\u2026]*/g, '<span class="z">$&</span>'); };
  H.isZh = function (s) { return /[\u4e00-\u9fff]/.test(s) && !/[A-Za-z\u00c0-\u1ef9]/.test(s); };
  H.shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  H.norm = function (s) { return String(s).replace(/[\s\u3000-\u303f\uff00-\uffef.,!?;:"'“”‘’…—·()\-\/]/g, '').replace(/[她它]/g, '他').replace(/面条儿/g, '面条').replace(/点儿/g, '点'); };
  H.ic = {
    play: '<svg class="ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',
    pause: '<svg class="ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4h4.5v16H6zM13.500 4H18v16h-4.500z"/></svg>',
    say: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM16 9a4.500 4.500 0 0 1 0 6M18.800 6.200a8.500 8.500 0 0 1 0 11.600"/></svg>',
    back: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 5l-7 7 7 7"/></svg>'
  };
  /* ---- bài học ---- */
  H.lesson = function (id) { return IDX.filter(function (l) { return l.id === id; })[0]; };
  H.level = function (lv) { return IDX.filter(function (l) { return l.lv === lv; }); };
  H.words = function (id) { return (WORDS[id] || []).map(function (w) { return { w: w[0], py: w[1], vi: w[2], au: w[3] || '' }; }); };
  H.dayKey = function (id, d) { return id + '/' + d; };
  /* chia ngày: HSK1 ba ngày, mỗi ngày một bài khóa; HSK2 và HSK3 hai ngày, mỗi ngày hai bài khóa */
  IDX.forEach(function (l) {
    var p = []; l.days.forEach(function (x, i) { if (x.k !== 'review') p.push(i + 1); });
    if (l.lv === 1) { l.plan = p.slice(0, 3).map(function (x) { return [x]; }); p.slice(3).forEach(function (x) { l.plan[2].push(x); }); } else { var h = Math.ceil(p.length / 2); l.plan = [p.slice(0, h), p.slice(h)]; }
  });
  H.dayNo = function (id, d) { var n = 0, L = H.level(+id[0]); for (var i = 0; i < L.length; i++) { if (L[i].id === id) return n + d; n += L[i].plan.length; } return n; };
  H.lessonDone = function (l) { var s = H.S(); return l.plan.filter(function (_, i) { return s.done[H.dayKey(l.id, i + 1)]; }).length; };
  var cache = {};
  H.load = function (id) { return cache[id] || (cache[id] = fetch('data/' + id + '.json' + V).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(function (e) { delete cache[id]; throw e; })); };
  var pcache = {};
  H.sheets = function (id) { return pcache[id] || (pcache[id] = fetch('data/ph-' + id + '.json' + V).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(function (e) { delete pcache[id]; throw e; })); };
  var bcache = {};
  H.bank = function (id) { return bcache[id] || (bcache[id] = fetch('data/bt-' + id + '.json' + V).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(function (e) { delete bcache[id]; throw e; })); };
  /* ---- tiến độ: lưu theo mã học sinh trên máy này ---- */
  var S = null, code = '';
  function today(d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  H.today = today;
  H.session = function () { try { return localStorage.getItem('thh-ma') || ''; } catch (e) { return code; } };
  H.login = function (c) { code = c; try { localStorage.setItem('thh-ma', c); } catch (e) {} S = null; };
  H.logout = function () { code = ''; try { localStorage.removeItem('thh-ma'); } catch (e) {} S = null; };
  H.S = function () {
    if (S) return S; var c = H.session(); try { S = JSON.parse(localStorage.getItem('thh:' + c)); } catch (e) {}
    S = S || {}; S.lv = S.lv || 1; ['done', 'log', 'best', 'heard', 'sets', 'step', 'at', 'ok', 'wk'].forEach(function (k) { S[k] = S[k] || {}; }); S.xp = S.xp || 0; S.tests = S.tests || []; if (S.v !== 2) { S.v = 2; S.done = {}; S.step = {}; S.at = {}; S.tests.forEach(function (t) { t.done = 0; }); } return S;
  };
  /* mở hai cửa sổ cùng lúc: gộp bản vừa lưu ở cửa sổ kia, không đè mất nhau */
  addEventListener('storage', function (e) { if (!S || !e.newValue || e.key !== 'thh:' + H.session()) return; try { S = H._merge(S, JSON.parse(e.newValue)); } catch (x) {} });
  /* bài tập đang làm dở: nhớ câu đang làm để lần sau làm tiếp */
  H.half = function (k, v) { var q = 'thh-do:' + H.session(), m = {}; try { m = JSON.parse(localStorage.getItem(q)) || {}; } catch (e) {} if (v === undefined) return m[k] && m[k].items && m[k].i < m[k].items.length ? m[k] : null; if (v) { v.t = Date.now(); m[k] = v; } else delete m[k]; Object.keys(m).sort(function (a, b) { return m[b].t - m[a].t; }).slice(6).forEach(function (x) { delete m[x]; }); try { localStorage.setItem(q, JSON.stringify(m)); } catch (e) {} };
  H.exportFile = function () {
    var n = 'tu-hoc-hsk-tien-trinh-' + today() + '.json', b = new Blob([H._pack(H.S())], { type: 'application/json' }), dl = function () { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = n; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 9000); };
    var f = null; try { f = new File([b], n, { type: 'application/json' }); } catch (e) {} if (f && navigator.maxTouchPoints > 1 && navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(function (e) { if (e.name !== 'AbortError') dl(); }); else dl();
  };
  H.importText = function (t) { var o = H._unpack(t), ob = function (x) { return x && typeof x === 'object' && !Array.isArray(x); }; if (!o || o.v !== 2 || !ob(o.done) || !ob(o.log) || !ob(o.wk) || !Array.isArray(o.tests)) return false; o.xp = +o.xp || 0; o.cnt = {}; H.setS(H._merge(H.S(), o)); if (H.changed) H.changed(); return true; };
  H.setS = function (v) { H.S(); S = v; H.keep(); };
  H.keep = function () { try { localStorage.setItem('thh:' + H.session(), JSON.stringify(S)); } catch (e) {} };
  H.save = function () { H.S().t = Date.now(); H.keep(); if (H.changed) H.changed(); };
  H.xp = function (n) { var s = H.S(); s.xp += n; s.log[today()] = (s.log[today()] || 0) + n; H.save(); var e = H.$('#xp'); if (e) e.textContent = s.xp; };
  H.streak = function () { var s = H.S(), d = new Date(), n = 0; if (!s.log[today(d)]) d.setDate(d.getDate() - 1); while (s.log[today(d)]) { n++; d.setDate(d.getDate() - 1); } return n; };
  /* ngày nên học tiếp: ngày chưa xong gần nhất sau ngày vừa học, hết thì quay lại các ngày còn bỏ trống */
  H.current = function (lv) { lv = lv || H.S().lv; var L = H.level(lv), s = H.S(), all = [], f = 0; L.forEach(function (l) { l.plan.forEach(function (_, i) { all.push({ id: l.id, d: i + 1 }); if (s.at[lv] === H.dayKey(l.id, i + 1)) f = all.length; }); }); for (var i = 0; i < all.length; i++) { var q = all[(f + i) % all.length]; if (!s.done[H.dayKey(q.id, q.d)]) return q; } return { id: L[L.length - 1].id, d: L[L.length - 1].days.length, all: true }; };
  /* ---- âm thanh ---- */
  var au = null, voice = null;
  function findVoice() { if (!window.speechSynthesis) return; var v = speechSynthesis.getVoices().filter(function (x) { return /^zh|cmn/i.test(x.lang) && !/HK|TW|yue/i.test(x.lang); }); voice = v[0] || null; }
  findVoice(); if (window.speechSynthesis) speechSynthesis.onvoiceschanged = findVoice;
  H.canSay = function () { return !!voice; };
  H.hush = function () { if (au) { au.pause(); au = null; } if (window.speechSynthesis) speechSynthesis.cancel(); };
  function tts(t) { if (!window.speechSynthesis) return; var u = new SpeechSynthesisUtterance(t); u.lang = 'zh-CN'; if (voice) u.voice = voice; u.rate = .88; speechSynthesis.speak(u); }
  H.say = function (t, file) { H.hush(); if (!file) return tts(t); au = new Audio(file); au.play().catch(function (e) { if (e && e.name !== 'AbortError') tts(t); }); };
  var ctx = null, muted = false; try { muted = localStorage.getItem('thh-tat-tieng') === '1'; } catch (e) {}
  H.muted = function (v) { if (v !== undefined) { muted = v; try { localStorage.setItem('thh-tat-tieng', v ? '1' : '0'); } catch (e) {} } return muted; };
  function tone(f, t, d, type, g) { var o = ctx.createOscillator(), a = ctx.createGain(), n = ctx.currentTime + t; o.type = type || 'triangle'; o.frequency.value = f; a.gain.setValueAtTime(g || .12, n); a.gain.exponentialRampToValueAtTime(.0008, n + d); o.connect(a).connect(ctx.destination); o.start(n); o.stop(n + d); }
  function clack() { var n = ctx.sampleRate * .05, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 9); var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'bandpass'; f.frequency.value = 2300; f.Q.value = 1.2; g.gain.value = .6; s.buffer = b; s.connect(f).connect(g).connect(ctx.destination); s.start(); }
  H.sfx = function (k, n) {
    if (muted) return; try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch (e) { return; }
    var P = [523, 587, 659, 784, 880, 1047, 1175, 1319];
    if (k === 'tap') clack(); else if (k === 'ok') { clack(); tone(P[Math.min(n || 0, 7)], 0, .25); tone(P[Math.min(n || 0, 7)] * 1.5, .07, .3); } else if (k === 'no') { tone(170, 0, .2, 'sawtooth', .06); tone(130, .09, .25, 'sawtooth', .06); } else if (k === 'win') [0, 2, 4, 5, 7].forEach(function (i, j) { tone(P[i], j * .1, .4); });
  };
  /* ---- tách từ ---- */
  H.seg = function (s) {
    var o = [], i = 0, zh = /[\u4e00-\u9fff]/;
    while (i < s.length) { if (!zh.test(s[i])) { var j = i; while (j < s.length && !zh.test(s[j])) j++; o.push([s.slice(i, j), null]); i = j; continue; } var n = Math.min(6, s.length - i); for (; n > 1; n--) if (DICT[s.substr(i, n)]) break; var w = s.substr(i, n); o.push([w, DICT[w] || null]); i += n; }
    return o;
  };
  /* ---- ô chú thích khi rê chuột hoặc chạm vào từ ---- */
  var tip = null, tipEl = null;
  function hideTip() { if (tip) tip.remove(); if (tipEl) tipEl.classList.remove('on'); tip = tipEl = null; }
  function showTip(el) {
    if (tipEl === el) return; hideTip(); tipEl = el; el.classList.add('on'); tip = document.createElement('div'); tip.id = 'tip';
    tip.innerHTML = '<b>' + H.esc(el.textContent) + '</b><i>' + H.esc(el.dataset.p) + '</i><br>' + H.esc(el.dataset.v); document.body.appendChild(tip);
    var r = el.getBoundingClientRect(), t = tip.getBoundingClientRect(), x = Math.max(8, Math.min(innerWidth - t.width - 8, r.left + r.width / 2 - t.width / 2)), y = r.top - t.height - 8; if (y < 4) y = r.bottom + 8;
    tip.style.left = x + scrollX + 'px'; tip.style.top = y + scrollY + 'px';
  }
  document.addEventListener('pointerover', function (e) { var w = e.target.closest && e.target.closest('.w[data-p]'); if (w) showTip(w); else if (e.pointerType === 'mouse') hideTip(); });
  document.addEventListener('click', function (e) { var w = e.target.closest('.w[data-p]'); if (w) { showTip(w); H.say(w.textContent); } else hideTip(); });
  document.addEventListener('focusin', function (e) { if (e.target.matches && e.target.matches('.w[data-p]')) showTip(e.target); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.matches && e.target.matches('.w[data-p]')) H.say(e.target.textContent); });
  H.hideTip = hideTip;
  H.wordsHtml = function (zh, news, own) {
    var seg = own ? ownSeg(zh, own) : H.seg(zh);
    return seg.map(function (s) { return s[1] ? '<span class="w' + (news && news.indexOf(s[0]) >= 0 ? ' new' : '') + '" tabindex="0" data-p="' + H.esc(s[1][0]) + '" data-v="' + H.esc(s[1][1]) + '">' + H.esc(s[0]) + '</span>' : H.esc(s[0]); }).join('');
  };
  function ownSeg(zh, own) { var o = [], i = 0; own.forEach(function (w) { var j = zh.indexOf(w[0], i); if (j < 0) return; if (j > i) o.push([zh.slice(i, j), null]); o.push([w[0], [w[1], w[2]]]); i = j + w[0].length; }); if (i < zh.length) o.push([zh.slice(i), null]); return o; }
  H.toast = function (t) { var o = H.$('#toast'); if (o) o.remove(); o = document.createElement('div'); o.id = 'toast'; o.setAttribute('role', 'status'); o.textContent = t; document.body.appendChild(o); setTimeout(function () { o.remove(); }, 2800); };
})();
