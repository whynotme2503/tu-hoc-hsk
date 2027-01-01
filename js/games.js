/* Ba trò chơi: Mạt chược từ vựng, Đèn trời, Rắn ghép câu */
(function () {
  'use strict';
  var H = window.H, $ = H.$, $$ = H.$$, esc = H.esc, G = H.G = {};
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  G.list = [
    { id: 'mat-chuoc', name: 'Mạt chược từ vựng', cls: 'm', desc: 'Gỡ hết chồng bài bằng cách ghép chữ Hán với nghĩa. Ghép liên tiếp để nhân điểm.' },
    { id: 'den-troi', name: 'Đèn trời', cls: 'd', desc: 'Nghe từ, chạm đúng chiếc đèn trước khi nó bay mất. Một ván 20 đèn.' },
    { id: 'tau', name: 'Tàu cao tốc', cls: 't', desc: 'Lái tàu vào đúng đường ray có chữ cần tìm, qua 20 cổng là về ga.' },
    { id: 'quan-mi', name: 'Quán mì đêm', cls: 'q', desc: 'Khách gọi món bằng chữ Hán, gõ pinyin để bưng mì ra trước khi khách bỏ đi.' },
    { id: 'thap', name: 'Xây tháp chữ', cls: 'x', desc: 'Chọn đúng chữ, rồi thả khối thật chuẩn để tháp cao lên.' },
    { id: 'ran', name: 'Rắn ghép câu', cls: 's', desc: 'Ăn từng từ đúng thứ tự, thân rắn dài ra thành một câu.' }];
  ['mat-chuoc:nho', 'den-troi:nghe', 'tau:nho', 'quan-mi:go', 'thap:nho', 'ran:cau'].forEach(function (x) { x = x.split(':'); G.list.filter(function (g) { return g.id === x[0]; })[0].k = x[1]; });
  var ART = {};
  G.add = function (g, how, art) { G.list.push(g); HOW[g.id] = how; CLS[g.id] = g.cls; ART[g.id] = art; };
  function art(id, ws) {
    ws = ws.filter(function (w) { return w.w.length < 3; }); var c = function (i) { return ws[i % ws.length]; }; if (ART[id]) return ART[id](c);
    if (id === 'mat-chuoc') { var p = [[6, 15, -7, 0, 'r'], [25, 8, 4, 1], [44, 17, -3, 1, 'g'], [63, 7, 6, 2], [80, 19, -5, 2, 'b'], [15, 40, 8, 3], [35, 37, -6, 3, 'r'], [72, 41, 3, 4, 'g']]; return '<div class="art" aria-hidden="true">' + p.map(function (q, i) { var zh = q[4]; return '<span class="mj ' + (zh || '') + '" style="left:' + q[0] + '%;top:' + q[1] + '%;transform:rotate(' + q[2] + 'deg)">' + (zh ? '<span class="k" style="font-size:' + (c(q[3]).w.length > 1 ? 38 : 60) + 'px">' + esc(c(q[3]).w) + '</span>' : '<span class="vi">' + esc(H.shortVi(c(q[3]).vi)) + '</span>') + '</span>'; }).join('') + '</div>'; }
    if (id === 'den-troi') return '<div class="art" aria-hidden="true">' + [[44, 12], [58, 5], [72, 14], [85, 4], [31, 3]].map(function (q, i) { return '<span class="lan" style="left:' + q[0] + '%;top:' + q[1] + '%;transform:scale(' + (1 - i % 3 * .17) + ')">' + esc(c(i + 1).w[0]) + '</span>'; }).join('') + '</div>';
    if (id === 'tau') return '<div class="art" aria-hidden="true"><svg viewBox="0 0 400 232" preserveAspectRatio="xMidYMin slice" style="width:100%;height:100%"><path d="M0 96 Q60 50 120 84 T240 76 T400 92 V232 H0Z" fill="#2F8A6B"/><path d="M188 92 L60 232 H340 L212 92Z" fill="#0E3B32"/><path d="M194 92 L146 232 M206 92 L254 232 M189 92 L66 232 M211 92 L334 232" stroke="#FBE5E8" stroke-width="3" fill="none"/></svg>' + [0, 1, 2].map(function (i) { return '<span class="seg' + (i === 1 ? ' fd' : '') + '" style="left:' + (26 + i * 17) + '%;top:20%">' + esc(c(i + 2).w[0]) + '</span>'; }).join('') + '</div>';
    if (id === 'quan-mi') return '<div class="art" aria-hidden="true"><svg viewBox="0 0 400 232" preserveAspectRatio="xMidYMin slice" style="width:100%;height:100%">' + [[70, '#F4E24B'], [200, '#8FD0B5'], [330, '#F3A6BC']].map(function (q) { return '<circle cx="' + q[0] + '" cy="88" r="30" fill="#F6CDA4"/><path d="M' + (q[0] - 31) + ' 84a31 31 0 0 1 62 0q-31-16-62 0z" fill="#2A1A14"/><circle cx="' + (q[0] - 10) + '" cy="92" r="3"/><circle cx="' + (q[0] + 10) + '" cy="92" r="3"/><path d="M' + (q[0] - 34) + ' 132q34-24 68 0z" fill="' + q[1] + '"/>'; }).join('') + '<rect y="128" width="400" height="104" fill="#7E2335"/></svg>' + [0, 1, 2].map(function (i) { return '<span class="seg" style="left:' + (12 + i * 32) + '%;top:4%;width:auto;min-width:44px;height:34px;padding:0 8px;font-size:21px;background:var(--tile);color:var(--ink)">' + esc(c(i + 3).w) + '</span>'; }).join('') + '</div>';
    if (id === 'thap') return '<div class="art" aria-hidden="true">' + [[62, 6, 'fd'], [59, 29, ''], [61, 52, 'hd'], [58, 75, '']].map(function (q, i) { return '<span class="seg ' + q[2] + '" style="left:' + q[0] + '%;top:' + q[1] + '%;width:104px;height:50px;border-radius:8px">' + esc(c(i).w) + '</span>'; }).join('') + '</div>';
    return '<div class="art" aria-hidden="true">' + [['我', 6, 9], ['爱', 21, 9], ['学', 36, 9], ['：', 51, 9, 'hd'], ['汉', 80, 9, 'fd']].map(function (q) { return '<span class="seg ' + (q[3] || '') + '" style="left:' + q[1] + '%;top:' + q[2] + '%">' + q[0] + '</span>'; }).join('') + '</div>';
  }
  G.covers = function (id, L, cls) { var ws = H.words(id), b = H.S().best; return '<div class="gcs ' + (cls || '') + '">' + (L || G.list).map(function (g) { return '<a class="gc ' + g.cls + '" href="#choi-' + g.id + '">' + art(g.id, ws) + '<h3>' + g.name + '</h3><p>' + g.desc + '</p><div class="bs">' + (b[g.id] ? 'Kỷ lục của bạn: ' + b[g.id] : 'Chưa chơi ván nào') + '</div></a>'; }).join('') + '</div>'; };

  /* ba trò gợi ý, mỗi ngày đổi một lượt, ưu tiên khác nhóm */
  G.today = function () { var n = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5), f = function (k) { var L = G.list.filter(function (g) { return k.indexOf(g.k) >= 0; }); return L[n % L.length]; }; return [f(['nho']), f(['nghe']), f(['cau', 'go'])]; };

  /* nguồn từ: {t:'bai'|'tron'|'khoa', ids:[...]} */
  function allIds(src) { return src.t === 'khoa' ? H.level(src.lv).map(function (l) { return l.id; }) : src.ids; }
  function pool(src, min) {
    var ids = allIds(src), ws = [], seen = {}, sv = {}, seenPy = {};
    function add(id) { H.shuffle(H.words(id)).forEach(function (w) { var v = H.shortVi(w.vi), z = w.w.replace(/[\/（(、].*$/, ''); if (seen[z] || sv[v] || !H.isZh(z)) return; seen[z] = sv[v] = 1; ws.push({ w: z, py: w.py.replace(/\s*[（(].*$/, ''), vi: w.vi, v: v, au: w.au }); }); }
    ids.forEach(add); ws = H.shuffle(ws); var L = H.level(+ids[0][0]), i = L.findIndex(function (l) { return l.id === ids[0]; });
    for (var k = 1; k < L.length && ws.length < min; k++) { [i - k, i + k].forEach(function (j) { if (L[j] && ids.indexOf(L[j].id) < 0 && ws.length < min) add(L[j].id); }); } return ws;   /* bài ít từ thì mượn thêm bài bên cạnh */
  }
  function loadSents(src, min) { var ids = allIds(src), L = H.level(+ids[0][0]), i = L.findIndex(function (l) { return l.id === ids[0]; }), q = H.shuffle(ids); for (var k = 1; k < L.length; k++) [i - k, i + k].forEach(function (j) { if (L[j] && q.indexOf(L[j].id) < 0) q.push(L[j].id); }); var out = []; return (function go(n) { if ((out.length >= min && n >= Math.min(ids.length, 5)) || n >= q.length || n > 16) return Promise.resolve(H.shuffle(out)); return H.load(q[n]).then(function (d) { out = out.concat(H.shuffle(d.sents).slice(0, 12)); return go(n + 1); }); })(0); }

  var live = null;   /* ván đang chạy: {stop} */
  G.quit = function () { if (live) { live.stop(); live = null; } H.snd.stop(); H.hush(); var g = $('.gm'); if (g) g.remove(); document.body.style.overflow = ''; };
  function shell(cls, hud, body) {
    G.quit(); var el = document.createElement('div'); el.className = 'gm ' + cls; el.innerHTML = '<div class="hud"><button data-exit>' + H.ic.back + 'Thoát</button>' + hud + '<span class="sp"></span><button data-nhac aria-label="Nhạc nền" aria-pressed="' + H.snd.music() + '"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg><span>Nhạc</span></button><button data-mute aria-label="Hiệu ứng tiếng" aria-pressed="' + !H.muted() + '">' + H.ic.say + '<span>Tiếng</span></button></div>' + body;
    document.body.appendChild(el); document.body.style.overflow = 'hidden';
    $('[data-exit]', el).onclick = function () { location.hash = '#tro-choi'; }; $('[data-mute]', el).onclick = function () { H.muted(!H.muted()); this.setAttribute('aria-pressed', !H.muted()); H.sfx('tap'); }; $('[data-nhac]', el).onclick = function () { H.snd.music(!H.snd.music()); this.setAttribute('aria-pressed', H.snd.music()); }; if (G.cur) H.snd.game(G.cur); return el;
  }
  function dialog(el, html) { var o = $('.card-g', el); if (o) o.remove(); var d = document.createElement('div'); d.className = 'card-g'; d.innerHTML = '<div role="dialog" aria-modal="true">' + html + '</div>'; el.appendChild(d); var b = $('.btn', d); if (b) b.focus({ preventScroll: true }); return d; }
  function sourceBox(src) {
    var b = function (v, t) { return '<button data-src="' + v + '"' + (src.t === v ? ' class="on"' : '') + '>' + t + '</button>'; }, lv = src.lv || +src.ids[0][0], h = '<label>Lấy từ ở đâu</label><div class="seg2">' + b('bai', 'Một bài') + b('tron', 'Trộn nhiều bài') + b('khoa', 'Nguyên khóa') + '</div>';
    h += '<div class="seg2" style="margin-top:10px">' + H.lvs().map(function (v) { return '<button data-sl="' + v + '"' + (v === lv ? ' class="on"' : '') + '>HSK ' + v + '</button>'; }).join('') + '</div>';
    if (src.t === 'bai') h += '<select id="g-ls" aria-label="Chọn bài" style="margin-top:10px">' + H.level(lv).map(function (l) { return '<option value="' + l.id + '"' + (l.id === src.ids[0] ? ' selected' : '') + '>Bài ' + l.n + ': ' + esc(l.zh) + '</option>'; }).join('') + '</select>';
    if (src.t === 'tron') h += '<div class="chips" role="group" aria-label="Chọn các bài">' + H.level(lv).map(function (l) { var o = src.ids.indexOf(l.id) >= 0; return '<button data-c="' + l.id + '" aria-pressed="' + o + '"' + (o ? ' class="on"' : '') + '>' + l.n + '</button>'; }).join('') + '</div>';
    var n = allIds(src).reduce(function (a, id) { return a + H.words(id).length; }, 0); return h + '<p class="sub" style="margin-top:8px">' + (src.t === 'tron' && src.ids.length < 2 ? 'Bấm vào số bài để chọn thêm.' : 'Có ' + n + ' từ. Mỗi ván bốc ngẫu nhiên.') + '</p>';
  }
  function result(el, game, score, line, miss, again) {
    H.snd.rest(); H.did(); var s = H.S(), old = s.best[game] || 0, rec = score > old; if (rec) s.best[game] = score; s.played = H.today(); H.xp(Math.min(60, 10 + Math.round(score / 100))); H.sfx('win');
    var seen = {}; miss = miss.filter(function (m) { if (seen[m.w]) return false; return seen[m.w] = 1; });
    var d = dialog(el, '<h2>' + (rec && old ? 'Kỷ lục mới!' : 'Hết ván') + '</h2><div class="big num">' + score + '</div><p>' + line + (old ? ' Kỷ lục trước: ' + old + '.' : '') + '</p>' + (miss.length ? '<label>Cần xem lại</label><div class="miss">' + miss.map(function (m, i) { return '<button data-m="' + i + '"><span class="k">' + esc(m.w) + '</span><span>' + esc(m.py) + ', ' + esc(m.vi) + '</span></button>'; }).join('') + '</div>' : '<br>') + '<div class="acts"><button class="btn" data-again>Chơi ván nữa</button><a class="link" href="#tro-choi">Về trang trò chơi</a></div>');
    $('[data-again]', d).onclick = again; $$('[data-m]', d).forEach(function (b) { b.onclick = function () { var m = miss[+b.dataset.m]; H.say(m.w, m.au); }; });
  }
  var HOW = { 'mat-chuoc': ['Chỉ lấy được quân sáng: không bị đè và có một bên trống.', 'Ghép chữ Hán với nghĩa của nó, hai quân sẽ biến mất.', 'Ghép nhanh liên tiếp để nhân điểm. Ghép sai thì mất chuỗi.'],
    'den-troi': ['Nghe từ rồi chạm vào đúng chiếc đèn.', 'Một ván có 20 đèn, đủ 20 là xong.', 'Có 5 mạng. Chạm sai hoặc để đèn bay mất thì trừ một.'],
    ran: ['Nhìn câu tiếng Việt và pinyin, ăn các từ đúng thứ tự.', 'Dùng phím mũi tên, hoặc vuốt màn hình.', 'Một ván 8 câu, có 5 mạng.'],
    tau: ['Nhìn nghĩa ở dưới, lái tàu vào đường ray có chữ đúng.', 'Dùng phím trái, phải, hoặc chạm vào đường ray.', 'Qua 20 cổng là về ga. Có 5 mạng.'],
    'quan-mi': ['Khách gọi món bằng chữ Hán. Gõ pinyin không dấu của chữ đó.', 'Gõ đúng là mì tự bưng ra, không cần bấm Enter.', 'Phục vụ 20 khách là đóng quán. Khách chờ lâu quá sẽ bỏ đi.'],
    thap: ['Chọn chữ đúng với nghĩa, khối chữ sẽ đu đưa trên cao.', 'Bấm phím cách hoặc chạm màn hình để thả.', 'Thả lệch thì khối bị cắt bớt. Xây đủ 15 tầng là xong.'] };
  var CLS = { 'mat-chuoc': 'mah', 'den-troi': 'den', ran: 'ran', tau: 'tau', 'quan-mi': 'quan', thap: 'thap' }, SP = { cham: .52, vua: .38, nhanh: .26 }, spd = 'cham';
  G.open = function (game, id) {
    var g = G.list.filter(function (x) { return x.id === game; })[0]; if (!g) { location.hash = '#tro-choi'; return; }
    G.cur = game; var S = H.S(), src = S.src && !id ? S.src : { t: 'bai', ids: [id || H.current().id] }, mode = 'nghe', el = shell(CLS[game], '', '<div class="stage"></div>');
    if (!src.ids || !src.ids.length || !H.lesson(src.ids[0]) || H.lvs().indexOf(src.lv || +src.ids[0][0]) < 0) src = { t: 'bai', ids: [H.current().id] }; src = { t: src.t, ids: src.ids.slice(), lv: src.lv || +src.ids[0][0] };
    var d = dialog(el, '<h2>' + g.name + '</h2><ul>' + HOW[game].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul><div id="g-src"></div>' + (game === 'den-troi' ? '<label>Cách chơi</label><div class="seg2"><button class="on" data-m="nghe">Nghe âm</button><button data-m="nghia">Nhìn nghĩa</button></div>' : '') + (game === 'ran' ? '<label>Tốc độ rắn</label><div class="seg2">' + [['cham', 'Chậm'], ['vua', 'Vừa'], ['nhanh', 'Nhanh']].map(function (q) { return '<button data-v="' + q[0] + '"' + (q[0] === spd ? ' class="on"' : '') + '>' + q[1] + '</button>'; }).join('') + '</div>' : '') + '<div class="acts" style="margin-top:24px"><button class="btn" data-go>Bắt đầu</button></div>'), sb = $('#g-src', d);
    function draw() { sb.innerHTML = sourceBox(src); $('[data-go]', d).disabled = src.t === 'tron' && !src.ids.length; } draw();
    sb.onclick = function (e) {
      var a = e.target.closest('[data-src]'), l = e.target.closest('[data-sl]'), c = e.target.closest('[data-c]');
      if (a) { src.t = a.dataset.src; if (src.t === 'bai') src.ids = [src.ids[0] || H.current(src.lv).id]; draw(); } if (l) { src.lv = +l.dataset.sl; src.ids = [H.current(src.lv).id]; draw(); }
      if (c) { var i = src.ids.indexOf(c.dataset.c); if (i < 0) src.ids.push(c.dataset.c); else if (src.ids.length > 1) src.ids.splice(i, 1); draw(); }
    };
    sb.onchange = function (e) { if (e.target.id === 'g-ls') { src.ids = [e.target.value]; draw(); } };
    function seg(attr, f) { $$('[' + attr + ']', d).forEach(function (b) { b.onclick = function () { f(b); $$('[' + attr + ']', d).forEach(function (c) { c.classList.toggle('on', c === b); }); }; }); } seg('data-m', function (b) { mode = b.dataset.m; }); seg('data-v', function (b) { spd = b.dataset.v; });
    $('[data-go]', d).onclick = function () {
      S.src = src; H.save(); H.sfx('tap');
      if (game === 'mat-chuoc') mahjong(src); else if (game === 'den-troi') lantern(src, mode); else if (game === 'ran' || g.sents) { this.disabled = true; this.textContent = 'Đang xếp câu'; loadSents(src, 12).then(function (s) { if (g.sents) G.more[game](src, s); else snake(src, s); }).catch(function () { H.toast('Chưa tải được câu của bài này. Kiểm tra mạng rồi thử lại.'); G.open(game); }); } else G.more[game](src);
    };
  };
  G.more = {}; G.kit = { shell: shell, pool: pool, result: result, calm: calm, set: function (l) { live = l; G.live = l; } };

  /* ================= MẠT CHƯỢC ================= */
  function mahjong(id) {
    var wide = innerWidth > innerHeight * 1.05, P = [], x, y;
    if (wide) { for (y = 0; y < 4; y++) for (x = 0; x < 7; x++) P.push([x * 2, y * 2, 0]); for (y = 0; y < 2; y++) for (x = 0; x < 4; x++) P.push([x * 2 + 3, y * 2 + 2, 1]); }
    else { for (y = 0; y < 5; y++) for (x = 0; x < 5; x++) P.push([x * 2, y * 2, 0]); for (y = 0; y < 3; y++) for (x = 0; x < 3; x++) P.push([x * 2 + 2, y * 2 + 2, 1]); P.push([3, 4, 2], [5, 4, 2]); }
    var need = P.length / 2, ws = H.shuffle(pool(id, need).slice(0, need)), T, sel = -1, score = 0, combo = 0, until = 0, t0 = Date.now(), miss = [], over = false, left = P.length, raf = 0, busy = 0;
    function free(i, on) { if (!on[i]) return false; var p = P[i], l = false, r = false; for (var j = 0; j < P.length; j++) { if (!on[j] || j === i) continue; var q = P[j], dx = q[0] - p[0], dy = Math.abs(q[1] - p[1]); if (q[2] === p[2] + 1 && Math.abs(dx) < 2 && dy < 2) return false; if (q[2] === p[2] && dy < 2) { if (dx === -2) l = true; if (dx === 2) r = true; } } return !(l && r); }
    /* chia bài ngược: luôn bốc hai ô đang tự do nên ván nào cũng gỡ được */
    function deal(slots, pairs) { for (var tr = 0; tr < 400; tr++) { var on = P.map(function (_, i) { return slots.indexOf(i) >= 0; }), out = {}, ok = true; for (var k = 0; k < pairs.length; k++) { var f = H.shuffle(slots.filter(function (i) { return free(i, on); })); if (f.length < 2) { ok = false; break; } out[f[0]] = [pairs[k], 0]; out[f[1]] = [pairs[k], 1]; on[f[0]] = on[f[1]] = false; } if (ok) return out; } return null; }
    T = deal(P.map(function (_, i) { return i; }), ws); var on = P.map(function () { return true; });
    var el = shell('mah', '<span class="sc num" id="sc">0</span><span class="cb" id="cb"></span><span class="num" id="lf"></span><button data-hint>Gợi ý</button><button data-mix>Xáo bài</button>', '<div class="cbar"><i></i></div><div class="stage"><div class="board"></div></div>'), bd = $('.board', el), st = $('.stage', el);
    var C = ['', 'color:var(--hot)', 'color:var(--leaf)', 'color:var(--blue)'];
    function draw() {
      bd.innerHTML = P.map(function (p, i) { if (!on[i]) return ''; var w = T[i][0], zh = !T[i][1], n = w.w.length; return '<button class="tile l' + (zh ? Math.min(n, 4) : 1) + (free(i, on) ? '' : ' lock') + (sel === i ? ' sel' : '') + '" data-i="' + i + '" style="left:' + (p[0] * 41 - p[2] * 5) + 'px;top:' + (p[1] * 51 - p[2] * 11) + 'px;z-index:' + (p[2] * 100 + p[1]) + '">' + (zh ? '<span class="k" style="' + C[w.w.charCodeAt(0) % 4] + '">' + esc(w.w) + '</span>' : '<span class="v' + (w.v.length > 13 ? ' lg' : '') + '">' + esc(w.v) + '</span><span class="p">' + esc(w.py.length < 13 ? w.py : '') + '</span>') + '</button>'; }).join('');
      $('#lf', el).textContent = 'Còn ' + left + ' quân';
    }
    function fit() { var W = (wide ? 14 : 10) * 41, Hh = (wide ? 8 : 10) * 51 + 12, s = Math.min((st.clientWidth - 24) / W, (st.clientHeight - 44) / Hh, 1.35); bd.style.width = W + 'px'; bd.style.height = Hh + 'px'; bd.style.transform = 'scale(' + s + ') translate(-50%,-48%)'; }
    function moves() { var f = P.map(function (_, i) { return i; }).filter(function (i) { return free(i, on); }); for (var a = 0; a < f.length; a++) for (var b = a + 1; b < f.length; b++) if (T[f[a]][0] === T[f[b]][0]) return [f[a], f[b]]; return null; }
    function mix(auto) { var sl = P.map(function (_, i) { return i; }).filter(function (i) { return on[i]; }), ps = []; sl.forEach(function (i) { if (ps.indexOf(T[i][0]) < 0) ps.push(T[i][0]); }); var n = deal(sl, H.shuffle(ps)); if (n) Object.keys(n).forEach(function (k) { T[k] = n[k]; }); else { /* thế bài không chia được: trải phẳng lại */ for (var k = 0; k < sl.length; k++) on[sl[k]] = false; var base = (wide ? [0, 1, 5, 6, 7, 8, 12, 13] : [0, 4, 5, 9, 10, 14, 15, 19]).concat(P.map(function (_, i) { return i; })).filter(function (v, i, a) { return a.indexOf(v) === i; }).slice(0, sl.length); base.forEach(function (i) { on[i] = true; }); T = {}; var fl = H.shuffle(ps.concat(ps)), sn = []; fl.forEach(function (w, q) { T[base[q]] = [w, sn.indexOf(w) >= 0 ? 1 : 0]; sn.push(w); }); } sel = -1; draw(); if (auto) H.toast('Hết nước đi nên bài được xáo lại.'); }
    function pop(w) { var o = $('.pop', el); if (o) o.remove(); o = document.createElement('div'); o.className = 'pop'; o.innerHTML = '<span class="k">' + esc(w.w) + '</span>' + esc(w.py) + ', ' + esc(w.v); st.appendChild(o); setTimeout(function () { o.remove(); }, 1700); }
    bd.onclick = function (e) {
      var b = e.target.closest('.tile'); if (!b || over) return; var i = +b.dataset.i; if (!on[i]) return;
      if (b.classList.contains('lock')) { b.classList.remove('bad'); void b.offsetWidth; b.classList.add('bad'); H.sfx('tap'); return; }
      if (sel === i) { sel = -1; H.sfx('tap'); return draw(); }
      if (sel < 0) { sel = i; H.sfx('tap'); if (!T[i][1]) H.say(T[i][0].w, T[i][0].au); return draw(); }
      var a = T[sel], c = T[i];
      if (a[0] === c[0]) { var s0 = sel; combo = Date.now() < until ? combo + 1 : 1; until = Date.now() + 9000; score += 100 * Math.min(combo, 8); H.sfx('ok', combo - 1); [s0, i].forEach(function (q) { on[q] = false; var z = $('[data-i="' + q + '"]', bd); z.classList.add('gone'); }); left -= 2; sel = -1; pop(a[0]); H.say(a[0].w, a[0].au); hud(); busy = setTimeout(function () { if (over) return; draw(); if (!left) end(); else if (!moves()) mix(true); }, calm ? 30 : 330); }
      else { combo = 0; until = 0; H.sfx('no'); miss.push(a[1] ? c[0] : a[0]); [sel, i].forEach(function (q) { $('[data-i="' + q + '"]', bd).classList.add('bad'); }); sel = -1; hud(); setTimeout(function () { if (!over) draw(); }, 340); }
    };
    function hud() { $('#sc', el).textContent = score; $('#cb', el).textContent = combo > 1 ? 'x' + Math.min(combo, 8) : ''; }
    function tick() { if (over) return; var r = Math.max(0, (until - Date.now()) / 9000); $('.cbar i', el).style.width = r * 100 + '%'; if (!r && combo) { combo = 0; hud(); } raf = requestAnimationFrame(tick); }
    $('[data-hint]', el).onclick = function () { var m = moves(); if (!m) return mix(true); score = Math.max(0, score - 50); hud(); m.forEach(function (i) { $('[data-i="' + i + '"]', bd).classList.add('hint'); }); miss.push(T[m[0]][0]); };
    $('[data-mix]', el).onclick = function () { clearTimeout(busy); if (left) mix(); };
    function end() { over = true; var s = Math.round((Date.now() - t0) / 1000), bonus = Math.max(0, 1800 - s * 6); score += bonus; hud(); result(el, 'mat-chuoc', score, 'Gỡ hết bài trong ' + Math.floor(s / 60) + ' phút ' + s % 60 + ' giây, thưởng thời gian ' + bonus + ' điểm.', miss, function () { mahjong(id); }); }
    addEventListener('resize', fit); live = { stop: function () { over = true; cancelAnimationFrame(raf); removeEventListener('resize', fit); }, test: { moves: moves, left: function () { return left; } } }; G.live = live;
    draw(); fit(); tick();
  }

  /* ---- khung canvas ---- */
  function canvas(st, step) {
    var c = document.createElement('canvas'); st.appendChild(c); var x = c.getContext('2d'), v = { c: c, x: x, w: 0, h: 0 }, raf, last = 0, stop = false;
    function size() { var d = Math.min(devicePixelRatio || 1, 2); v.w = st.clientWidth; v.h = st.clientHeight; c.width = v.w * d; c.height = v.h * d; x.setTransform(d, 0, 0, d, 0, 0); if (v.onsize) v.onsize(); }
    function loop(t) { if (stop) return; var dt = Math.min(.05, (t - last) / 1000 || 0); last = t; step(dt, v); raf = requestAnimationFrame(loop); }
    addEventListener('resize', size); size(); v.start = function () { raf = requestAnimationFrame(loop); }; v.stop = function () { stop = true; cancelAnimationFrame(raf); removeEventListener('resize', size); }; return v;
  }
  var K = '"LXGW WenKai Screen","LXGW WenKai","Kaiti SC",KaiTi,serif';
  function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }

  /* ================= ĐÈN TRỜI ================= */
  function lantern(id, mode) {
    var ws = pool(id, 16).slice(0, 30).filter(function (w) { return w.w.length <= 4; }), L = [], sp = [], stars = [], target = null, score = 0, combo = 0, lives = 5, done = 0, GOAL = 20, over = false, miss = [], spawn = 0, showPy = mode === 'nghe' && !H.canSay() && !ws[0].au, T = 0, queue = H.shuffle(ws), flash = 0;
    var el = shell('den', '<span class="sc num" id="sc">0</span><span class="cb" id="cb"></span><span class="num" id="tm"></span><span class="lives" id="lv"></span>', '<div class="stage"></div><div class="ask-b"></div>'), ask = $('.ask-b', el), v;
    for (var i = 0; i < 70; i++) stars.push([Math.random(), Math.random() * .6, Math.random() * 1.5 + .4, Math.random() * 6]);
    function hud() { $('#tm', el).textContent = 'Đèn ' + Math.min(done + 1, GOAL) + '/' + GOAL; $('#sc', el).textContent = score; $('#cb', el).textContent = combo > 1 ? 'x' + Math.min(combo, 8) : ''; $('#lv', el).textContent = '●'.repeat(lives) + '○'.repeat(5 - lives); $('#lv', el).setAttribute('aria-label', 'Còn ' + lives + ' mạng'); }
    function setAsk() { ask.innerHTML = mode === 'nghe' ? '<button class="say" style="width:54px;height:54px;background:var(--hot)" aria-label="Nghe lại">' + H.ic.say + '</button><div><div>Từ nào vừa được đọc?</div>' + (showPy ? '<div class="pyl" style="font-size:21px;text-align:left">' + esc(target.py) + '</div>' : '<button class="link" style="min-height:32px" data-py>Hiện pinyin</button>') + '</div>' : '<b>' + esc(target.v) + '</b>'; var s = $('.say', ask), p = $('[data-py]', ask); if (s) s.onclick = function () { H.say(target.w, target.au); }; if (p) p.onclick = function () { showPy = true; setAsk(); }; }
    function choose() { if (!queue.length) queue = H.shuffle(ws); target = queue.pop(); var f = L.filter(function (l) { return l.w === target && l.st === 0 && l.y > v.h * .45; })[0]; if (!f) add(target); setAsk(); if (mode === 'nghe') H.say(target.w, target.au); }
    function add(w) { var r = Math.max(34, Math.min(52, v.w / 13)), x, tr = 0; do { x = r * 1.3 + Math.random() * (v.w - r * 2.6); tr++; } while (tr < 14 && L.some(function (l) { return l.y > v.h * .72 && Math.abs(l.x0 - x) < r * 2.4; })); L.push({ w: w, x0: x, x: x, y: v.h + r * 1.5 + (w === target ? 0 : Math.random() * 50), r: r, ph: Math.random() * 6, v: .8 + Math.random() * .4, st: 0, a: 1 }); }
    function burst(l, ok) { for (var i = 0; i < (calm ? 0 : ok ? 26 : 8); i++) { var a = Math.random() * 6.283, s = 60 + Math.random() * 210; sp.push({ x: l.x, y: l.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, a: 1, c: ok ? ['#F4E24B', '#FFB45C', '#FF7B9F'][i % 3] : '#9AA7C7' }); } }
    function step(dt) {
      var x = v.x, W = v.w, Hh = v.h; T += dt; if (!over) { spawn -= dt; var spd = 34 + done * 1.9; if (spawn <= 0) { var vis = L.filter(function (l) { return !l.st; }); if (vis.length < (W < 600 ? 5 : 8)) { var c = ws[Math.floor(Math.random() * ws.length)]; if (!vis.some(function (l) { return l.w === c; })) add(c); } spawn = .55; } L.forEach(function (l) { if (!l.st) l.y -= spd * l.v * dt * Math.max(1, Hh / 620); }); }
      var g = x.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, '#0B2447'); g.addColorStop(.6, '#2F3F78'); g.addColorStop(1, '#8D3E6C'); x.fillStyle = g; x.fillRect(0, 0, W, Hh);
      stars.forEach(function (s) { x.globalAlpha = .45 + .4 * Math.sin(T * 1.5 + s[3]); x.fillStyle = '#FFF6D8'; x.fillRect(s[0] * W, s[1] * Hh, s[2], s[2]); }); x.globalAlpha = 1;
      x.fillStyle = '#FBE9B8'; x.beginPath(); x.arc(W * .84, Hh * .17, Math.min(46, W * .07), 0, 7); x.fill();
      roof(x, W, Hh);
      L.forEach(function (l) { if (l.st) { l.a -= dt * (l.st === 1 ? 4 : 1.6); l.y -= (l.st === 1 ? 150 : -40) * dt; } l.x = l.x0 + Math.sin(T * 1.1 + l.ph) * l.r * .35; lamp(x, l); if (!l.st && l.y < -l.r * 1.3) { l.st = 3; l.a = 0; if (l.w === target && !over) lose(target); } });
      L = L.filter(function (l) { return l.a > 0; });
      sp.forEach(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.a -= dt * 1.5; if (p.a > 0) { x.globalAlpha = p.a; x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, 3.2, 0, 7); x.fill(); } }); x.globalAlpha = 1; sp = sp.filter(function (p) { return p.a > 0; });
      if (flash > 0) { x.fillStyle = 'rgba(222,42,100,' + flash * .35 + ')'; x.fillRect(0, 0, W, Hh); flash -= dt * 3; }
    }
    function roof(x, W, Hh) { x.fillStyle = '#1A1B3A'; var u = Math.max(110, W / 7), b = Hh + 2; for (var i = -1; i * u < W + u; i++) { var X = i * u * 1.02, h = 34 + (i * 37 % 29 + 29) % 29; x.fillRect(X + u * .14, b - h, u * .72, h); x.beginPath(); x.moveTo(X, b - h + 4); x.quadraticCurveTo(X + u * .25, b - h - 3, X + u * .38, b - h - 22); x.lineTo(X + u * .62, b - h - 22); x.quadraticCurveTo(X + u * .75, b - h - 3, X + u, b - h + 4); x.fill(); x.fillStyle = '#F3B557'; x.fillRect(X + u * .34, b - h + 12, 9, 11); x.fillRect(X + u * .58, b - h + 12, 9, 11); x.fillStyle = '#1A1B3A'; } }
    function lamp(x, l) {
      var r = l.r, n = l.w.w.length; x.save(); x.globalAlpha = Math.max(0, l.a); x.translate(l.x, l.y); x.rotate(Math.sin(T * 1.1 + l.ph) * .07);
      var gl = x.createRadialGradient(0, 0, r * .3, 0, 0, r * 2.1); gl.addColorStop(0, 'rgba(255,170,80,.45)'); gl.addColorStop(1, 'rgba(255,170,80,0)'); x.fillStyle = gl; x.fillRect(-r * 2.1, -r * 2.1, r * 4.2, r * 4.2);
      var w = r * (n > 2 ? 1.5 : 1.18), g = x.createRadialGradient(0, r * .6, r * .1, 0, 0, r * 1.5); g.addColorStop(0, l.st === 2 ? '#C9CBD8' : '#FFF0B8'); g.addColorStop(.6, l.st === 2 ? '#8F93AD' : '#FBA04E'); g.addColorStop(1, l.st === 2 ? '#62678A' : '#DE4F38'); x.fillStyle = g;
      x.beginPath(); x.moveTo(-w * .72, r * 1.02); x.quadraticCurveTo(-w * 1.18, -r * .1, -w * .78, -r * .92); x.quadraticCurveTo(0, -r * 1.34, w * .78, -r * .92); x.quadraticCurveTo(w * 1.18, -r * .1, w * .72, r * 1.02); x.closePath(); x.fill();
      x.fillStyle = '#7C2A1C'; x.fillRect(-w * .72, r * 1.0, w * 1.44, 4);
      x.fillStyle = '#3B0F08'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = Math.min(r * 1.02, w * 1.82 / n) + 'px ' + K; x.fillText(l.w.w, 0, r * .04); x.restore();
    }
    function lose(w) { lives--; combo = 0; miss.push(w); flash = 1; H.sfx('no'); hud(); if (lives <= 0) end('Hết mạng.'); else if (w === target) { done++; next(); } }
    function next() { if (done >= GOAL) { done = GOAL - 1; hud(); end('Thả xong 20 đèn.'); } else { hud(); choose(); } }
    function end(why) { over = true; setTimeout(function () { if (document.body.contains(el)) result(el, 'den-troi', score, why, miss, function () { lantern(id, mode); }); }, 500); }
    v = canvas($('.stage', el), step);
    v.c.addEventListener('pointerdown', function (e) { if (over || !target) return; var b = v.c.getBoundingClientRect(), X = e.clientX - b.left, Y = e.clientY - b.top, hit = null, D = 1e9; L.forEach(function (l) { if (l.st) return; var dx = Math.abs(l.x - X), dy = Math.abs(l.y - Y); if (dx < l.r * 1.45 && dy < l.r * 1.35 && dx + dy < D) { D = dx + dy; hit = l; } }); if (!hit) return; if (hit.w === target) { hit.st = 1; combo++; score += 50 * Math.min(combo, 8); done++; burst(hit, true); H.sfx('ok', combo - 1); hud(); setTimeout(function () { if (!over) next(); }, 260); target = null; } else { hit.st = 2; burst(hit, false); miss.push(hit.w); lose(null_(target)); } });
    function null_(t) { /* sai: mất mạng nhưng vẫn giữ mục tiêu */ var w = { w: t.w, py: t.py, vi: t.vi, au: t.au }; return w; }
    live = { stop: function () { over = true; v.stop(); }, test: { target: function () { return target; }, lamps: function () { return L; }, score: function () { return score; }, lives: function () { return lives; } } }; G.live = live;
    for (i = 0; i < 4; i++) { add(ws[i]); L[i].y = v.h * (.45 + i * .15); } hud(); choose(); v.start();
  }

  /* ================= RẮN GHÉP CÂU ================= */
  function snake(id, sents) {
    var el = shell('ran', '<span class="sc num" id="sc">0</span><span class="num" id="lf"></span><span class="lives" id="lv"></span>', '<div class="ask-b" style="flex-direction:column;gap:3px"></div><div class="stage"></div><div class="dpad">' + [['', ''], ['U', 'M12 19V5M5 12l7-7 7 7'], ['', ''], ['L', 'M19 12H5M12 5l-7 7 7 7'], ['D', 'M12 5v14M5 12l7 7 7-7'], ['R', 'M5 12h14M12 5l7 7-7 7']].map(function (d) { return d[0] ? '<button data-d="' + d[0] + '" aria-label="' + { U: 'Lên', L: 'Trái', D: 'Xuống', R: 'Phải' }[d[0]] + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="' + d[1] + '"/></svg></button>' : '<span></span>'; }).join('') + '</div>');
    var ask = $('.ask-b', el), v, cw, N, M, ox, oy, body, dir, next, food, si = 0, k = 0, score = 0, lives = 5, acc = 0, hold = 0, over = false, miss = [], T = 0, sp = [], shake = 0, started = false, done = 0;
    sents = sents.slice(0, 8); var iv = SP[spd];
    function hud() { $('#sc', el).textContent = score; $('#lf', el).textContent = 'Câu ' + Math.min(si + 1, sents.length) + '/' + sents.length; $('#lv', el).textContent = '●'.repeat(lives) + '○'.repeat(5 - lives); $('#lv', el).setAttribute('aria-label', 'Còn ' + lives + ' mạng'); }
    function setAsk() { var s = sents[si]; ask.innerHTML = '<b style="text-align:center">' + esc(s.vi) + '</b><div class="pyl">' + esc(s.py) + '</div>'; }
    function grid() { N = v.w < 560 ? 7 : Math.min(13, Math.floor(v.w / 72)); cw = v.w / N; M = Math.floor(v.h / cw); while (M < 7) { N++; cw = Math.min(v.w / N, v.h / 7); M = Math.floor(v.h / cw); } if (cw * M > v.h) cw = v.h / M; cw = Math.min(cw, 86); N = Math.min(13, Math.floor(v.w / cw)); M = Math.min(10, Math.floor(v.h / cw)); ox = (v.w - N * cw) / 2; oy = (v.h - M * cw) / 2; }
    function place() {
      var s = sents[si]; k = 0; var hy = Math.floor(M / 2); body = [{ x: 2, y: hy, t: '' }, { x: 1, y: hy, t: '' }, { x: 0, y: hy, t: '' }]; dir = next = [1, 0]; food = []; acc = 0;
      s.tok.forEach(function (t, i) { var x, y, tr = 0; do { x = Math.floor(Math.random() * N); y = Math.floor(Math.random() * M); tr++; } while (tr < 300 && ((Math.abs(y - hy) < 1 && x < 5) || food.some(function (f) { return Math.abs(f.x - x) < (tr < 150 ? 2 : 1) && Math.abs(f.y - y) < (tr < 150 ? 2 : 1); }))); food.push({ x: x, y: y, t: t, i: i }); }); setAsk(); hud();
    }
    function hurt(w) { lives--; shake = .35; H.sfx('no'); if (w) { var d = window.HSK_DICT[w]; if (d) miss.push({ w: w, py: d[0], vi: d[1] }); } hud(); if (lives <= 0) { over = true; setTimeout(fin, 600, 'Hết mạng.'); } }
    function fin(why) { if (document.body.contains(el)) result(el, 'ran', score, why + ' Ghép được ' + done + ' câu.', miss, function () { snake(id, H.shuffle(sents)); }); }
    function move() {
      dir = next; var h = body[0], x = (h.x + dir[0] + N) % N, y = (h.y + dir[1] + M) % M;
      if (body.slice(0, -1).some(function (b) { return b.x === x && b.y === y; })) { hurt(); if (!over) { var keep = k; var toks = sents[si].tok.slice(0, keep); place(); /* giữ các từ đã ăn */ k = keep; food = food.filter(function (f) { return f.i >= keep; }); body = [body[0]].concat(toks.map(function () { return { x: 1, y: body[0].y, t: '' }; })).concat([{ x: 0, y: body[0].y, t: '' }]); label(); hold = .7; } return; }
      var f = food.filter(function (q) { return q.x === x && q.y === y; })[0], want = sents[si].tok[k];
      body.unshift({ x: x, y: y, t: '' });
      if (f && f.t === want) { food.splice(food.indexOf(f), 1); k++; score += 20 + k * 10; H.sfx('ok', k - 1); pop(x, y); H.say(f.t); }
      else { if (f) { hurt(f.t); /* từ sai nhảy sang chỗ khác */ var tr = 0, a, b; do { a = Math.floor(Math.random() * N); b = Math.floor(Math.random() * M); tr++; } while (tr < 200 && (body.some(function (q) { return q.x === a && q.y === b; }) || food.some(function (q) { return q.x === a && q.y === b; }))); f.x = a; f.y = b; } body.pop(); }
      label();
      if (!over && k === sents[si].tok.length) { done++; score += 150; hud(); H.sfx('win'); hold = 2.1; var s = sents[si]; setTimeout(function () { if (!over) H.say(s.zh); }, 350); ask.innerHTML = '<b class="k" style="font-family:var(--k);font-weight:400;font-size:32px;text-align:center">' + esc(s.zh) + '</b><div class="pyl">' + esc(s.vi) + '</div>'; si++; if (si >= sents.length) { over = true; setTimeout(fin, 2100, 'Xong hết các câu!'); } }
      hud();
    }
    /* từ vừa ăn nằm sát đầu: rắn bò sang phải thì thân đọc thành câu từ trái qua */
    function label() { var t = sents[si].tok; body.forEach(function (b, i) { b.t = i && i <= k ? t[k - i] : ''; }); }
    function pop(x, y) { for (var i = 0; i < (calm ? 0 : 14); i++) { var a = Math.random() * 6.3; sp.push({ x: ox + (x + .5) * cw, y: oy + (y + .5) * cw, vx: Math.cos(a) * 140, vy: Math.sin(a) * 140, a: 1 }); } }
    function step(dt) {
      var x = v.x; T += dt; if (started && !over) { if (hold > 0) { hold -= dt; if (hold <= 0 && k === (sents[si - 1] || { tok: [] }).tok.length && k > 0 && !food.length) place(); } else { acc += dt; while (acc > iv && !over && hold <= 0) { acc -= iv; move(); } } }
      x.fillStyle = '#0E3B32'; x.fillRect(0, 0, v.w, v.h); x.save(); if (shake > 0 && !calm) { x.translate(Math.sin(T * 70) * 7 * shake, 0); } shake = Math.max(0, shake - dt);
      for (var i = 0; i < N; i++) for (var j = 0; j < M; j++) { x.fillStyle = (i + j) % 2 ? '#14695033' : '#14695080'; x.fillRect(ox + i * cw, oy + j * cw, cw, cw); }
      food.forEach(function (f) { var b = calm ? 0 : Math.sin(T * 3 + f.i * 1.3) * 2, a = ox + f.x * cw + 2, c = oy + f.y * cw + 2 + b; x.fillStyle = '#071F1A'; rr(x, a, c + 5, cw - 4, cw - 6, 9); x.fill(); x.fillStyle = '#FFFCF4'; rr(x, a, c, cw - 4, cw - 6, 9); x.fill(); txt(f.t, a + cw / 2 - 2, c + cw / 2 - 2, '#0E3B32'); });
      for (i = body.length - 1; i >= 0; i--) { var b = body[i], a = ox + b.x * cw + 1, c = oy + b.y * cw + 1; x.fillStyle = i ? (b.t ? '#DE2A64' : '#A91A48') : '#F4E24B'; rr(x, a, c, cw - 2, cw - 2, i ? 11 : 15); x.fill(); if (b.t) txt(b.t, a + cw / 2 - 1, c + cw / 2, '#fff'); if (!i) { x.fillStyle = '#0E3B32'; var cx = a + cw / 2 + dir[0] * cw * .16, cy = c + cw / 2 + dir[1] * cw * .16; [1, -1].forEach(function (q) { x.beginPath(); x.arc(cx + dir[1] * q * cw * .19, cy + dir[0] * q * cw * .19, cw * .085, 0, 7); x.fill(); }); } }
      sp.forEach(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.a -= dt * 2.4; if (p.a > 0) { x.globalAlpha = p.a; x.fillStyle = '#F4E24B'; x.fillRect(p.x, p.y, 6, 6); } }); x.globalAlpha = 1; sp = sp.filter(function (p) { return p.a > 0; }); x.restore();
      if (!started) { x.fillStyle = 'rgba(6,30,25,.55)'; x.fillRect(0, 0, v.w, v.h); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 ' + Math.min(30, v.w / 15) + 'px Phudu,sans-serif'; x.fillText('Bấm mũi tên hoặc vuốt để đi', v.w / 2, v.h / 2 - cw); }
      function txt(t, a, b, col) { x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = Math.min(cw * .56, cw * .84 / t.length) + 'px ' + K; x.fillText(t, a, b); }
    }
    function turn(d) { var n = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] }[d]; if (!n) return; if (!started) started = true; if (n[0] === -dir[0] && n[1] === -dir[1]) return; next = n; }
    function key(e) { var d = { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R', w: 'U', s: 'D', a: 'L', d: 'R' }[e.key]; if (d && !$('.card-g', el)) { e.preventDefault(); turn(d); } }
    var sx = 0, sy = 0; v = canvas($('.stage', el), step); v.onsize = function () { var oN = N; grid(); if (oN && body) { place(); } }; grid();
    v.c.addEventListener('pointerdown', function (e) { sx = e.clientX; sy = e.clientY; }); v.c.addEventListener('pointermove', function (e) { if (!e.buttons && e.pointerType === 'mouse') return; var dx = e.clientX - sx, dy = e.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return; turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); sx = e.clientX; sy = e.clientY; });
    $$('[data-d]', el).forEach(function (b) { b.addEventListener('pointerdown', function (e) { e.preventDefault(); turn(b.dataset.d); }); });
    addEventListener('keydown', key); live = { stop: function () { over = true; v.stop(); removeEventListener('keydown', key); }, test: { st: function () { return { body: body, food: food, want: (sents[si] || { tok: [] }).tok[k], N: N, M: M, dir: dir, score: score, done: done, lives: lives, hold: hold }; }, turn: turn } }; G.live = live;
    place(); v.start();
  }
})();
