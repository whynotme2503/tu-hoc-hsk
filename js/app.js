/* Các trang và điều hướng */
(function () {
  'use strict';
  var H = window.H, $ = H.$, $$ = H.$$, esc = H.esc, mix = H.mix, IDX = window.HSK_INDEX, BT = window.HSK_BT, app = $('#app');
  var NAV = [['hom-nay', 'Hôm nay'], ['tro-choi', 'Trò chơi'], ['lo-trinh', 'Lộ trình'], ['luyen', 'Luyện kỹ năng'], ['bai-tap', 'Bài tập']];
  var ICO = {'hom-nay': 'M4 7h16v4a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4zM14 7v11', 'tro-choi': 'M7 4h10v16H7zM10 9h4M10 13h4', 'lo-trinh': 'M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 17h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7', 'luyen': 'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3', 'bai-tap': 'M6 4h12v16H6zM9 9l1.500 1.500L13 8M9 15h6'}, SHORT = {'hom-nay': 'Hôm nay', 'tro-choi': 'Trò chơi', 'lo-trinh': 'Lộ trình', 'luyen': 'Kỹ năng', 'bai-tap': 'Bài tập'};
  var NUM = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八'];
  function page(tab, html) {
    var s = H.S();
    app.innerHTML = '<header class="top"><div class="wrap"><a class="brand" href="#hom-nay"><span class="mj r k">中</span>Tự học HSK</a><nav class="nav" aria-label="Các mục">' + NAV.map(function (n) { return '<a href="#' + n[0] + '"' + (n[0] === tab ? ' class="on" aria-current="page"' : '') + '><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + ICO[n[0]] + '"/></svg><span class="lg">' + n[1] + '</span><span class="sm">' + SHORT[n[0]] + '</span></a>'; }).join('') + '</nav><div class="who"><a class="xpb" href="#tien-trinh" aria-label="Xem tiến trình của bạn"><b class="num" id="xp">' + s.xp + '</b> điểm</a>' + (H.open ? '' : '<button class="link" data-out>Thoát</button>') + '</div></div></header><main><div class="wrap">' + html + '</div></main><footer><div class="wrap">Học theo giáo trình New HSK 3.0. ' + (H.live ? 'Tiến độ được lưu theo mã của bạn, đổi máy vẫn học tiếp được.' : 'Tiến trình tự lưu trên máy này, lần sau mở lại là học tiếp. <a class="link" href="#tien-trinh">Xem tiến trình</a>') + '</div></footer>';
    if (!H.open) $('[data-out]').onclick = function () { var go = function () { H.logout(); location.hash = ''; render(); }; if (H.live) { this.textContent = 'Đang lưu'; H.flush().then(go, go); } else go(); }; return $('main .wrap');
  }
  function loading(box) { box.innerHTML = '<p class="sub">Đang mở bài…</p>'; }
  function fail(box, again) { box.innerHTML = '<div class="sheet"><p>Chưa tải được nội dung bài. Kiểm tra mạng rồi thử lại.</p><div class="acts" style="margin-top:16px"><button class="btn">Tải lại</button></div></div>'; $('button', box).onclick = again; }
  function lvs(lv) { return '<div class="lvs" role="group" aria-label="Chọn cấp">' + H.lvs().map(function (v) { return '<button data-lv="' + v + '"' + (v === lv ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>HSK ' + v + '</button>'; }).join('') + '</div>'; }
  function picker(id) { var lv = +id[0]; return '<div class="pick">' + lvs(lv) + '<select id="pk" aria-label="Chọn bài">' + H.level(lv).map(function (l) { return '<option value="' + l.id + '"' + (l.id === id ? ' selected' : '') + '>Bài ' + l.n + ': ' + esc(l.zh) + '</option>'; }).join('') + '</select></div>'; }
  function onPick(go) { $$('[data-lv]').forEach(function (b) { b.onclick = function () { var v = +b.dataset.lv; go(H.current(v).id); }; }); $('#pk').onchange = function () { go(this.value); }; }
  function parts(l, d) { return l.plan[d - 1].map(function (p) { return { p: p, x: l.days[p - 1] }; }); }
  function dayWords(l, d) { return parts(l, d).reduce(function (a, q) { return a.concat(q.x.w); }, []); }
  function dayGram(l, d) { return parts(l, d).reduce(function (a, q) { return a.concat(q.x.g || []); }, []); }
  function dayTitle(l, d) { var p = l.plan[d - 1]; return (l.full ? 'Bài khóa ' : 'Từ vựng phần ') + (p.length > 1 ? p.slice(0, -1).join(', ') + ' và ' + p[p.length - 1] : p[0]); }
  function exName(l, d) { return l.plan[d - 1].length > 1 ? 'Mỗi ' + (l.full ? 'bài khóa' : 'phần') + ' khoảng 20 câu, 6 vòng ngắn' : 'Khoảng 20 câu, 6 vòng ngắn'; }

  /* ================= HÔM NAY ================= */
  function home() {
    var s = H.S(), c = H.current(), l = H.lesson(c.id), W = dayWords(l, c.d), Gm = dayGram(l, c.d), nx = H.level(l.lv)[l.n], tot = H.level(l.lv).reduce(function (a, x) { return a + x.plan.length; }, 0), now = new Date(), due = dueTest(), wk = [], dow = (now.getDay() + 6) % 7;
    for (var i = 0; i < 7; i++) { var q = new Date(now); q.setDate(now.getDate() - dow + i); wk.push('<div class="' + (s.log[H.today(q)] ? 'ok' : i === dow ? 'now' : '') + '">' + ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'][i] + '<i>' + (s.log[H.today(q)] ? '学' : '') + '</i></div>'); }
    var box = page('hom-nay',
      '<div class="sec-h"><h1 style="font-size:42px">Hôm nay học gì?</h1>' + lvs(s.lv) + '</div>' +
      '<section class="ticket"><div class="t-main"><div class="t-top"><span>Vé học ngày ' + H.dayNo(l.id, c.d) + ' trên ' + tot + ', tuyến HSK ' + l.lv + '</span><span>' + esc(H.me()) + '</span></div>' +
      '<div class="route"><div class="st">Bài ' + l.n + '<small>đang học</small></div><div class="arr">' + dayTitle(l, c.d) + '<i></i></div><div class="st" style="text-align:right">' + (nx ? 'Bài ' + nx.n : 'Hết tuyến') + '<small>' + (nx ? 'ga tiếp theo' : 'HSK ' + l.lv) + '</small></div></div>' +
      '<div class="t-zh k">' + esc(l.zh) + '</div><div class="sub">' + esc(l.vi) + '</div><dl class="t-list">' + (W.length ? '<dt>Từ mới</dt><dd><span class="k">' + W.map(esc).join('　') + '</span></dd>' : '') + (Gm.length ? '<dt>Ngữ pháp</dt><dd class="mix">' + Gm.map(mix).join('; ') + '</dd>' : '') + '<dt>Bài tập</dt><dd>' + exName(l, c.d) + '</dd></dl>' +
      '<div class="acts"><a class="btn" href="#hoc-' + l.id + '-' + c.d + '">' + (s.step[H.dayKey(l.id, c.d)] ? 'Học tiếp' : 'Bắt đầu học') + '</a><a class="link" href="#lo-trinh">Chọn ngày khác</a></div></div>' +
      '<div class="t-stub"><div class="stat"><div><span class="big num">' + H.streak() + '</span><br>ngày liên tiếp</div><div><span class="big num">' + Object.keys(s.done).length + '</span><br>ngày học đã xong</div></div><div><p style="font-weight:700;margin-bottom:8px">Tuần này</p><div class="week">' + wk.join('') + '</div></div><p class="sub" style="font-size:14px">Học hoặc chơi mỗi ngày để được đóng dấu.</p></div></section>' +
      (due ? '<section class="due"><div><h2>' + due.t + '</h2><p>' + due.d + '</p></div><a class="btn alt" href="' + due.href + '">Làm bài kiểm tra</a></section>' : '') +
      '<section class="sec"><div class="sec-h"><h2>Chơi một ván</h2><a class="link" href="#tro-choi">Xem cả ' + H.G.list.length + ' trò</a></div>' + H.G.covers(l.id, H.G.today(), 'g3') + '</section>' +
      '<section class="sec"><div class="sec-h"><h2>Luyện riêng từng kỹ năng</h2></div><div class="sk3"><a href="#luyen-nghe"><b>Nghe</b><span class="k">听</span><span class="sub">Nghe trước, mở chữ sau</span></a><a href="#luyen-doc"><b>Đọc</b><span class="k">读</span><span class="sub">Chạm vào từ để xem nghĩa</span></a><a href="#luyen-viet"><b>Viết</b><span class="k">写</span><span class="sub">Gõ từ, gõ câu, sắp xếp câu</span></a></div></section>');
    $$('[data-lv]', box).forEach(function (b) { b.onclick = function () { H.S().lv = +b.dataset.lv; H.save(); home(); }; });
  }

  /* ================= LỘ TRÌNH ================= */
  function road() {
    var s = H.S(), cur = H.current(), L = H.level(s.lv), tot = 0, dn = 0; L.forEach(function (l) { tot += l.plan.length; dn += H.lessonDone(l); }); var cl = H.lesson(cur.id);
    var box = page('lo-trinh', '<div class="sec-h"><h1 style="font-size:42px">Lộ trình</h1>' + lvs(s.lv) + '</div>' +
      '<div class="nowb"><div><b>' + (cur.all ? 'Bạn đã học hết HSK ' + s.lv : (dn ? 'Học tiếp ngày ' : 'Bắt đầu từ ngày ') + H.dayNo(cur.id, cur.d)) + '</b><span>Bài ' + cl.n + ', ' + dayTitle(cl, cur.d).toLowerCase() + '. Đã xong ' + dn + ' trên ' + tot + ' ngày.</span><div class="rn-bar"><i style="width:' + dn / tot * 100 + '%"></i></div></div><a class="btn" href="#hoc-' + cur.id + '-' + cur.d + '">' + (dn ? 'Học tiếp' : 'Bắt đầu') + '</a></div><div class="line">' +
      L.map(function (l) {
        var k = H.lessonDone(l), all = k === l.plan.length, me = l.id === cur.id && !cur.all;
        return '<section class="sta' + (all ? ' done' : '') + (me ? ' cur' : '') + '" id="s-' + l.id + '"><span class="dot">' + l.n + '</span><div class="ls">' + (l.img ? '<img src="' + l.img + '" alt="" loading="lazy">' : '<span class="lsx k">' + l.zh.replace(/[^\u4e00-\u9fff]/g, '').slice(0, 2) + '</span>') + '<div class="lsb"><h2 class="k">' + esc(l.zh) + '</h2><p class="sub">' + esc(l.vi) + (l.full ? '' : '. Bài này mới có từ vựng và bài tập') + '</p><div class="dys">' +
          l.plan.map(function (_, i) { i++; var ok = s.done[H.dayKey(l.id, i)], now = me && cur.d === i, g = dayGram(l, i); return '<a class="dy' + (ok ? ' ok' : now ? ' on' : '') + '" href="#hoc-' + l.id + '-' + i + '"><span class="dy1"><b>Ngày ' + H.dayNo(l.id, i) + '</b><i>' + (ok ? 'Đã xong' : now ? (dn ? 'Học tiếp' : 'Bắt đầu') : 'Học') + '</i></span><span>' + dayTitle(l, i) + ', ' + dayWords(l, i).length + ' từ mới</span>' + (g.length ? '<span class="sub mix">' + g.slice(0, 2).map(mix).join('; ') + (g.length > 2 ? '…' : '') + '</span>' : '') + '</a>'; }).join('') + '</div><a class="link" href="#bai-tap-' + l.id + '">Phiếu bài tập của bài này</a></div></div></section>' + station(l, s);
      }).join('') + '</div>');
    $$('[data-lv]', box).forEach(function (b) { b.onclick = function () { H.S().lv = +b.dataset.lv; H.save(); road(); }; });
  }
  function station(l, s) { var g = groups(l.lv).filter(function (g) { return g.last === l.id; })[0]; if (!g) return ''; var t = lastOf(g.key); return '<section class="sta kt' + (t ? ' done' : '') + '"><span class="dot"></span><a href="#kiem-tra-' + g.key + '"><span><b>Trạm kiểm tra 15 phút</b><br><span class="vt">' + g.name + '</span></span><span class="pr">' + (t ? String(t.sc).replace('.', ',') + ' điểm' : 'Chưa làm') + '</span></a></section>'; }

  /* ================= HỌC MỘT NGÀY ================= */
  function study(id, d) {
    var l = H.lesson(id); if (!l || !l.plan[d - 1]) { location.hash = '#lo-trinh'; return; }
    var key = H.dayKey(id, d), s = H.S(), got = s.step[key] || {}, st = [], at = 0;
    parts(l, d).forEach(function (q) { var nm = (l.full ? 'Bài khóa ' : 'Phần ') + q.p, v = window.HSK_VIDEOS[id + '/' + q.p]; if (v) st.push([q.p, 'video', 'Xem video', nm]); if (q.x.w.length) st.push([q.p, 'tu', 'Từ vựng', nm, q.x.w.length + ' từ']); if (q.x.k === 'text') st.push([q.p, 'khoa', 'Nghe bài khóa', nm]); if ((q.x.g && q.x.g.length) || (l.full && l.lv === 1 && q.x.w.length)) st.push([q.p, 'phap', l.lv === 1 ? 'Cách dùng từ' : 'Ngữ pháp', nm]); st.push([q.p, 'tap', 'Bài tập', nm, '20 câu']); });
    var k = function (x) { return x[0] + x[1]; }; for (var i = 0; i < st.length; i++) if (!got[k(st[i])]) { at = i; break; }
    page('lo-trinh', '<a class="crumb" href="#lo-trinh">' + H.ic.back + 'Lộ trình HSK ' + l.lv + '</a><div class="hoc"><aside class="muc"></aside><div><div id="st"></div><div class="foot"></div></div></div>'); var body = $('#st'), side = $('.muc');
    loading(body);
    H.load(id).then(function (L) {
      function menu() {
        var n = st.filter(function (x) { return got[k(x)]; }).length, h = '<div class="muc-h"><b>Ngày ' + H.dayNo(id, d) + '</b><span class="k">' + esc(l.zh) + '</span><div class="rn-bar"><i style="width:' + n / st.length * 100 + '%"></i></div><span class="sub">Xong ' + n + ' trên ' + st.length + ' bước</span></div>', last = '';
        st.forEach(function (x, i) { if (x[3] !== last) { h += (last ? '</div>' : '') + '<div class="mg"><h3>' + x[3] + '</h3>'; last = x[3]; } h += '<button data-i="' + i + '" class="' + (i === at ? 'on ' : '') + (got[k(x)] ? 'ok' : '') + '"' + (i === at ? ' aria-current="step"' : '') + '><i>' + (got[k(x)] ? '✓' : '') + '</i>' + x[2] + (x[4] ? '<small>' + x[4] + '</small>' : '') + '</button>'; }); side.innerHTML = h + '</div>';
        var on = $('.on', side); if (on && innerWidth < 901) on.scrollIntoView({ block: 'nearest', inline: 'center' });
      }
      function draw() {
        stop(); menu(); var x = st[at], D = L.days[x[0] - 1], nx = st[at + 1], e = document.createElement('div');
        var todo = x[1] === 'tap' && !got[k(x)];   /* bài tập: làm xong mới được đánh dấu */
        function foot() { $('.foot').innerHTML = (at ? '<button class="btn alt" data-b>Quay lại</button>' : '<span></span>') + '<button class="btn' + (todo ? ' alt' : '') + '" data-n>' + (todo ? (nx ? 'Để sau, sang ' : 'Để sau, kết thúc ngày học') : nx ? 'Tiếp: ' : 'Hoàn thành ngày học') + (nx ? nx[2].toLowerCase() + (nx[3] !== x[3] ? ', ' + nx[3].toLowerCase() : '') : '') + '</button>'; } foot();
        body.innerHTML = '<h1 class="sth">' + x[2] + '<small>' + x[3] + '</small></h1>'; body.appendChild(e);
        if (x[1] === 'tu') vocab(e, D.words); else if (x[1] === 'khoa') { e.className = 'sheet'; H.reader(e, D.text, { title: '', news: D.words.map(function (w) { return w.w; }) }); } else if (x[1] === 'phap') gram(e, D); else if (x[1] === 'tap') { e.className = 'sheet'; daily(e, id, x[0], function () { if (!got[k(x)]) { got[k(x)] = 1; s.step[key] = got; H.xp(5); } todo = false; menu(); foot(); }); }
        else { var v = window.HSK_VIDEOS[id + '/' + x[0]], yt = /(?:v=|youtu\.be\/|embed\/)([\w-]{11})/.exec(v); e.className = 'sheet'; e.innerHTML = yt ? '<iframe style="width:100%;aspect-ratio:16/9;border:0;border-radius:14px" src="https://www.youtube-nocookie.com/embed/' + yt[1] + '" title="Video bài giảng" allowfullscreen></iframe>' : '<a class="btn" target="_blank" rel="noopener" href="' + esc(v) + '">Mở video</a>'; }
      }
      side.onclick = function (e) { var b = e.target.closest('[data-i]'); if (b) { at = +b.dataset.i; draw(); scrollTo(0, 0); } };
      $('.foot').onclick = function (e) {
        if (e.target.closest('[data-b]')) { at--; draw(); scrollTo(0, 0); }
        else if (e.target.closest('[data-n]')) { if (!got[k(st[at])] && st[at][1] !== 'tap') { got[k(st[at])] = 1; s.step[key] = got; H.xp(5); } if (at < st.length - 1) { at++; draw(); scrollTo(0, 0); } else done(); }
      };
      function done() {
        stop(); var first = !s.done[key]; s.done[key] = Date.now(); s.lv = l.lv; s.at[l.lv] = key; if (first) H.xp(20); H.save(); H.sfx('win'); menu(); var n = H.current(l.lv), nl = H.lesson(n.id), end = H.lessonDone(l) === l.plan.length; H.playId = id;
        $('.foot').innerHTML = ''; body.innerHTML = '<div class="sheet end"><span class="seal" style="width:120px;height:120px;font-size:74px;border-width:7px;border-radius:20px">' + l.zh.replace(/[^\u4e00-\u9fff]/g, '')[0] + '</span><h1 style="font-size:40px;margin-top:8px">Xong ngày ' + H.dayNo(id, d) + '</h1><p>' + (n.all ? 'Bạn đã đi hết HSK ' + l.lv + '.' : 'Ngày tiếp theo: bài ' + nl.n + ', ' + dayTitle(nl, n.d).toLowerCase() + '.') + '</p><div class="acts" style="justify-content:center">' + (n.all ? '' : '<a class="btn" href="#hoc-' + n.id + '-' + n.d + '">Học ngày tiếp</a>') + (end ? '<a class="btn alt" href="#bai-tap-' + id + '">Làm phiếu bài tập bài ' + l.n + '</a>' : '') + '<a class="link" href="#lo-trinh">Xem lộ trình</a></div></div><h2 style="font-size:30px;margin:34px 0 16px">Chơi một ván cho nhớ từ</h2>' + H.G.covers(id, H.G.today(), 'g3'); scrollTo(0, 0);
      }
      draw();
    }).catch(function (e) { console.error(e); fail(body, function () { study(id, d); }); });
  }
  /* bài tập của một bài khóa: sáu vòng ngắn, mỗi vòng một kiểu */
  function daily(e, id, d, ok) {
    loading(e); H.bank(id).then(function (b) {
      function of(k) { return b.B[k].filter(function (x) { return x.d === d; }); }
      function go() {
        var key = id + '/' + d, old = H.half(key); if (old) { H.toast('Làm tiếp từ câu ' + (old.i + 1) + '.'); return H.runner(e, old.items, { id: id, more: go, moreText: 'Làm thêm một lượt mới', onDone: ok, keep: key, from: old }); }
        var R = [['Khởi động: nối cặp', H.take(of('cap'), 2)], ['Nhớ từ', H.take(of('tu').concat(of('dien')), 5)], ['Nghe', H.take(of('ngc'), 3)], ['Ngữ pháp', H.take(of('np').concat(of('loi')), 6)], ['Hội thoại và đoạn văn', H.take(of('hoi'), 2).concat(H.take(of('dong'), 1), H.take(of('doan'), 1))], ['Viết', H.take(of('xep'), 2).concat(H.take(of('dich'), 2))]].filter(function (r) { return r[1].length; }), it = [];
        R.forEach(function (r, i) { r[1].forEach(function (x) { it.push(Object.assign({}, x, { R: 'Vòng ' + (i + 1) + ' trên ' + R.length + ': ' + r[0] })); }); });
        if (it.length < 12) it = it.concat(H.take(of('viet').concat(of('tu').filter(function (x) { return !it.some(function (y) { return y.h === x.h; }); })), 14 - it.length)); H.runner(e, it, { id: id, more: go, moreText: 'Làm thêm một lượt mới', onDone: ok, keep: key });
      } go();
    }).catch(function (x) { console.error(x); fail(e, function () { daily(e, id, d, ok); }); });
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
  var LOT = { doan: 3, doc: 10, cap: 4, dong: 5, hoi: 10 };
  function sets(e, id) {
    loading(e); H.bank(id).then(function (b) {
      var S = Object.keys(H.SETS).filter(function (k) { return b.B[k].length; });
      function list() {
        var ok = H.S().ok, hs = H.S().sets; e.className = 'sets'; e.innerHTML = S.map(function (k) { var n = b.B[k].length, c = b.B[k].filter(function (x) { return ok[x.h]; }).length; return '<button class="set" data-s="' + k + '"><b>' + H.SETS[k] + '</b><span class="sub num">' + n + (k === 'doan' ? ' đoạn' : ' câu') + '</span><span class="pg"><span class="rn-bar"><i style="width:' + c / n * 100 + '%"></i></span><span class="num" style="font-weight:700">' + (c === n ? 'Xong' : 'Đúng ' + c) + '</span></span></button>'; }).join('');
        e.onclick = function (ev) { var t = ev.target.closest('[data-s]'); if (t) run(t.dataset.s); };
      }
      function frame(t) { e.onclick = null; e.className = 'sheet'; e.innerHTML = '<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:14px"><h2 style="font-size:28px">' + t + '</h2><button class="link" data-l>Các dạng bài khác</button></div><div></div>'; $('[data-l]', e).onclick = function () { stop(); list(); }; return e.lastChild; }
      function run(k) { var x = frame(H.SETS[k]); (function go() { H.runner(x, H.take(b.B[k], LOT[k] || 20), { id: id, more: b.B[k].length > (LOT[k] || 20) ? go : null }); })(); }
      list();
    }).catch(function (x) { console.error(x); fail(e, function () { sets(e, id); }); });
  }
  function stop() { if (H.stopPage) { H.stopPage(); H.stopPage = null; } H.hush(); }
  function exTabs(k) { return '<div class="tabs">' + [['bai-tap', 'Theo bài'], ['kiem-tra', 'Kiểm tra'], ['on-loi', 'Ôn lỗi sai']].map(function (t) { return '<a href="#' + t[0] + '"' + (t[0] === k ? ' class="on" aria-current="page"' : '') + '>' + t[1] + '</a>'; }).join('') + '</div>'; }
  function exer(id) {
    var l = H.lesson(id), sc = H.S().sets, ph = BT[id].ph; page('bai-tap', '<h1 class="hide">Bài tập</h1>' + exTabs('bai-tap') + picker(id) + (ph.length ? '<h2 style="font-size:30px;margin-bottom:6px">Phiếu bài tập</h2><p class="sub" style="margin-bottom:18px">Phiếu cô soạn và phiếu theo sách bài tập. Làm dở thì lần sau mở ra làm tiếp, nộp xong xem được từng câu sai.</p><div class="phs">' + ph.map(function (p) { var v = sc['ph|' + p[0]]; return '<a class="ph" href="#phieu-' + p[0] + '"><b>' + esc(p[1]) + '</b><span>' + p[2] + ' câu' + (p[3] ? ', có bài nghe' : '') + '</span><i class="' + (v != null ? 'd' : '') + '">' + (v != null ? 'Cao nhất ' + v + '%' : 'Chưa làm') + '</i></a>'; }).join('') + '</div>' : '') + '<h2 style="font-size:30px;margin:' + (ph.length ? 44 : 0) + 'px 0 6px">Luyện theo dạng</h2><p class="sub" style="margin-bottom:18px">Mỗi lần một đợt ngắn. Câu chưa đúng sẽ quay lại ở đợt sau.</p><div id="st"></div>');
    onPick(function (v) { location.hash = '#bai-tap-' + v; }); sets($('#st'), id);
  }
  function sheet(pid) {
    var id = Object.keys(BT).filter(function (k) { return BT[k].ph.some(function (p) { return p[0] === pid; }); })[0]; if (!id || H.lvs().indexOf(+id[0]) < 0) { location.hash = '#bai-tap'; return; } var l = H.lesson(id), t = BT[id].ph.filter(function (p) { return p[0] === pid; })[0];
    page('bai-tap', '<a class="crumb" href="#bai-tap-' + id + '">' + H.ic.back + 'Bài tập HSK ' + l.lv + ', bài ' + l.n + '</a><h1 style="font-size:36px;margin-bottom:18px">' + esc(t[1]) + '</h1><div id="st" class="sheet"></div>'); var e = $('#st'); loading(e);
    H.sheets(id).then(function (A) { H.sheet(e, A.filter(function (s) { return s.id === pid; })[0], { onDone: function (p) { var sc = H.S().sets, k = 'ph|' + pid; if (!(sc[k] >= p)) sc[k] = p; H.save(); } }); }).catch(function (x) { console.error(x); fail(e, function () { sheet(pid); }); });
  }

  /* ================= KIỂM TRA ================= */
  function groups(lv) { var L = H.level(lv), o = []; for (var i = 0; i < L.length; i += 3) { var g = L.slice(i, i + 3); o.push({ key: lv + '-' + (o.length + 1), ids: g.map(function (l) { return l.id; }), name: 'Bài ' + g[0].n + ' đến ' + g[g.length - 1].n, last: g[g.length - 1].id }); } return o; }
  function lastOf(k) { return H.S().tests.filter(function (t) { return t.k === k; }).sort(function (a, b) { return b.sc - a.sc; })[0]; }
  function lessonsDone() { var s = H.S(); return IDX.filter(H.lessonDone).map(function (l) { return l.id; }); }
  /* đến lúc kiểm tra chưa: xong ba bài thì tới trạm, hoặc cứ 5 ngày học thì có một bài riêng */
  function dueTest() {
    var s = H.S(), g = groups(s.lv).filter(function (g) { return !lastOf(g.key) && g.ids.every(function (id) { var l = H.lesson(id); return H.lessonDone(l) === l.plan.length; }); })[0]; if (g) return { href: '#kiem-tra-' + g.key, t: 'Tới trạm kiểm tra rồi', d: 'Bạn đã học xong ' + g.name.toLowerCase() + '. Làm bài 15 phút để xem nhớ được bao nhiêu.' };
    var n = Object.keys(s.done).length, last = s.tests.length ? s.tests[s.tests.length - 1].done || 0 : 0; if (n - last >= 5) return { href: '#kiem-tra-rieng', t: 'Có bài kiểm tra cho riêng bạn', d: 'Lấy từ các bài bạn đã học, ưu tiên từ và ngữ pháp bạn hay sai.' }; return null;
  }
  function tests() {
    var s = H.S(), dn = lessonsDone(), box = page('bai-tap', '<h1 class="hide">Kiểm tra</h1>' + exTabs('kiem-tra') + '<div class="due" style="margin:0 0 30px"><div><h2>Bài kiểm tra riêng của bạn</h2><p>' + (dn.length ? '30 câu trong 15 phút, lấy từ ' + dn.length + ' bài bạn đã học. Chỗ nào bạn hay sai sẽ gặp nhiều hơn. Mỗi lần mở là một đề mới.' : 'Học xong ít nhất một ngày trong lộ trình thì bài này mở ra.') + '</p></div>' + (dn.length ? '<a class="btn" href="#kiem-tra-rieng">Làm bài</a>' : '<a class="btn alt" href="#lo-trinh">Vào lộ trình</a>') + '</div><div class="sec-h"><h2 style="font-size:32px">Kiểm tra theo chặng</h2>' + lvs(s.lv) + '</div><div class="sets">' + groups(s.lv).map(function (g) { var t = lastOf(g.key); return '<a class="set" href="#kiem-tra-' + g.key + '"><b>' + g.name + '</b><span class="sub">30 câu, 15 phút</span><span class="num" style="font-weight:700;min-width:120px">' + (t ? 'Cao nhất ' + String(t.sc).replace('.', ',') : 'Chưa làm') + '</span></a>'; }).join('') + '</div>' + (s.tests.length ? '<h2 style="font-size:32px;margin:40px 0 16px">Các lần đã làm</h2><div class="sets">' + s.tests.slice(-12).reverse().map(function (t) { var d = new Date(t.t); return '<div class="set" style="min-height:58px"><b>' + esc(t.name) + '</b><span class="sub num">' + d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear() + '</span><b class="num">' + String(t.sc).replace('.', ',') + ' điểm</b></div>'; }).join('') + '</div>' : ''));
    $$('[data-lv]', box).forEach(function (b) { b.onclick = function () { s.lv = +b.dataset.lv; H.save(); tests(); }; });
  }
  function test(k) {
    var g, per = k === 'rieng'; if (per) { var d = lessonsDone(); if (!d.length) { location.hash = '#kiem-tra'; return; } var at = H.weak().map(function (q) { return q.id; }); g = { key: 'rieng', name: 'Bài riêng của bạn', ids: d.slice().sort(function (a, b) { return at.indexOf(b) - at.indexOf(a) || IDX.indexOf(H.lesson(b)) - IDX.indexOf(H.lesson(a)); }).slice(0, 6) }; } else { g = groups(+k[0]).filter(function (x) { return x.key === k; })[0]; if (!g) { location.hash = '#kiem-tra'; return; } g.name = 'HSK ' + k[0] + ', ' + g.name.toLowerCase(); }
    var box = page('bai-tap', '<a class="crumb" href="#kiem-tra">' + H.ic.back + 'Kiểm tra</a><h1 style="font-size:36px;margin-bottom:14px">' + esc(g.name) + '</h1><div id="st"></div>'), e = $('#st');
    e.className = 'sheet'; e.innerHTML = '<h2 style="font-size:30px">15 phút, 30 câu</h2><ul class="nt" style="margin:16px 0 24px"><li>Có từ vựng, ngữ pháp, điền từ, đoạn văn, sắp xếp câu, đọc hiểu, gõ chữ và dịch câu.</li><li>Làm câu nào trước cũng được. Đáp án chỉ hiện sau khi nộp.</li><li>Hết giờ bài tự nộp. Rời trang giữa chừng thì bài không được lưu.</li></ul><button class="btn">Bắt đầu tính giờ</button>';
    $('.btn', e).onclick = function () { this.disabled = true; this.textContent = 'Đang ra đề'; H.buildTest(g.ids, per).then(function (it) { e.className = ''; H.exam(e, it, { key: g.key, name: g.name }); }).catch(function (x) { console.error(x); fail(e, function () { test(k); }); }); };
  }
  function fixes() {
    var wk = H.weak().slice(0, 30), e; page('bai-tap', '<h1 class="hide">Ôn lỗi sai</h1>' + exTabs('on-loi') + '<div id="st"></div>'); e = $('#st');
    if (!wk.length) { e.className = 'sheet'; e.innerHTML = '<h2 style="font-size:30px">Chưa có gì phải ôn</h2><p style="margin:10px 0 20px">Khi bạn làm sai từ hay ngữ pháp nào, web sẽ ghi lại và gom vào đây.</p><a class="btn" href="#bai-tap">Làm bài tập</a>'; return; }
    var g = wk.filter(function (q) { return q.t === 'g'; }), w = wk.filter(function (q) { return q.t === 'w'; });
    e.innerHTML = '<div class="sheet"><h2 style="font-size:30px">Những chỗ bạn hay sai</h2>' + (w.length ? '<h3 style="margin:18px 0 12px;font-size:20px">Từ vựng</h3><div style="display:flex;flex-wrap:wrap;gap:16px 12px">' + w.map(function (q) { return '<button class="mj tk" data-zh="' + esc(q.x) + '">' + esc(q.x) + '</button>'; }).join('') + '</div>' : '') + (g.length ? '<h3 style="margin:26px 0 10px;font-size:20px">Ngữ pháp</h3><ul class="nt mix">' + g.map(function (q) { return '<li>' + mix(q.x) + ' <span class="sub">(HSK ' + q.id[0] + ', bài ' + q.id.slice(2) + ')</span></li>'; }).join('') + '</ul>' : '') + '<div class="acts" style="margin-top:26px"><button class="btn" data-go>Ôn 20 câu</button></div></div>';
    $('[data-go]', e).onclick = function () { var ids = wk.map(function (q) { return q.id; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).slice(0, 8); loading(e); Promise.all(ids.map(H.bank)).then(function (bs) { var it = []; wk.forEach(function (q) { var b = bs.filter(function (b) { return b.id === q.id; })[0]; if (!b) return; var p = []; ['tu', 'np', 'dien', 'loi', 'xep', 'viet', 'dich'].forEach(function (k) { b.B[k].forEach(function (x) { if (q.t === 'w' ? x.w === q.x : x.g === q.x) p.push(Object.assign({}, x, { L: q.id })); }); }); it = it.concat(H.shuffle(p).slice(0, Math.max(2, Math.ceil(20 / wk.length)))); }); e.innerHTML = '<div class="sheet"></div>'; H.runner(e.firstChild, H.shuffle(it).slice(0, 20), { more: fixes, moreText: 'Xem lại danh sách' }); }).catch(function (x) { console.error(x); fail(e, fixes); }); };
  }

  /* ================= LUYỆN KỸ NĂNG ================= */
  function skill(k, id) {
    var l = H.lesson(id); if (k === 'doc' && !l.full) { var f = H.level(l.lv).filter(function (x) { return x.full; }); if (f.length && !f.some(function (x) { return x.id === id; })) { H.toast('Bài ' + l.n + ' chưa có bài khóa, mở bài ' + f[f.length - 1].n + ' thay.'); id = f[f.length - 1].id; } }
    var box = page('luyen', '<h1 class="hide">Luyện kỹ năng</h1><div class="tabs" role="tablist">' + [['nghe', 'Nghe'], ['doc', 'Đọc'], ['viet', 'Viết']].map(function (t) { return '<button role="tab" aria-selected="' + (t[0] === k) + '" data-k="' + t[0] + '"' + (t[0] === k ? ' class="on"' : '') + '>' + t[1] + '</button>'; }).join('') + '</div>' + picker(id) + '<div id="st"></div>');
    $$('[data-k]', box).forEach(function (b) { b.onclick = function () { location.hash = '#luyen-' + b.dataset.k + '-' + id; }; }); onPick(function (v) { location.hash = '#luyen-' + k + '-' + v; });
    var e = $('#st'); loading(e);
    H.load(id).then(function (L) { if (k === 'viet') write(e, L, id); else texts(e, L, k); }).catch(function () { fail(e, function () { skill(k, id); }); });
  }
  function texts(e, L, k) {
    var id = L.id, more = [], T = L.days.filter(function (d) { return d.text; }), n = 0;
    function draw() {
      if (!T.length && !more.length) return;
      if (H.stopPage) { H.stopPage(); H.stopPage = null; } e.innerHTML = '<div class="steps">' + T.map(function (_, i) { return '<button data-i="' + i + '" class="' + (i === n ? 'on' : '') + '">Đoạn ' + (i + 1) + '</button>'; }).join('') + more.map(function (g, i) { return '<button data-i="' + (T.length + i) + '" class="' + (T.length + i === n ? 'on' : '') + '">' + esc(g.name) + '</button>'; }).join('') + '</div><div class="sheet"></div>';
      $$('.steps [data-i]', e).forEach(function (b) { b.onclick = function () { n = +b.dataset.i; draw(); }; }); if (n >= T.length) { H.listenSet($('.sheet', e), more[n - T.length]); return; }
      var t = T[n].text; H.reader($('.sheet', e), t, { title: (k === 'nghe' ? 'Nghe đoạn ' : 'Đọc đoạn ') + (n + 1), read: k === 'doc', news: T[n].words.map(function (w) { return w.w; }), onRound: function (r) { if (r === 2) H.xp(3); } });
    } draw(); if (k === 'nghe') H.bank(id).then(function (b) { if (!b.nghe.length || !document.body.contains(e)) return; more = b.nghe; if (!T.length) n = 0; var p = H.stopPage; if (T.length && n < T.length) { var st = $('.steps', e); b.nghe.forEach(function (g, i) { var q = document.createElement('button'); q.textContent = g.name; q.onclick = function () { n = T.length + i; draw(); }; st.appendChild(q); }); } else draw(); }).catch(function () {});
  }
  function write(e, L, id) {
    var M = [['viet', 'Gõ từ'], ['dich', 'Gõ câu'], ['xep', 'Sắp xếp câu'], ['loi', 'Sửa câu sai']], m = 'viet';
    H.bank(id).then(function (b) { M = M.filter(function (x) { return b.B[x[0]].length; }); function draw() { e.innerHTML = '<div class="steps">' + M.map(function (x) { return '<button data-m="' + x[0] + '" class="' + (x[0] === m ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div><div class="sheet"></div>'; var go = function () { H.runner($('.sheet', e), H.take(b.B[m], 15), { id: id, more: b.B[m].length > 15 ? go : null }); }; go(); $$('[data-m]', e).forEach(function (q) { q.onclick = function () { m = q.dataset.m; draw(); }; }); } draw(); }).catch(function (x) { console.error(x); fail(e, function () { write(e, L, id); }); });
  }

  function play() {
    var id = H.current().id, S = [['nho', 'Nhớ chữ và nghĩa', 'g7'], ['nghe', 'Phản xạ và thanh điệu', 'g3'], ['cau', 'Ghép câu và gõ pinyin', 'g3']];
    page('tro-choi', '<div class="pg-h"><h1>Trò chơi</h1><p>' + H.G.list.length + ' trò, mỗi trò luyện một kiểu. Trước khi chơi bạn chọn một bài, trộn vài bài, hoặc lấy từ của nguyên khóa. Kỷ lục được lưu lại.</p></div>' + S.map(function (x) { return '<section class="gsec"><h2>' + x[1] + '</h2>' + H.G.covers(id, H.G.list.filter(function (g) { return g.k === x[0] || (x[0] === 'cau' && g.k === 'go'); }), x[2]) + '</section>'; }).join(''));
  }

  /* ================= TIẾN TRÌNH ================= */
  function prog() {
    var s = H.S(), D = 0, box, wk = Object.keys(s.wk).length, gm = H.G.list.filter(function (g) { return s.best[g.id]; }), ios = /iPhone|iPad/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1), inapp = /Zalo|FBAN|FBAV|Messenger|Instagram|TikTok|Line\//i.test(navigator.userAgent), home1 = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
    Object.keys(s.done).forEach(function () { D++; });
    box = page('', '<div class="pg-h"><h1>Tiến trình của bạn</h1><p>' + (s.t ? 'Lưu lần cuối lúc ' + new Date(s.t).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }) + '.' : 'Chưa có gì để lưu, học một ngày là có.') + ' Web tự lưu sau mỗi câu, bạn không phải bấm gì.</p></div>' +
      (inapp ? '<div class="due" style="margin:0 0 26px"><div><h2>Bạn đang mở trong một ứng dụng khác</h2><p>Tiến trình ở đây tách riêng với Chrome hoặc Safari. Bấm dấu ba chấm, chọn mở bằng trình duyệt rồi học ở đó cho khỏi lạc.</p></div></div>' : '') +
      '<div class="pgr">' + H.lvs().map(function (v) { var n = 0, t = 0; H.level(v).forEach(function (l) { t += l.plan.length; n += H.lessonDone(l); }); return '<div><b>HSK ' + v + '</b><div class="rn-bar"><i style="width:' + n / t * 100 + '%"></i></div><span class="num">' + n + '/' + t + ' ngày</span></div>'; }).join('') + '</div>' +
      '<dl class="pgd"><div><dt>Ngày liên tiếp</dt><dd class="num">' + H.streak() + '</dd></div><div><dt>Điểm</dt><dd class="num">' + s.xp + '</dd></div><div><dt>Bài kiểm tra đã làm</dt><dd class="num">' + s.tests.length + '</dd></div><div><dt>Từ và ngữ pháp đã luyện</dt><dd class="num">' + wk + '</dd></div><div><dt>Trò đã chơi</dt><dd class="num">' + gm.length + '/' + H.G.list.length + '</dd></div></dl>' +
      (gm.length ? '<section class="gsec"><h2>Kỷ lục trò chơi</h2><ul class="bestl">' + gm.map(function (g) { return '<li><a href="#choi-' + g.id + '">' + g.name + '</a><b class="num">' + s.best[g.id] + '</b></li>'; }).join('') + '</ul></section>' : '') +
      '<section class="gsec"><h2>Mang sang máy khác</h2><p>Lưu tiến trình thành một file, gửi file đó sang máy kia rồi mở lại ở trang này. Hai bên được gộp lại, không mất phần nào.</p><div class="acts" style="margin-top:16px"><button class="btn" data-out-f>Lưu thành file</button><button class="btn alt" data-in-f>Mở file đã lưu</button><input type="file" accept=".json,application/json" hidden></div></section>' +
      (home1 ? '' : '<section class="gsec"><h2>Giữ tiến trình lâu dài</h2><p>' + (ios ? 'Trên iPhone và iPad, Safari có thể xóa dữ liệu của web nếu hơn một tuần bạn không mở. Bấm nút Chia sẻ, chọn <b>Thêm vào MH chính</b>, rồi luôn học từ biểu tượng đó. Nếu đã học ở Safari, lưu thành file trước rồi mở lại trong biểu tượng mới.' : 'Dùng cùng một trình duyệt, không dùng chế độ ẩn danh. Xóa dữ liệu trình duyệt thì tiến trình mất theo, nên thỉnh thoảng lưu một file dự phòng.') + '</p></section>'));
    var f = $('input[type=file]', box); $('[data-in-f]', box).onclick = function () { f.click(); }; $('[data-out-f]', box).onclick = H.exportFile;
    f.onchange = function () { var x = f.files[0]; if (!x) return; x.text().then(function (t) { if (!H.importText(t)) return H.toast('File này không phải tiến trình của web Tự học HSK.'); prog(); H.toast('Đã gộp tiến trình từ file.'); }).catch(function () { H.toast('Không đọc được file này.'); }); f.value = ''; };
  }

  /* ================= ĐĂNG NHẬP ================= */
  function gate() {
    app.innerHTML = '<div class="gate"><div class="g-l"><div class="brand"><span class="mj r k">中</span>Tự học HSK</div><div><h1>Mỗi ngày một chặng, đi hết quyển sách</h1><p style="margin-top:16px;font-size:18px;max-width:44ch">Lộ trình từng ngày theo giáo trình New HSK 3.0, có trò chơi để nhớ từ và bài tập biết đúng sai ngay.</p></div><div class="g-t" aria-hidden="true"><span class="mj r k">天</span><span class="mj k">天</span><span class="mj g k">向</span><span class="mj b k">上</span></div></div><div class="g-r"><form><h2>Vào học</h2><p>Nhập mã học sinh giáo viên đã cấp cho bạn.</p><label for="ma" style="font-weight:700">Mã học sinh</label><input id="ma" autocomplete="username" autocapitalize="characters" spellcheck="false"><div class="err" role="alert"></div><button class="btn">Vào học</button><p class="sub" style="font-size:14.5px">Quên mã thì hỏi lại giáo viên của bạn.</p>' + (H.live ? '' : '<p class="sub" style="font-size:14.5px">Bản xem thử: chưa kiểm tra mã, nhập mã nào cũng vào được.</p>') + '</form></div></div>';
    $('form').onsubmit = function (e) { e.preventDefault(); var v = $('#ma').value.trim().toUpperCase(); if (!v) { $('.err').textContent = 'Bạn chưa nhập mã.'; $('#ma').focus(); return; } var b = $('form .btn'), er = $('.err'); b.disabled = true; b.textContent = 'Đang kiểm tra mã'; er.textContent = ''; H.signIn(v).then(function (r) { if (r.ok) { if (location.hash === '#hom-nay') render(); else location.hash = '#hom-nay'; return; } b.disabled = false; b.textContent = 'Vào học'; er.textContent = r.error === 'auth' ? 'Mã này không đúng hoặc đã bị khóa. Kiểm tra lại hoặc hỏi giáo viên.' : r.error === 'locked' ? 'Có quá nhiều lần nhập sai. Chờ 10 phút rồi thử lại.' : 'Chưa kết nối được. Kiểm tra mạng rồi thử lại.'; }); }; if (H.note) { $('.err').textContent = H.note; H.note = ''; }
  }

  function render() {
    H.G.quit(); H.hideTip(); if (H.stopPage) { H.stopPage(); H.stopPage = null; }
    if (!H.session()) { if (!H.open) return gate(); H.login('KHACH'); }
    var h = location.hash.slice(1), m, c = H.current().id;
    document.title = 'Tự học HSK'; scrollTo(0, 0); H.visit();
    if ((m = /-(\d)-\d+/.exec(h)) && !/^(phieu|nghe)/.test(h) && H.lvs().indexOf(+m[1]) < 0) { H.toast('Mã của bạn chưa mở HSK ' + m[1] + '.'); location.hash = '#hom-nay'; return; }
    if ((m = /^choi-(.+)$/.exec(h))) { if (!$('.top')) play(); H.G.open(m[1], H.playId); H.playId = null; return; }
    if ((m = /^hoc-(\d-\d+)-(\d+)$/.exec(h))) return study(m[1], +m[2]);
    if ((m = /^luyen(?:-(nghe|doc|viet))?(?:-(\d-\d+))?$/.exec(h))) return skill(m[1] || 'nghe', H.lesson(m[2]) ? m[2] : c);
    if ((m = /^phieu-([\w-]+)$/.exec(h))) return sheet(m[1]);
    if (h === 'kiem-tra') return tests(); if (h === 'on-loi') return fixes(); if ((m = /^kiem-tra-(rieng|\d-\d+)$/.exec(h))) return test(m[1]);
    if ((m = /^bai-tap(?:-(\d-\d+))?$/.exec(h))) return exer(H.lesson(m[1]) ? m[1] : c);
    if (h === 'tro-choi') return play(); if (h === 'lo-trinh') return road(); if (h === 'tien-trinh') return prog(); home();
  }
  H.render = render; addEventListener('hashchange', render); H.resume(); render();
})();
