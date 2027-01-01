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
    box.innerHTML = '<div class="rd-h"><div><h2>' + esc(o.title || '') + '</h2>' + (t.scene && t.scene.vi ? '<p class="sub">' + esc(t.scene.vi) + '</p>' : '') + '</div>' + (o.read ? '' : '<div class="rounds"><button data-r="1">Lượt 1: chỉ nghe</button><button data-r="2">Lượt 2: xem chữ</button></div>') + '</div><div class="pl"></div><div class="bd"></div>';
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

  /* ---- câu hỏi từ vựng tự sinh ---- */
  H.shortVi = function (v) { var s = String(v).replace(/\([^)]*\)/g, '').split(/[;,]/)[0].trim(); return s || String(v).replace(/[()]/g, ''); };
  H.quizWords = function (ws, pool, n) {
    pool = pool.filter(function (x, i, a) { return a.findIndex(function (y) { return y.w === x.w; }) === i; });
    return H.shuffle(ws).slice(0, n || ws.length).map(function (w, i) {
      var others = H.shuffle(pool.filter(function (x) { return x.w !== w.w && H.shortVi(x.vi) !== H.shortVi(w.vi); })).slice(0, 3), all = H.shuffle(others.concat([w]));
      return i % 2 ? { k: 'choice', ask: 'Chọn chữ Hán đúng nghĩa', q: w.vi, opts: all.map(function (x) { return x.w; }), a: all.indexOf(w), exp: w.w + ' ' + w.py, say: w } : { k: 'choice', ask: 'Từ này nghĩa là gì?', q: w.w, opts: all.map(function (x) { return H.shortVi(x.vi); }), a: all.indexOf(w), exp: w.w + ' ' + w.py + ': ' + w.vi, say: w };
    });
  };
  H.orderFrom = function (sents) { return sents.map(function (s) { return { k: 'order', ask: 'Sắp xếp thành câu', hint: s.vi, py: s.py, tok: s.tok, a: [s.zh] }; }); };

  /* ---- máy chạy bài tập: mỗi lần một câu ---- */
  H.runner = function (box, items, o) {
    o = o || {}; var i = 0, right = 0, graded = 0, wrong = [];
    if (!items.length) { box.innerHTML = '<p>Bài này chưa có bài tập dạng này. Chọn bài khác nhé.</p>'; return; }
    function next() { i++; if (i >= items.length) finish(); else show(); }
    function finish() {
      var pct = graded ? Math.round(right / graded * 100) : 100; H.sfx('win'); H.xp(right * 2);
      box.innerHTML = '<div class="end"><div class="big num">' + right + '/' + graded + '</div><p>' + (pct >= 90 ? 'Rất chắc bài. Qua phần khác được rồi.' : pct >= 60 ? 'Khá ổn. Làm lại các câu sai để nhớ lâu hơn.' : 'Xem lại từ mới và ngữ pháp rồi làm lại nhé.') + '</p><div class="acts">' + (wrong.length ? '<button class="btn" data-x="w">Làm lại ' + wrong.length + ' câu sai</button>' : '') + '<button class="btn alt" data-x="a">Làm lại từ đầu</button></div></div>';
      $$('[data-x]', box).forEach(function (b) { b.onclick = function () { H.runner(box, b.dataset.x === 'w' ? wrong : items, b.dataset.x === 'w' ? {} : o); }; });
      if (o.onDone) o.onDone(pct);
    }
    function answer(ok, html, soft) {
      if (!soft) { graded++; if (ok) right++; else wrong.push(items[i]); H.sfx(ok ? 'ok' : 'no'); }
      var f = $('.fbk', box); f.innerHTML = '<div class="fb mix' + (ok ? '' : ' no') + '" role="status">' + html + '</div><div class="acts" style="margin-top:22px"><button class="btn" data-n>' + (i + 1 < items.length ? 'Câu tiếp' : 'Xem kết quả') + '</button></div>';
      var b = $('[data-n]', f); b.onclick = next; b.focus({ preventScroll: true }); if (b.getBoundingClientRect().bottom > innerHeight) b.scrollIntoView({ block: 'end', behavior: 'smooth' });
    }
    function show() {
      var x = items[i], h = '<div class="rn-top"><span class="num">' + (i + 1) + ' / ' + items.length + '</span><div class="rn-bar"><i style="width:' + i / items.length * 100 + '%"></i></div></div>';
      if (x.pass) h += '<div class="pass k">' + esc(x.pass) + '</div>'; if (x.img) h += '<img class="rimg" style="max-width:340px;margin-bottom:16px" src="' + x.img + '" alt="Tranh của câu hỏi">';
      if (x.k === 'choice' || x.k === 'fill') {
        var ops = x.k === 'fill' ? x.bank : x.opts, zhq = H.isZh(x.q);
        h += '<p class="ask">' + esc(x.ask || (x.k === 'fill' ? 'Chọn từ điền vào chỗ trống' : 'Chọn đáp án đúng')) + '</p><div class="q ' + (zhq ? 'k' : 'mix') + '">' + (zhq ? esc(x.q) : mix(x.q)).replace(/_{2,}/g, '<u>　　　</u>') + '</div><div class="ops"' + (x.k === 'fill' ? ' style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr))"' : '') + '>' + ops.map(function (p, j) { return '<button class="op" data-j="' + j + '"><span class="mix">' + mix(p) + '</span></button>'; }).join('') + '</div><div class="fbk"></div>';
        box.innerHTML = h;
        $('.ops', box).onclick = function (e) { var b = e.target.closest('.op'); if (!b || b.disabled) return; var j = +b.dataset.j, a = x.k === 'fill' ? ops.indexOf(x.a) : x.a, ok = j === a; $$('.op', box).forEach(function (p, q) { p.disabled = true; if (q === a) p.classList.add('ok'); }); if (!ok) b.classList.add('no'); if (x.say) H.say(x.say.w, x.say.au); answer(ok, '<b>' + (ok ? 'Đúng rồi' : 'Chưa đúng') + '</b><div>' + (ok ? '' : 'Đáp án: ' + mix(ops[a]) + '. ') + mix(x.exp || '') + '</div>'); };
      } else if (x.k === 'order') {
        var built = [], ord = H.shuffle(x.tok.map(function (_, j) { return j; }));
        h += '<p class="ask">' + esc(x.ask || 'Sắp xếp thành câu đúng') + '</p>' + (x.hint ? '<div class="q mix">' + esc(x.hint) + '</div>' : '') + '<div class="slots" aria-label="Câu của bạn"></div><div class="toks"></div><div class="fbk"></div>'; box.innerHTML = h;
        var draw = function (end) { $('.slots', box).innerHTML = built.map(function (j, p) { return '<button class="mj tk" data-p="' + p + '"' + (end ? ' disabled style="opacity:1"' : '') + '>' + esc(x.tok[j]) + '</button>'; }).join('') || '<span class="sub">Bấm vào các từ bên dưới theo thứ tự.</span>'; $('.toks', box).innerHTML = end ? '' : ord.map(function (j) { return '<button class="mj tk" data-j="' + j + '"' + (built.indexOf(j) >= 0 ? ' disabled' : '') + '>' + esc(x.tok[j]) + '</button>'; }).join(''); };
        draw(); box.onclick = function (e) {
          var t = e.target.closest('.tk'); if (!t || t.disabled) return; H.sfx('tap'); if (t.dataset.j != null) built.push(+t.dataset.j); else built.splice(+t.dataset.p, 1); draw();
          if (built.length === x.tok.length) { box.onclick = null; var g = H.norm(built.map(function (j) { return x.tok[j]; }).join('')), ok = x.a.some(function (a) { return H.norm(a) === g; }); draw(true); answer(ok, '<b>' + (ok ? 'Đúng rồi' : 'Chưa đúng') + '</b><div class="k">' + esc(x.a[0]) + '</div>' + (x.py ? '<div>' + esc(x.py) + '</div>' : '')); H.say(x.a[0]); }
        };
      } else if (x.k === 'cloze') {
        var fill = [], n = x.a.length; h += '<p class="ask">Điền từ vào đoạn văn</p><div class="pass k"></div><div class="toks"></div><div class="fbk"></div>'; box.innerHTML = h;
        var dr = function (end) { var c = 0; $('.pass', box).innerHTML = esc(x.passage).replace(/_{2,}/g, function () { var j = c++, v = fill[j]; return '<u style="text-decoration-thickness:3px;color:' + (end ? (v === x.a[j] ? 'var(--leaf)' : 'var(--hot-d)') : 'inherit') + '">' + (v ? esc(v) + (end && v !== x.a[j] ? ' → ' + esc(x.a[j]) : '') : '　' + (j + 1) + '　') + '</u>'; }); $('.toks', box).innerHTML = end ? '' : x.bank.map(function (w, j) { return '<button class="mj tk" data-j="' + j + '"' + (fill.indexOf(w) >= 0 && x.a.filter(function (y) { return y === w; }).length < 2 ? ' disabled' : '') + '>' + esc(w) + '</button>'; }).join('') + (fill.length ? '<button class="link" data-u>Xóa từ vừa điền</button>' : ''); };
        dr(); box.onclick = function (e) { if (e.target.closest('[data-u]')) { fill.pop(); return dr(); } var t = e.target.closest('.tk'); if (!t || t.disabled) return; H.sfx('tap'); fill.push(x.bank[+t.dataset.j]); if (fill.length < n) return dr(); box.onclick = null; dr(true); var k = fill.filter(function (v, j) { return v === x.a[j]; }).length; answer(k === n, '<b>Đúng ' + k + '/' + n + ' chỗ trống</b>'); };
      } else {   /* gõ chữ */
        h += '<p class="ask">' + mix(x.ask || x.q || 'Viết bằng tiếng Trung') + '</p><div class="q mix">' + mix(x.p) + '</div><textarea class="ty" rows="1" aria-label="Câu trả lời" placeholder="Gõ chữ Hán ở đây"></textarea><div class="acts" style="margin-top:18px"><button class="btn" data-c>Kiểm tra</button>' + (x.say ? '<button class="btn alt" data-s>' + H.ic.say + 'Nghe gợi ý</button>' : '') + '</div><div class="fbk"></div>'; box.innerHTML = h;
        var ta = $('.ty', box), chk = function () {
          var v = ta.value.trim(); if (!v) { ta.focus(); return; } ta.disabled = true; var ac = $('[data-c]', box).parentNode; ac.remove();
          var full = x.p.indexOf('_') >= 0 ? H.norm(x.p.replace(/_{2,}/g, x.a)) : '', ok = H.norm(v) === H.norm(x.a) || (full && H.norm(v) === full), vi = '<div class="k">' + esc(x.a) + '</div>' + (x.exp ? '<div>' + mix(x.exp) + '</div>' : '');
          H.say(x.say ? x.say.w : x.a, x.say && x.say.au);
          if (ok || x.strict) return answer(ok, '<b>' + (ok ? 'Đúng rồi' : 'Chưa đúng') + '</b>' + vi);
          var f = $('.fbk', box); f.innerHTML = '<div class="fb no"><b>So với câu gợi ý</b><div class="k">' + esc(x.a) + '</div><p class="sub">Câu của bạn có thể khác mà vẫn đúng. Bạn tự đối chiếu nhé.</p><div class="acts" style="margin-top:14px"><button class="btn sm" data-y>Mình viết đúng ý</button><button class="btn alt sm" data-z>Mình viết sai</button></div></div>';
          $('[data-y]', f).onclick = function () { answer(true, '<b>Tốt lắm</b>' + vi); }; $('[data-z]', f).onclick = function () { answer(false, '<b>Ghi nhớ câu này</b>' + vi); };
        };
        $('[data-c]', box).onclick = chk; ta.onkeydown = function (e) { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); chk(); } }; if (x.say) $('[data-s]', box).onclick = function () { H.say(x.say.w, x.say.au); }; if (i) ta.focus({ preventScroll: true });
      }
    }
    show();
  };
})();
