/* Các trang và điều hướng */
(function () {
  'use strict';
  var H = window.H, $ = H.$, $$ = H.$$, esc = H.esc, mix = H.mix, IDX = window.HSK_INDEX, app = $('#app');
  var NAV = [['hom-nay', 'Hôm nay'], ['tro-choi', 'Trò chơi'], ['lo-trinh', 'Lộ trình'], ['luyen', 'Luyện kỹ năng'], ['bai-tap', 'Bài tập'], ['thu-vien', 'Thư viện nghe']];
  var NUM = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八'];
  function page(tab, html) {
    var s = H.S();
    app.innerHTML = '<header class="top"><div class="wrap"><a class="brand" href="#hom-nay"><span class="mj r k">中</span>Tự học HSK</a><nav class="nav" aria-label="Các mục">' + NAV.map(function (n) { return '<a href="#' + n[0] + '"' + (n[0] === tab ? ' class="on" aria-current="page"' : '') + '>' + n[1] + '</a>'; }).join('') + '</nav><div class="who"><span><b class="num" id="xp">' + s.xp + '</b> điểm</span><button class="link" data-out>Thoát</button></div></div></header><main><div class="wrap">' + html + '</div></main><footer><div class="wrap">Học theo giáo trình New HSK 3.0. Tiến độ được lưu trên máy này.</div></footer>';
    $('[data-out]').onclick = function () { H.logout(); location.hash = ''; render(); }; return $('main .wrap');
  }
  function loading(box) { box.innerHTML = '<p class="sub">Đang mở bài…</p>'; }
  function fail(box, again) { box.innerHTML = '<div class="sheet"><p>Chưa tải được nội dung bài. Kiểm tra mạng rồi thử lại.</p><div class="acts" style="margin-top:16px"><button class="btn">Tải lại</button></div></div>'; $('button', box).onclick = again; }
  function lvs(lv) { return '<div class="lvs" role="group" aria-label="Chọn cấp">' + [1, 2, 3].map(function (v) { return '<button data-lv="' + v + '"' + (v === lv ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>HSK ' + v + '</button>'; }).join('') + '</div>'; }
  function picker(id) { var lv = +id[0]; return '<div class="pick">' + lvs(lv) + '<select id="pk" aria-label="Chọn bài">' + H.level(lv).map(function (l) { return '<option value="' + l.id + '"' + (l.id === id ? ' selected' : '') + '>Bài ' + l.n + ': ' + esc(l.zh) + '</option>'; }).join('') + '</select></div>'; }
  function onPick(go) { $$('[data-lv]').forEach(function (b) { b.onclick = function () { var v = +b.dataset.lv; go(H.current(v).id); }; }); $('#pk').onchange = function () { go(this.value); }; }
  function exName(d) { return d.k === 'review' ? (d.sets.length ? d.sets.map(function (s) { return s[0]; }).join(', ') : 'Ôn từ vựng cả bài') : (d.ex ? d.ex + ' câu ngữ pháp và ' : '') + Math.min(6, d.w.length) + ' câu từ vựng'; }
  function steps(l, d) { var x = l.days[d - 1]; if (x.k === 'review') return [['tap', 'Bài tập tổng hợp'], ['choi', 'Chơi ôn từ']]; return [x.w.length && ['tu', 'Từ mới'], x.k === 'text' && ['khoa', 'Bài khóa'], ((x.g && x.g.length) || l.full && l.lv === 1 && x.w.length) && ['phap', l.lv === 1 ? 'Cách dùng' : 'Ngữ pháp'], ['tap', 'Bài tập'], ['choi', 'Chơi']].filter(Boolean); }
  function dayTitle(l, d) { var x = l.days[d - 1]; return x.k === 'review' ? 'Ôn cả bài' : x.k === 'text' ? 'Bài khóa ' + d : 'Từ vựng phần ' + d; }

  /* ================= HÔM NAY ================= */
  function home() {
    var s = H.S(), c = H.current(), l = H.lesson(c.id), d = l.days[c.d - 1], nx = H.level(l.lv)[l.n], tot = H.level(l.lv).reduce(function (a, x) { return a + x.days.length; }, 0), now = new Date(), wk = [], dow = (now.getDay() + 6) % 7;
    for (var i = 0; i < 7; i++) { var q = new Date(now); q.setDate(now.getDate() - dow + i); wk.push('<div class="' + (s.log[H.today(q)] ? 'ok' : i === dow ? 'now' : '') + '">' + ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'][i] + '<i>' + (s.log[H.today(q)] ? '学' : '') + '</i></div>'); }
    var box = page('hom-nay',
      '<div class="sec-h"><h1 style="font-size:42px">Hôm nay học gì?</h1>' + lvs(s.lv) + '</div>' +
      '<section class="ticket"><div class="t-main"><div class="t-top"><span>Vé học ngày ' + H.dayNo(l.id, c.d) + ' trên ' + tot + ', tuyến HSK ' + l.lv + '</span><span>' + esc(H.session()) + '</span></div>' +
      '<div class="route"><div class="st">Bài ' + l.n + '<small>đang học</small></div><div class="arr">' + dayTitle(l, c.d) + '<i></i></div><div class="st" style="text-align:right">' + (nx ? 'Bài ' + nx.n : 'Hết tuyến') + '<small>' + (nx ? 'ga tiếp theo' : 'HSK ' + l.lv) + '</small></div></div>' +
      '<div class="t-zh k">' + esc(l.zh) + '</div><div class="sub">' + esc(l.vi) + '</div><dl class="t-list">' + (d.k === 'review' ? '<dt>Ôn lại</dt><dd><span class="k">' + l.days.reduce(function (a, x) { return a.concat(x.w || []); }, []).slice(0, 9).map(esc).join('　') + '…</span></dd>' : (d.w.length ? '<dt>Từ mới</dt><dd><span class="k">' + d.w.map(esc).join('　') + '</span></dd>' : '')) + (d.g && d.g.length ? '<dt>Ngữ pháp</dt><dd class="mix">' + d.g.map(mix).join('; ') + '</dd>' : '') + '<dt>Bài tập</dt><dd>' + exName(d) + '</dd></dl>' +
      '<div class="acts"><a class="btn" href="#hoc-' + l.id + '-' + c.d + '">' + (s.step[H.dayKey(l.id, c.d)] ? 'Học tiếp' : 'Bắt đầu học') + '</a><a class="link" href="#lo-trinh">Chọn ngày khác</a></div></div>' +
      '<div class="t-stub"><div class="stat"><div><span class="big num">' + H.streak() + '</span><br>ngày liên tiếp</div><div><span class="big num">' + Object.keys(s.done).length + '</span><br>ngày học đã xong</div></div><div><p style="font-weight:700;margin-bottom:8px">Tuần này</p><div class="week">' + wk.join('') + '</div></div><p class="sub" style="font-size:14px">Học hoặc chơi mỗi ngày để được đóng dấu.</p></div></section>' +
      '<section class="sec"><div class="sec-h"><h2>Chơi một ván</h2><p class="sub">Từ trong trò chơi lấy từ bài bạn đang học.</p></div>' + H.G.covers(l.id) + '</section>' +
      '<section class="sec"><div class="sec-h"><h2>Luyện riêng từng kỹ năng</h2></div><div class="sk3"><a href="#luyen-nghe"><b>Nghe</b><span class="k">听</span><span class="sub">Nghe trước, mở chữ sau</span></a><a href="#luyen-doc"><b>Đọc</b><span class="k">读</span><span class="sub">Chạm vào từ để xem nghĩa</span></a><a href="#luyen-viet"><b>Viết</b><span class="k">写</span><span class="sub">Gõ từ, gõ câu, sắp xếp câu</span></a></div></section>');
    $$('[data-lv]', box).forEach(function (b) { b.onclick = function () { H.S().lv = +b.dataset.lv; H.save(); home(); }; });
  }

  /* ================= LỘ TRÌNH ================= */
  var openL = null;
  function road() {
    var s = H.S(), cur = H.current(), L = H.level(s.lv); if (!openL || openL[0] !== String(s.lv)) openL = cur.id;
    var tot = 0, dn = 0; L.forEach(function (l) { l.days.forEach(function (_, i) { tot++; if (s.done[H.dayKey(l.id, i + 1)]) dn++; }); });
    var box = page('lo-trinh', '<div class="pg-h"><h1>Lộ trình từng ngày</h1><p>Mỗi bài là một ga, mỗi ngày đi một chặng ngắn: từ mới, bài khóa, ngữ pháp, bài tập rồi chơi để nhớ. Bài nào cũng mở, bạn muốn nhảy tới đâu cũng được.</p></div><div class="sec-h">' + lvs(s.lv) + '<b class="num">Đã học ' + dn + ' / ' + tot + ' ngày</b></div><div class="line">' +
      L.map(function (l) {
        var k = l.days.filter(function (_, i) { return s.done[H.dayKey(l.id, i + 1)]; }).length, all = k === l.days.length, op = openL === l.id;
        return '<section class="sta' + (all ? ' done' : '') + (l.id === cur.id && !cur.all ? ' cur' : '') + '" id="s-' + l.id + '"><span class="dot">' + l.n + '</span><button data-o="' + l.id + '" aria-expanded="' + op + '"><span><span class="zt k">' + esc(l.zh) + '</span><br><span class="vt">' + esc(l.vi) + '</span></span><span class="pr">' + (all ? 'Đã xong' : k ? 'Xong ' + k + ' / ' + l.days.length + ' ngày' : l.days.length + ' ngày') + (l.full ? '' : ', mới có từ vựng') + '</span></button>' + (op ? days(l, s, cur) : '') + '</section>';
      }).join('') + '</div>');
    $$('[data-lv]', box).forEach(function (b) { b.onclick = function () { H.S().lv = +b.dataset.lv; H.save(); openL = null; road(); }; });
    $$('[data-o]', box).forEach(function (b) { b.onclick = function () { var id = b.dataset.o, y = b.getBoundingClientRect().top; openL = openL === id ? 'x' : id; if (openL === 'x') openL = s.lv + 'x'; road(); var n = $('[data-o="' + id + '"]'); scrollBy(0, n.getBoundingClientRect().top - y); n.focus({ preventScroll: true }); }; });
  }
  function days(l, s, cur) {
    return '<div class="days">' + l.days.map(function (d, i) {
      i++; var key = H.dayKey(l.id, i), ok = s.done[key], now = cur.id === l.id && cur.d === i && !cur.all, v = window.HSK_VIDEOS[key];
      return '<div class="day' + (now ? ' cur' : '') + '"><div class="dn">Ngày ' + H.dayNo(l.id, i) + '<small>' + dayTitle(l, i) + '</small></div><dl>' + (d.w && d.w.length ? '<dt>Từ mới</dt><dd><span class="k">' + d.w.map(esc).join('　') + '</span></dd>' : '') + (d.g && d.g.length ? '<dt>Ngữ pháp</dt><dd class="mix">' + d.g.map(mix).join('; ') + '</dd>' : '') + '<dt>Bài tập</dt><dd>' + exName(d) + '</dd>' + (d.k === 'review' ? '' : '<dt>Video</dt><dd' + (v ? '><a class="link" style="min-height:0" target="_blank" rel="noopener" href="' + esc(v) + '">Xem video bài giảng</a>' : ' class="sub">Chưa có video') + '</dd>') + '</dl>' + (ok ? '<a href="#hoc-' + l.id + '-' + i + '" aria-label="Đã xong, mở lại"><span class="seal">' + (l.zh.replace(/[^\u4e00-\u9fff]/g, '')[0]) + '</span></a>' : '<a class="btn sm' + (now ? '' : ' alt') + '" href="#hoc-' + l.id + '-' + i + '">Học</a>') + '</div>';
    }).join('') + '</div>';
  }

  /* ================= HỌC MỘT NGÀY ================= */
  function study(id, d) {
    var l = H.lesson(id); if (!l || !l.days[d - 1]) { location.hash = '#lo-trinh'; return; }
    var key = H.dayKey(id, d), st = steps(l, d), s = H.S(), at = 0, got = s.step[key] || {};
    for (var i = 0; i < st.length; i++) if (!got[st[i][0]]) { at = i; break; }
    var box = page('lo-trinh', '<a class="crumb" href="#lo-trinh">' + H.ic.back + 'Lộ trình HSK ' + l.lv + '</a><h1 style="font-size:38px">Ngày ' + H.dayNo(id, d) + ': ' + dayTitle(l, d) + '</h1><p class="sub">Bài ' + l.n + ', <span class="k" style="font-size:21px;color:var(--ink)">' + esc(l.zh) + '</span></p><div class="steps" role="tablist"></div><div id="st"></div><div class="foot"></div>'), body = $('#st');
    loading(body);
    H.load(id).then(function (L) {
      var D = L.days[d - 1], all = L.days.reduce(function (a, x) { return a.concat(x.words || []); }, []), news = (D.words || []).map(function (w) { return w.w; });
      function draw() {
        if (H.stopPage) { H.stopPage(); H.stopPage = null; } H.hush();
        $('.steps').innerHTML = st.map(function (x, i) { return '<button role="tab" data-i="' + i + '" aria-selected="' + (i === at) + '" class="' + (i === at ? 'on' : got[x[0]] ? 'ok' : '') + '">' + x[1] + '</button>'; }).join('');
        $('.foot').innerHTML = (at ? '<button class="btn alt" data-b>Bước trước</button>' : '<span></span>') + '<button class="btn" data-n>' + (at < st.length - 1 ? 'Xong, sang ' + st[at + 1][1].toLowerCase() : 'Hoàn thành ngày học') + '</button>';
        body.innerHTML = ''; var k = st[at][0], e = document.createElement('div'); body.appendChild(e);
        if (k === 'tu') vocab(e, D.words, key); else if (k === 'khoa') { e.className = 'sheet'; var v = window.HSK_VIDEOS[key], yt = v && /(?:v=|youtu\.be\/|embed\/)([\w-]{11})/.exec(v); H.reader(e, D.text, { title: 'Bài khóa ' + d, news: news }); if (yt) e.insertAdjacentHTML('beforebegin', '<div class="sheet" style="margin-bottom:18px"><iframe style="width:100%;aspect-ratio:16/9;border:0;border-radius:14px" src="https://www.youtube-nocookie.com/embed/' + yt[1] + '" title="Video bài giảng" allowfullscreen></iframe></div>'); }
        else if (k === 'phap') gram(e, D); else if (k === 'tap') { e.className = 'sheet'; if (D.k === 'review') sets(e, L, all); else H.runner(e, H.quizWords(D.words, all.concat(H.words(id)), 6).concat(D.ex)); }
        else { e.innerHTML = '<p style="margin-bottom:18px">Chơi một ván để nhớ từ của bài này. Chơi xong quay lại đây để hoàn thành ngày học.</p>' + H.G.covers(id); H.playId = id; }
      }
      $('.steps').onclick = function (e) { var b = e.target.closest('[data-i]'); if (b) { at = +b.dataset.i; draw(); } };
      $('.foot').onclick = function (e) {
        if (e.target.closest('[data-b]')) { at--; draw(); scrollTo(0, 0); }
        if (e.target.closest('[data-n]')) { if (!got[st[at][0]]) { got[st[at][0]] = 1; s.step[key] = got; H.xp(5); } if (at < st.length - 1) { at++; draw(); scrollTo(0, 0); } else done(); }
      };
      function done() { var first = !s.done[key]; s.done[key] = Date.now(); s.lv = l.lv; s.at[l.lv] = key; if (first) H.xp(20); H.save(); H.sfx('win'); var n = H.current(l.lv), nl = H.lesson(n.id); openL = n.id; $('.foot').innerHTML = ''; $('.steps').innerHTML = ''; body.innerHTML = '<div class="sheet end"><span class="seal" style="width:130px;height:130px;font-size:80px;border-width:7px;border-radius:20px">' + l.zh.replace(/[^\u4e00-\u9fff]/g, '')[0] + '</span><h2 style="font-size:40px;margin-top:10px">Xong ngày ' + H.dayNo(id, d) + '</h2><p>' + (n.all ? 'Bạn đã đi hết tuyến HSK ' + l.lv + '.' : 'Ngày tiếp theo: bài ' + nl.n + ', ' + dayTitle(nl, n.d).toLowerCase() + '.') + '</p><div class="acts">' + (n.all ? '' : '<a class="btn" href="#hoc-' + n.id + '-' + n.d + '">Học luôn ngày tiếp</a>') + '<a class="btn alt" href="#lo-trinh">Xem lộ trình</a></div></div>'; scrollTo(0, 0); }
      draw();
    }).catch(function (e) { console.error(e); fail(body, function () { study(id, d); }); });
  }
  function vocab(e, ws, key) {
    var on = 0, seen = {}, C = ['', 'r', 'g', 'b'];
    e.className = 'vocab'; e.innerHTML = '<div><p class="sub" style="margin-bottom:16px">Chạm vào từng quân để nghe và xem cách dùng.</p><div class="vt-g">' + ws.map(function (w, i) { var n = w.w.replace(/[（(].*/, '').length; return '<button class="mj l' + Math.min(n, 4) + ' ' + C[i % 4] + '" data-i="' + i + '"><span class="k">' + esc(w.w) + '</span></button>'; }).join('') + '</div></div><div class="sheet wd"></div>';
    function show(say) {
      var w = ws[on]; seen[on] = 1; $$('.vt-g .mj', e).forEach(function (b, i) { b.classList.toggle('on', i === on); b.classList.toggle('seen', !!seen[i]); });
      var li = ''; if (w.lines) w.lines.forEach(function (x) { if (!x) return; li += H.isZh(x) ? '<li style="display:flex;gap:12px;align-items:center"><button class="say" data-zh="' + esc(x) + '" aria-label="Nghe câu này">' + H.ic.say + '</button><span class="k">' + esc(x) + '</span></li>' : '<li class="mix">' + mix(x).replace(/｜/g, '<br>') + '</li>'; });
      else { if (w.gram) li += '<li class="mix">' + mix(w.gram) + '</li>'; (w.ex || []).forEach(function (x) { li += '<li style="display:flex;gap:12px"><button class="say" data-zh="' + esc(x[0]) + '" aria-label="Nghe câu này">' + H.ic.say + '</button><span><span class="k">' + esc(x[0]) + '</span><br><span style="color:var(--hot-d)">' + esc(x[1]) + '</span><br><span class="sub">' + esc(x[2]) + '</span></span></li>'; }); }
      $('.wd', e).innerHTML = '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px"><div class="hz k">' + esc(w.w) + '</div><button class="say" data-w aria-label="Nghe từ này" style="width:56px;height:56px">' + H.ic.say + '</button></div><div class="py">' + esc(w.py) + '</div><div class="mn">' + esc(w.vi) + '</div><ul>' + li + '</ul>';
      if (say) H.say(w.w, w.au);
    }
    e.onclick = function (ev) { var b = ev.target.closest('[data-i]'); if (b) { on = +b.dataset.i; H.sfx('tap'); show(true); } if (ev.target.closest('[data-w]')) H.say(ws[on].w, ws[on].au); };
    show(false);
  }
  function gram(e, D) {
    if (D.gram && D.gram.length) { e.innerHTML = D.gram.map(H.grammar).join(''); return; }
    e.innerHTML = '<div class="sheet gr mix">' + D.words.filter(function (w) { return w.gram; }).map(function (w) { return '<h4 style="font-size:17px"><span class="k" style="font-size:30px;color:var(--ink)">' + esc(w.w) + '</span> ' + esc(w.py) + '</h4><p>' + mix(w.gram) + '</p>' + (w.ex && w.ex[0] ? '<div class="exr" style="margin-top:8px"><button class="say" data-zh="' + esc(w.ex[0][0]) + '" aria-label="Nghe câu này">' + H.ic.say + '</button><div><div class="k">' + esc(w.ex[0][0]) + '</div><small>' + esc(w.ex[0][2]) + '</small></div></div>' : ''); }).join('') + '</div>';
  }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-zh]'); if (b) H.say(b.dataset.zh); });

  /* ================= BÀI TẬP ================= */
  function allSets(L, words) {
    var o = [], g = []; L.days.forEach(function (d) { if (d.ex) g = g.concat(d.ex); });
    o.push({ name: 'Nhớ từ vựng', items: H.quizWords(words, words, 12) }); if (g.length) o.push({ name: 'Ngữ pháp từng điểm', items: g });
    var rv = L.days[L.days.length - 1]; (rv.sets || []).forEach(function (s) { o.push({ name: s.name, items: s.items }); });
    if (L.sents.length > 2 && !o.some(function (s) { return s.name === 'Sắp xếp câu'; })) o.push({ name: 'Sắp xếp câu', items: H.orderFrom(L.sents) }); return o;
  }
  function sets(e, L, words) {
    var S = allSets(L, words.length ? words : H.words(L.id)), sc = H.S().sets;
    function list() { e.className = 'sets'; e.innerHTML = S.map(function (x, i) { var b = sc[L.id + '|' + x.name]; return '<button class="set" data-s="' + i + '"><b>' + x.name + '</b><span class="sub num">' + x.items.length + ' câu</span><span class="num" style="font-weight:700;color:' + (b >= 80 ? 'var(--leaf)' : 'var(--hot-d)') + '">' + (b != null ? 'Tốt nhất ' + b + '%' : 'Chưa làm') + '</span></button>'; }).join(''); e.onclick = function (ev) { var b = ev.target.closest('[data-s]'); if (b) run(S[+b.dataset.s]); }; }
    function run(x) { e.onclick = null; e.className = 'sheet'; e.innerHTML = '<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:14px"><h2 style="font-size:28px">' + x.name + '</h2><button class="link" data-l>Các dạng bài khác</button></div><div></div>'; $('[data-l]', e).onclick = list; H.runner(e.lastChild, x.items, { onDone: function (p) { var k = L.id + '|' + x.name; if (!(sc[k] >= p)) { sc[k] = p; H.save(); } } }); }
    list();
  }
  function exer(id) {
    var l = H.lesson(id), box = page('bai-tap', '<div class="pg-h"><h1>Bài tập</h1><p>Chọn bài và dạng bài. Làm xong câu nào biết đúng sai ngay câu đó, có giải thích.</p></div>' + picker(id) + '<div id="st"></div>');
    onPick(function (v) { location.hash = '#bai-tap-' + v; }); var e = $('#st'); loading(e);
    H.load(id).then(function (L) { sets(e, L, H.words(id)); if (!l.full) e.insertAdjacentHTML('afterend', '<p class="sub" style="margin-top:16px">Bài này mới có từ vựng. Bài khóa và ngữ pháp sẽ được thêm sau.</p>'); }).catch(function () { fail(e, function () { exer(id); }); });
  }

  /* ================= LUYỆN KỸ NĂNG ================= */
  function skill(k, id) {
    var l = H.lesson(id); if ((k === 'nghe' || k === 'doc') && !l.full) { var f = H.level(l.lv).filter(function (x) { return x.full; }); if (f.length && !f.some(function (x) { return x.id === id; })) { H.toast('Bài ' + l.n + ' chưa có bài khóa, mở bài ' + f[f.length - 1].n + ' thay.'); id = f[f.length - 1].id; } }
    var box = page('luyen', '<h1 class="hide">Luyện kỹ năng</h1><div class="tabs" role="tablist">' + [['nghe', 'Nghe'], ['doc', 'Đọc'], ['viet', 'Viết']].map(function (t) { return '<button role="tab" aria-selected="' + (t[0] === k) + '" data-k="' + t[0] + '"' + (t[0] === k ? ' class="on"' : '') + '>' + t[1] + '</button>'; }).join('') + '</div>' + picker(id) + '<div id="st"></div>');
    $$('[data-k]', box).forEach(function (b) { b.onclick = function () { location.hash = '#luyen-' + b.dataset.k + '-' + id; }; }); onPick(function (v) { location.hash = '#luyen-' + k + '-' + v; });
    var e = $('#st'); loading(e);
    H.load(id).then(function (L) { if (k === 'viet') write(e, L, id); else texts(e, L, k); }).catch(function () { fail(e, function () { skill(k, id); }); });
  }
  function texts(e, L, k) {
    var T = L.days.filter(function (d) { return d.text; }), n = 0;
    function draw() {
      if (H.stopPage) { H.stopPage(); H.stopPage = null; } e.innerHTML = '<div class="steps">' + T.map(function (_, i) { return '<button data-i="' + i + '" class="' + (i === n ? 'on' : '') + '">Đoạn ' + (i + 1) + '</button>'; }).join('') + '</div><div class="sheet"></div>';
      var t = T[n].text; H.reader($('.sheet', e), t, { title: (k === 'nghe' ? 'Nghe đoạn ' : 'Đọc đoạn ') + (n + 1), read: k === 'doc', news: T[n].words.map(function (w) { return w.w; }), onRound: function (r) { if (r === 2) H.xp(3); } });
      $$('.steps [data-i]', e).forEach(function (b) { b.onclick = function () { n = +b.dataset.i; draw(); }; });
    } draw();
  }
  function write(e, L, id) {
    var M = [['tu', 'Gõ từ'], ['cau', 'Gõ câu'], ['xep', 'Sắp xếp câu']], m = 'tu', rv = L.days[L.days.length - 1].sets || [], ws = H.words(id);
    function set(n) { return rv.filter(function (s) { return s.name === n; }).reduce(function (a, s) { return a.concat(s.items); }, []); }
    function items() {
      if (m === 'tu') return H.shuffle(ws).map(function (w) { var z = w.w.replace(/[\/（(].*$/, ''); return { k: 'write', ask: 'Gõ chữ Hán của từ này', p: w.vi, a: z, exp: w.py, strict: true, say: { w: z, au: w.au } }; });
      if (m === 'cau') return set('Dịch câu').map(function (x) { return { k: 'write', ask: 'Dịch sang tiếng Trung', p: x.p, a: x.a }; }).concat(H.shuffle(L.sents).slice(0, 8).map(function (s) { return { k: 'write', ask: 'Dịch sang tiếng Trung', p: s.vi, a: s.zh, exp: s.py }; }));
      var g = []; L.days.forEach(function (d) { (d.ex || []).forEach(function (x) { if (x.k === 'order') g.push(x); }); }); return set('Sắp xếp câu').concat(g, H.orderFrom(H.shuffle(L.sents)));
    }
    function draw() { var it = items(); e.innerHTML = '<div class="steps">' + M.map(function (x) { return '<button data-m="' + x[0] + '" class="' + (x[0] === m ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div><div class="sheet"></div>'; H.runner($('.sheet', e), it); $$('[data-m]', e).forEach(function (b) { b.onclick = function () { m = b.dataset.m; draw(); }; }); } draw();
  }

  /* ================= THƯ VIỆN NGHE ================= */
  function lib() {
    var N = window.HSK_NGHE, hd = H.S().heard, box = page('thu-vien', '<div class="pg-h"><h1>Thư viện nghe</h1><p>Những mẩu chuyện ngắn để nghe lúc rảnh, không theo bài nào. Nghe xong thì đánh dấu lại.</p></div><div class="sec-h"><b class="num" id="hc"></b></div><div class="lib">' + N.map(function (a) { return '<article class="bk"><a href="#nghe-' + a.id + '">' + (a.img ? '<img src="' + a.img + '" alt="" loading="lazy">' : '') + '</a><a class="k" href="#nghe-' + a.id + '">' + esc(a.zh) + '</a><div class="row"><span class="sub">' + esc(a.title) + ', ' + a.n + ' câu</span><label class="hd"><input type="checkbox" data-h="' + a.id + '"' + (hd[a.id] ? ' checked' : '') + '>Đã nghe</label></div></article>'; }).join('') + '</div>');
    function cnt() { $('#hc').textContent = 'Đã nghe ' + N.filter(function (a) { return hd[a.id]; }).length + ' / ' + N.length + ' bài'; } cnt();
    box.onchange = function (e) { var k = e.target.dataset.h; if (k) { hd[k] = e.target.checked; H.save(); cnt(); } };
  }
  function hear(id) {
    var box = page('thu-vien', '<a class="crumb" href="#thu-vien">' + H.ic.back + 'Thư viện nghe</a><div class="sheet" id="st"></div><div class="foot"><span></span><label class="hd" style="font-size:17px"><input type="checkbox" id="h1">Mình đã nghe bài này</label></div>'), e = $('#st'); loading(e);
    fetch('data/nghe.json').then(function (r) { return r.json(); }).then(function (A) { var a = A.filter(function (x) { return x.id === id; })[0]; if (!a) { location.hash = '#thu-vien'; return; } H.reader(e, { audio: a.audio, img: a.img, lines: a.lines.map(function (l) { return { who: '', zh: l.zh, py: l.py, vi: l.vi, t: l.t, words: l.words }; }), qs: [] }, { title: a.title }); }).catch(function () { fail(e, function () { hear(id); }); });
    var c = $('#h1'); c.checked = !!H.S().heard[id]; c.onchange = function () { H.S().heard[id] = c.checked; if (c.checked) H.xp(5); H.save(); };
  }

  function play() { page('tro-choi', '<div class="pg-h"><h1>Trò chơi</h1><p>Ba trò, mỗi trò luyện một kiểu nhớ: nhớ nghĩa, nghe nhận từ và ghép câu. Chọn bài muốn ôn ở màn bắt đầu.</p></div>' + H.G.covers(H.current().id)); }

  /* ================= ĐĂNG NHẬP ================= */
  function gate() {
    app.innerHTML = '<div class="gate"><div class="g-l"><div class="brand"><span class="mj r k">中</span>Tự học HSK</div><div><h1>Mỗi ngày một chặng, đi hết quyển sách</h1><p style="margin-top:16px;font-size:18px;max-width:44ch">Lộ trình từng ngày theo giáo trình New HSK 3.0, có trò chơi để nhớ từ và bài tập biết đúng sai ngay.</p></div><div class="g-t" aria-hidden="true"><span class="mj r k">天</span><span class="mj k">天</span><span class="mj g k">向</span><span class="mj b k">上</span></div></div><div class="g-r"><form><h2>Vào học</h2><p>Nhập mã học sinh giáo viên đã cấp cho bạn.</p><label for="ma" style="font-weight:700">Mã học sinh</label><input id="ma" autocomplete="username" autocapitalize="characters" spellcheck="false"><div class="err" role="alert"></div><button class="btn">Vào học</button><p class="sub" style="font-size:14.5px">Quên mã thì hỏi lại giáo viên của bạn.</p><p class="sub" style="font-size:14.5px">Bản xem thử: chưa kiểm tra mã, nhập mã nào cũng vào được.</p></form></div></div>';
    $('form').onsubmit = function (e) { e.preventDefault(); var v = $('#ma').value.trim().toUpperCase(); if (!v) { $('.err').textContent = 'Bạn chưa nhập mã.'; $('#ma').focus(); return; } H.login(v); location.hash = '#hom-nay'; render(); };
  }

  function render() {
    H.G.quit(); H.hideTip(); if (H.stopPage) { H.stopPage(); H.stopPage = null; }
    if (!H.session()) return gate();
    var h = location.hash.slice(1), m, c = H.current().id;
    document.title = 'Tự học HSK'; scrollTo(0, 0);
    if ((m = /^choi-(.+)$/.exec(h))) { if (!$('.top')) play(); H.G.open(m[1], H.playId || c); H.playId = null; return; }
    if ((m = /^hoc-(\d-\d+)-(\d+)$/.exec(h))) return study(m[1], +m[2]);
    if ((m = /^luyen(?:-(nghe|doc|viet))?(?:-(\d-\d+))?$/.exec(h))) return skill(m[1] || 'nghe', H.lesson(m[2]) ? m[2] : c);
    if ((m = /^bai-tap(?:-(\d-\d+))?$/.exec(h))) return exer(H.lesson(m[1]) ? m[1] : c);
    if ((m = /^nghe-(\w+)$/.exec(h))) return hear(m[1]);
    if (h === 'tro-choi') return play(); if (h === 'lo-trinh') return road(); if (h === 'thu-vien') return lib(); home();
  }
  addEventListener('hashchange', render); render();
})();
