/* Trình phát, bài khóa, ngữ pháp, máy chạy bài tập */
(function () {
  'use strict';
  var H = window.H, $ = H.$, $$ = H.$$, esc = H.esc, mix = H.mix;
  function mmss(s) { s = Math.floor(s || 0); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }

  /* ---- trình phát ---- */
  H.player = function (box, src, onTime, lines) {
    if (!src) {   /* chưa có file ghi âm: đọc lần lượt từng câu bằng giọng máy */
      box.innerHTML = '<div class="play"><button class="pp" aria-label="Nghe cả bài">' + H.ic.play + '</button><span>Đoạn này chưa có ghi âm, máy sẽ đọc thay.</span></div>';
      $('.pp', box).onclick = function () { H.say(lines.map(function (l) { return l.zh; }).join(' ')); }; return { stop: H.hush, seek: null };
    }
    var a = new Audio(src), sp = [1, .8, .65, 1.2], si = 0; a.preload = 'metadata';
    box.innerHTML = '<div class="play"><button class="pp" aria-label="Phát hoặc dừng">' + H.ic.play + '</button><input type="range" min="0" max="1000" value="0" aria-label="Tua"><span class="tm num">0:00</span><button class="sp" aria-label="Tốc độ">1x</button></div>';
    var pp = $('.pp', box), rg = $('input', box), tm = $('.tm', box), stopAt = 0;
    function paint() { pp.innerHTML = a.paused ? H.ic.play : H.ic.pause; }
    pp.onclick = function () { stopAt = 0; if (a.paused) { H.hush(); a.play().catch(function () { H.toast('Chưa tải được ghi âm. Kiểm tra mạng rồi bấm lại.'); }); } else a.pause(); };
    a.onplay = a.onpause = paint; a.onended = paint;
    a.onloadedmetadata = function () { tm.textContent = '0:00 / ' + mmss(a.duration); };
    a.ontimeupdate = function () { if (stopAt && a.currentTime >= stopAt) { a.pause(); stopAt = 0; } if (a.duration) { rg.value = a.currentTime / a.duration * 1000; tm.textContent = mmss(a.currentTime) + ' / ' + mmss(a.duration); } if (onTime) onTime(a.currentTime); };
    rg.oninput = function () { if (a.duration) a.currentTime = rg.value / 1000 * a.duration; };
    $('.sp', box).onclick = function () { si = (si + 1) % sp.length; a.playbackRate = sp[si]; this.textContent = String(sp[si]).replace('.', ',') + 'x'; };
    return { stop: function () { a.pause(); }, seek: function (f, t) { H.hush(); a.currentTime = f; stopAt = t; a.play().catch(function () {}); } };
  };

  /* ---- bài khóa: nghe hai lượt (round 1 ẩn chữ) hoặc đọc ngay ---- */
  H.reader = function (box, t, o) {
    o = o || {}; var round = o.read ? 2 : 1, py = false, vi = false, pl;
    box.innerHTML = '<div class="rd-h"><div>' + (o.title ? '<h2>' + esc(o.title) + '</h2>' : '') + (t.scene && t.scene.vi ? '<p class="sub">' + esc(t.scene.vi) + '</p>' : '') + '</div>' + (o.read ? '' : '<div class="rounds"><button data-r="1">Lượt 1: chỉ nghe</button><button data-r="2">Lượt 2: xem chữ</button></div>') + '</div><div class="pl"></div><div class="bd"></div>';
    pl = H.player($('.pl', box), t.audio, function (s) { t.lines.forEach(function (l, i) { if (l.t) { var e = $('[data-ln="' + i + '"]', box); if (e) e.classList.toggle('now', s >= l.t[0] && s < l.t[1] + .25 && s > 0); } }); }, t.lines);
    function paint() {
      $$('.rounds button', box).forEach(function (b) { b.classList.toggle('on', +b.dataset.r === round); });
      var bd = $('.bd', box);
      if (round === 1) { bd.innerHTML = '<div class="blind"' + (t.img ? '' : ' style="grid-template-columns:1fr"') + '>' + (t.img ? '<img src="' + t.img + '" alt="Tranh minh họa bài khóa">' : '') + '<div><h3 style="font-size:27px">Nghe trước, chưa nhìn chữ</h3><p>Nghe hết một lần và thử đoán xem họ đang nói chuyện gì. Nghe lại bao nhiêu lần cũng được.</p><button class="btn" data-r="2">Mở chữ, nghe lượt 2</button></div></div>'; return; }
      bd.innerHTML = '<div class="togs"><label><input type="checkbox" data-t="py"' + (py ? ' checked' : '') + '>Pinyin cả câu</label><label><input type="checkbox" data-t="vi"' + (vi ? ' checked' : '') + '>Bản dịch</label><span class="sub">Rê chuột hoặc chạm vào từ để xem nghĩa.</span></div>' +
        t.lines.map(function (l, i) { var nm = l.who; return '<div class="ln' + (nm ? '' : ' pz') + '" data-ln="' + i + '">' + (nm ? '<div class="nm k">' + esc(nm) + '</div>' : '') + '<div><div class="tx k">' + H.wordsHtml(l.zh, o.news, l.words) + '</div>' + (py ? '<div class="pl">' + esc(l.py) + '</div>' : '') + (vi ? '<div class="vl">' + esc(l.vi) + '</div>' : '') + '</div><button class="say" data-say="' + i + '" aria-label="Nghe câu này">' + H.ic.say + '</button></div>'; }).join('') +
        (o.qs !== false && t.qs && t.qs.length ? '<div class="qa"><h3 style="font-size:25px">Trả lời câu hỏi</h3>' + t.qs.map(function (q) { return '<details><summary class="k">' + esc(q[0]) + '</summary><div class="an k">' + esc(q[1]) + '</div>' + (q[2] ? '<div class="sub">' + esc(q[2]) + '</div>' : '') + '</details>'; }).join('') + '</div>' : '');
    }
    box.onclick = function (e) {
      var r = e.target.closest('[data-r]'), s = e.target.closest('[data-say]');
      if (r) { round = +r.dataset.r; paint(); if (o.onRound) o.onRound(round); }
      if (s) { var l = t.lines[+s.dataset.say]; if (l.t && pl.seek) pl.seek(l.t[0], l.t[1] + .15); else { pl.stop(); H.say(l.zh); } }
    };
    box.onchange = function (e) { var k = e.target.dataset.t; if (k === 'py') py = e.target.checked; if (k === 'vi') vi = e.target.checked; if (k) { paint(); var c = $('[data-t="' + k + '"]', box); if (c) c.focus(); } };
    paint(); H.stopPage = pl.stop;
  };

  /* ---- ngữ pháp ---- */
  function zline(s, v) { return '<div class="exr"><button class="say" data-zh="' + esc(s) + '" aria-label="Nghe câu này">' + H.ic.say + '</button><div><div class="k">' + esc(s) + '</div>' + (v || '') + '</div></div>'; }
  H.grammar = function (g) {
    var h = '<article class="sheet gr mix"><h3>' + mix(g.title) + '</h3>' + (g.sub ? '<p class="sub">' + mix(g.sub) + '</p>' : '');
    if (g.formula) h += '<div class="fm">' + g.formula.map(function (f, i) { return '<span class="' + ((g.keys || []).indexOf(i) >= 0 ? 'key' : '') + '">' + esc(f) + '</span>'; }).join('') + '</div>';
    if (g.intro) h += '<p style="max-width:70ch">' + mix(g.intro) + '</p>';
    if (g.uses) h += '<h4>Cách dùng</h4><div class="exs">' + g.uses.map(function (u) { return '<div><b>' + mix(u[0]) + '</b>' + (u[1] ? ': ' + mix(u[1]) : '') + (u[2] ? (H.isZh(u[2]) && !/→/.test(u[2]) ? zline(u[2]) : '<div>' + mix(u[2]) + '</div>') : '') + '</div>'; }).join('') + '</div>';
    if (g.ex) h += '<h4>Ví dụ</h4><div class="exs">' + g.ex.map(function (x) { return zline(x.zh, '<small class="p">' + esc(x.py || '') + '</small><small>' + esc(x.vi || '') + '</small>'); }).join('') + '</div>';
    if (g.compare) h += '<h4>Phân biệt</h4><ul class="nt">' + g.compare.map(function (c) { return '<li>' + c.filter(Boolean).map(mix).join(': ') + '</li>'; }).join('') + '</ul>';
    if (g.notes) h += '<h4>Lưu ý</h4><ul class="nt">' + g.notes.map(function (c) { return '<li>' + (Array.isArray(c) ? c : [c]).filter(Boolean).map(mix).join('<br>') + '</li>'; }).join('') + '</ul>';
    return h + '</article>';
  };

  H.shortVi = function (v) { var s = String(v).replace(/\([^)]*\)/g, '').split(/[;,]/)[0].trim(); return s || String(v).replace(/[()]/g, ''); };
})();
