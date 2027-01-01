/* Máy chấm, máy chạy bài tập, bài nghe, bài kiểm tra 15 phút */
(function () {
  'use strict';
  var H = window.H, $ = H.$, $$ = H.$$, esc = H.esc, mix = H.mix, SYN = {};
  (window.HSK_DONGNGHIA || []).forEach(function (g) { g.forEach(function (w) { SYN[w] = g[0]; }); });
  H.SETS = { tu: 'Từ vựng', np: 'Ngữ pháp', dien: 'Điền từ vào câu', doan: 'Điền vào đoạn văn', xep: 'Sắp xếp câu', dich: 'Dịch câu', loi: 'Sửa câu sai', doc: 'Đọc hiểu', tranh: 'Ghép câu trả lời', viet: 'Gõ chữ Hán', cap: 'Nối cặp', hoi: 'Điền lời thoại', dong: 'Xếp lại hội thoại', ngc: 'Nghe câu' };

  /* ================= MÁY CHẤM CÂU GÕ =================
     Bỏ dấu câu, coi 他/她, từ đồng nghĩa và vị trí từ chỉ thời gian là như nhau; còn lại so từng từ và chỉ ra chỗ sai. */
  var TIME = /^(今天|明天|昨天|后天|前天|现在|早上|上午|中午|下午|晚上|每天|今年|明年|去年|最近|以前|以后|周末|平时|星期[一二三四五六天日]?|刚才|有时|有时候|晚上|白天|小时候)$/;
  function bare(s) { return String(s).toLowerCase().replace(/[^\u4e00-\u9fffa-z0-9]/g, ''); }
  function toks(s) { var t = H.seg(bare(s).replace(/[她它]/g, '他')).map(function (x) { return x[0]; }); return t.map(function (w) { return SYN[w] || w; }); }
  function canon(s) { return toks(s).join('').replace(/(我们|你们|他们|我|你|他)的(妈妈|爸爸|哥哥|姐姐|弟弟|妹妹|爷爷|奶奶|朋友|同学|老师|家|学校|公司|丈夫|妻子|孩子)/g, '$1$2').replace(/[吧啊呀]$/, ''); }
  function same(a, b) {
    if (canon(a) === canon(b)) return true; var x = toks(a), y = toks(b); if (x.slice().sort().join() !== y.slice().sort().join()) return false;
    var nt = function (t) { return !TIME.test(t); }; return x.filter(nt).join() === y.filter(nt).join() && nt(x[x.length - 1]);
  }
  H.same = same;
  function accept(x, v) {
    var b = bare(v), list = [].concat(x.acc || x.a), pre = x.pre || ['']; if (!x.acc && x.p && /_/.test(x.p)) list.push(x.p.replace(/_{2,}/, x.a));
    return list.some(function (a) { if (/^re:/.test(a)) { try { var re = new RegExp('^(?:' + a.slice(3) + ')$'); return re.test(b) || re.test(b.replace(/她/g, '他')); } catch (e) { return false; } } return pre.some(function (p) { return bare(p + a) === b || (!x.short && same(p + a, v)); }); }) || (!x.short && same(x.a, v));
  }
  function diff(a, u) {   /* a: đáp án, u: câu học sinh → từ thiếu, thừa, sai chỗ */
    var A = toks(a), U = toks(u), n = A.length, m = U.length, T = [], i, j; for (i = 0; i <= n; i++) { T[i] = []; for (j = 0; j <= m; j++) T[i][j] = i && j ? (A[i - 1] === U[j - 1] ? T[i - 1][j - 1] + 1 : Math.max(T[i - 1][j], T[i][j - 1])) : 0; }
    var ka = [], ku = []; i = n; j = m; while (i && j) { if (A[i - 1] === U[j - 1]) { ka[--i] = 1; ku[--j] = 1; } else if (T[i - 1][j] >= T[i][j - 1]) i--; else j--; }
    var mis = A.filter(function (_, q) { return !ka[q]; }), ext = U.filter(function (_, q) { return !ku[q]; }), mov = []; mis = mis.filter(function (w) { var q = ext.indexOf(w); if (q < 0) return true; ext.splice(q, 1); mov.push(w); return false; });
    return { mis: mis, ext: ext, mov: mov, sim: n + m ? 2 * T[n][m] / (n + m) : 0, html: U.map(function (w, q) { return ku[q] ? esc(w) : '<u style="text-decoration:underline wavy var(--hot) 2px;text-underline-offset:6px">' + esc(w) + '</u>'; }).join('') };
  }
  function hints(d) { var z = function (a) { return a.map(function (w) { return '<span class="z">' + esc(w) + '</span>'; }).join(', '); }, o = []; if (d.mis.length) o.push('Thiếu: ' + z(d.mis)); if (d.ext.length) o.push('Thừa hoặc sai: ' + z(d.ext)); if (d.mov.length) o.push('Đặt sai chỗ: ' + z(d.mov)); return o.join('<br>'); }

  /* trả về {ok, part, html, near} */
  H.grade = function (x, v) {
    var ok, h = '';
    if (x.k === 'choice') { ok = v === x.a; h = (ok ? '' : 'Đáp án: ' + (x.io ? 'tranh ' + (x.a + 1) : mix(x.opts[x.a])) + '. ') + mix(x.exp || ''); return { ok: ok, part: ok ? 1 : 0, html: h }; }
    if (x.k === 'order' || x.k === 'build') { var g = (v || []).map(function (j) { return x.tok[j]; }).join(''); ok = x.a.some(function (a) { return same(a, g); }); return { ok: ok, part: ok ? 1 : 0, html: '<div class="k">' + esc(x.a[0]) + '</div>' + (x.exp ? '<div>' + mix(x.exp) + '</div>' : '') }; }
    if (x.k === 'cloze') { var c = x.a.filter(function (w, j) { return (v || [])[j] === w; }).length; return { ok: c === x.a.length, part: c / x.a.length, html: '', head: 'Đúng ' + c + '/' + x.a.length + ' chỗ trống' }; }
    if (x.k === 'pair') { var m = v ? v.m : x.P.length; return { ok: !!v && m <= 1, part: Math.max(0, 1 - m / x.P.length), head: m ? 'Nối xong, nhầm ' + m + ' lần' : 'Nối đúng hết', html: '' }; }
    if (x.k === 'lines') { ok = !!v && v.length === x.L.length && v.every(function (j, i) { return x.L[j][1] === x.L[i][1]; }); return { ok: ok, part: ok ? 1 : 0, html: ok ? '' : 'Thứ tự đúng:' + x.L.map(function (l) { return '<div><span class="z">' + esc(l[0] + '：' + l[1]) + '</span></div>'; }).join('') }; }
    if (x.k === 'sent') { ok = !!v && v.indexOf(x.w1) >= 0 && bare(v).length >= x.w1.length + 3; return { ok: ok, part: ok ? 1 : 0, html: ok ? 'Câu có dùng đúng từ. Máy chưa kiểm tra được cả câu, bạn hỏi thêm cô nếu chưa chắc.' : 'Câu cần có từ ' + mix(x.w1) + ' và dài hơn một chút.' }; }
    if (x.long) { var D = diff(x.a, v || ''); return { ok: D.sim >= .95, part: D.sim, head: 'Khớp ' + Math.round(D.sim * 100) + '%', html: (v ? '<div class="k">' + D.html + '</div><p class="sub">Đáp án:</p>' : '') + '<div class="k">' + esc(x.a) + '</div>' }; }
    ok = !!v && accept(x, v); var d = diff(x.a, v || ''); return { ok: ok, part: ok ? 1 : 0, near: !ok && !x.strict && d.sim >= .5, hint: !ok && v ? hints(d) : '', you: d.html, html: '<div class="k">' + esc(x.a) + '</div>' + (x.exp ? '<div>' + mix(x.exp) + '</div>' : '') };
  };

  /* ghi nhớ chỗ đúng, chỗ hay sai của từng người */
  H.mark = function (id, x, ok) { var s = H.S(), key = x.w ? 'w|' + id + '|' + x.w : x.g ? 'g|' + id + '|' + x.g : ''; if (x.h) { if (ok) s.ok[x.h] = 1; else delete s.ok[x.h]; } if (key) { var r = s.wk[key] || [0, 0]; r[ok ? 0 : 1]++; if (ok && r[0] >= r[1] * 2 + 1 && r[1]) r = [r[0], 0]; s.wk[key] = r; } H.save(); };
  H.weak = function (ids) { var s = H.S(); return Object.keys(s.wk).map(function (k) { var p = k.split('|'); return { t: p[0], id: p[1], x: p.slice(2).join('|'), r: s.wk[k][0], w: s.wk[k][1] }; }).filter(function (q) { return q.w > 0 && q.w * 2 > q.r && (!ids || ids.indexOf(q.id) >= 0); }).sort(function (a, b) { return b.w - b.r / 3 - (a.w - a.r / 3); }); };
  /* lấy n câu: ưu tiên câu chưa làm đúng */
  H.take = function (items, n) { var s = H.S().ok, a = H.shuffle(items.filter(function (x) { return !s[x.h]; })), b = H.shuffle(items.filter(function (x) { return s[x.h]; })); return a.concat(b).slice(0, n); };

  /* ================= MỘT CÂU HỎI ================= */
  /* o.val: câu trả lời đang có; o.on(v, xong): khi trả lời; o.show: đã chấm, hiện đúng sai */
  function card(box, x, o) {
    box.onclick = null; var v = o.val, h = '', lock = !!o.show;
    if (x.pass) h += '<div class="pass k' + (x.pass.length > 90 ? ' sm' : '') + '">' + esc(x.pass) + '</div>'; if (x.img) h += '<img class="rimg" style="max-width:320px;margin-bottom:16px" src="' + x.img + '" alt="Tranh của câu hỏi">';
    if (x.ask) h += '<p class="ask">' + mix(x.ask) + '</p>';
    if (x.hear) { h += '<button class="hearb" data-hear>' + H.ic.say + 'Nghe</button>' + (!x.hear.au && !H.canSay() ? '<p class="sub">Máy này chưa có giọng đọc tiếng Trung. Pinyin: ' + esc(x.hear.py || (window.HSK_DICT[x.hear.w] || [''])[0]) + '</p>' : ''); }
    var q = x.q || x.p || (x.hint && x.k === 'order' ? x.hint : ''); if (q) { var zq = H.isZh(q); h += '<div class="q ' + (zq ? 'k' : 'mix') + '">' + (zq ? esc(q) : mix(q)).replace(/\s*_{2,}\s*/g, '<span class="gap"></span>') + '</div>'; } if (x.vi) h += '<p class="sub" style="margin-top:4px">' + esc(x.vi) + '</p>';
    if (x.chat) h += '<div class="chat">' + x.chat.map(function (c, j) { var me = c[0] !== x.chat[0][0], t = j === x.miss ? (lock ? '<span class="k ms">' + esc(c[1]) + '</span>' : v != null ? '<span class="k ms">' + esc(x.opts[v]) + '</span>' : '<span class="ms">?</span>') : '<span class="k">' + esc(c[1]) + '</span>'; return '<div class="bb' + (me ? ' me' : '') + '"><small class="k">' + esc(c[0]) + '</small>' + t + '</div>'; }).join('') + '</div>';
    if (x.k === 'pair') {
      var R = x._r || (x._r = H.shuffle(x.P.map(function (_, j) { return j; }))), A = x._l || (x._l = H.shuffle(x.P.map(function (_, j) { return j; }))), got = {}, cur = -1, err = 0;
      var dp = function (bad) { box.innerHTML = h + '<div class="prs"><div>' + A.map(function (j) { return '<button class="op' + (lock || got[j] ? ' ok' : cur === j ? ' sel' : '') + '" data-a="' + j + '"' + (lock || got[j] ? ' disabled' : '') + '><span class="z">' + esc(x.P[j][0]) + '</span></button>'; }).join('') + '</div><div>' + R.map(function (j) { return '<button class="op' + (lock || got[j] ? ' ok' : bad === j ? ' no' : '') + '" data-b="' + j + '"' + (lock || got[j] ? ' disabled' : '') + '>' + esc(x.P[j][1]) + '</button>'; }).join('') + '</div></div>'; }; dp();
      if (!lock) box.onclick = function (e) { var a = e.target.closest('[data-a]'), b = e.target.closest('[data-b]'); if (a) { cur = +a.dataset.a; H.sfx('tap'); H.say(x.P[cur][0]); dp(); } else if (b) { if (cur < 0) { H.toast('Chọn chữ Hán trước nhé.'); return; } var j = +b.dataset.b; if (j === cur) { got[j] = 1; cur = -1; H.sfx('ok', Object.keys(got).length - 1); dp(); if (Object.keys(got).length === x.P.length) { box.onclick = null; o.on({ m: err }, true); } } else { err++; H.sfx('no'); dp(j); } } };
    } else if (x.k === 'lines') {
      v = v ? v.slice() : []; var od = x._o || (x._o = H.shuffle(x.L.map(function (_, j) { return j; })));
      var dl = function () { box.innerHTML = h + '<div class="ops">' + od.map(function (j) { var n = v.indexOf(j); return '<button class="op' + (n >= 0 ? ' sel' : '') + '" data-j="' + j + '"' + (lock ? ' disabled' : '') + '><b class="no1 num">' + (n >= 0 ? n + 1 : '') + '</b><span><small class="k">' + esc(x.L[j][0]) + '</small> <span class="z">' + esc(x.L[j][1]) + '</span></span></button>'; }).join('') + '</div>'; }; dl();
      if (!lock) box.onclick = function (e) { var b = e.target.closest('[data-j]'); if (!b) return; var j = +b.dataset.j, n = v.indexOf(j); if (n >= 0) v.splice(n); else v.push(j); H.sfx('tap'); dl(); if (v.length === x.L.length) { box.onclick = null; } o.on(v.slice(), v.length === x.L.length); };
    } else if (x.k === 'choice') {
      var sh = Math.max.apply(0, x.opts.map(function (p) { return p.length; })) < 7 && x.opts.length > 3;
      box.innerHTML = h + '<div class="ops' + (x.io ? ' pics' : sh ? ' two' : '') + '">' + x.opts.map(function (p, j) { return '<button class="op' + (lock && j === x.a ? ' ok' : lock && j === v ? ' no' : v === j ? ' sel' : '') + '" data-j="' + j + '"' + (lock ? ' disabled' : '') + '>' + (x.io ? '<img src="' + x.io[j] + '" alt="Tranh ' + (j + 1) + '">' : '<span class="mix">' + mix(p) + '</span>') + '</button>'; }).join('') + '</div>';
      if (!lock) $('.ops', box).onclick = function (e) { var b = e.target.closest('.op'); if (!b) return; $$('.op', box).forEach(function (p) { p.classList.toggle('sel', p === b); }); o.on(+b.dataset.j, true); };
    } else if (x.k === 'order' || x.k === 'build') {
      v = v ? v.slice() : []; var need = x.n || x.tok.length, ord = x._o || (x._o = H.shuffle(x.tok.map(function (_, j) { return j; })));
      box.innerHTML = h + '<div class="slots"></div><div class="toks"></div>';
      var dr = function () { $('.slots', box).innerHTML = v.map(function (j, p) { return '<button class="mj tk" data-p="' + p + '"' + (lock ? ' disabled style="opacity:1"' : '') + '>' + esc(x.tok[j]) + '</button>'; }).join('') || '<span class="sub">Bấm vào các từ bên dưới theo thứ tự' + (x.k === 'build' ? ', có vài từ thừa' : '') + '.</span>'; $('.toks', box).innerHTML = lock ? '' : ord.map(function (j) { return '<button class="mj tk" data-j="' + j + '"' + (v.indexOf(j) >= 0 ? ' disabled' : '') + '>' + esc(x.tok[j]) + '</button>'; }).join(''); }; dr();
      if (!lock) $('.slots', box).onclick = $('.toks', box).onclick = function (e) { var t = e.target.closest('.tk'); if (!t || t.disabled) return; if (t.dataset.j != null) { if (v.length >= need) return; v.push(+t.dataset.j); } else v.splice(+t.dataset.p, 1); H.sfx('tap'); dr(); o.on(v.slice(), v.length === need); };
    } else if (x.k === 'cloze') {
      v = v ? v.slice() : []; var at = -1; box.innerHTML = h + '<p class="ask">Điền từ vào đoạn văn</p><div class="pass k cz"></div><div class="toks"></div>';
      var dz = function () { var c = 0; $('.cz', box).innerHTML = esc(x.passage).replace(/_{2,}/g, function () { var j = c++, w = v[j], g = w === x.a[j]; return '<button class="gp' + (w ? ' f' : '') + (lock ? (g ? ' ok' : ' no') : at === j ? ' at' : '') + '" data-g="' + j + '"' + (lock ? ' disabled' : '') + ' aria-label="Chỗ trống ' + (j + 1) + '">' + (w ? esc(w) : j + 1) + (lock && !g ? '<b>' + esc(x.a[j]) + '</b>' : '') + '</button>'; }); $('.toks', box).innerHTML = lock ? '' : x.bank.map(function (w) { return '<button class="mj tk" data-w="' + esc(w) + '"' + (v.indexOf(w) >= 0 ? ' disabled' : '') + '>' + esc(w) + '</button>'; }).join(''); };
      var nextAt = function () { at = -1; for (var j = 0; j < x.a.length; j++) if (!v[j]) { at = j; break; } }; nextAt(); dz();
      if (!lock) { $('.cz', box).onclick = function (e) { var g = e.target.closest('[data-g]'); if (!g) return; at = +g.dataset.g; if (v[at]) { v[at] = undefined; o.on(v.slice(), false); } dz(); }; $('.toks', box).onclick = function (e) { var t = e.target.closest('.tk'); if (!t || t.disabled || at < 0) return; H.sfx('tap'); v[at] = t.dataset.w; nextAt(); dz(); o.on(v.slice(), at < 0); }; }
    } else {
      box.innerHTML = h + '<textarea class="ty" rows="1" aria-label="Câu trả lời" placeholder="Gõ chữ Hán ở đây"' + (lock ? ' disabled' : '') + '></textarea>'; var ta = $('.ty', box); ta.value = v || ''; ta.oninput = function () { o.on(ta.value, false); }; ta.onkeydown = function (e) { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); o.on(ta.value, true); } }; if (!lock && o.focus) ta.focus({ preventScroll: true });
    }
    var hb = $('[data-hear]', box); if (hb) { hb.onclick = function () { H.say(x.hear.w, x.hear.au); }; if (!lock && !o.quiet) H.say(x.hear.w, x.hear.au); }
  }

  /* ================= LÀM BÀI: chấm từng câu ================= */
  H.runner = function (box, items, o) {
    o = o || {}; var F = o.from, i = F ? F.i : 0, right = F ? F.right : 0, wrong = F ? F.wrong.map(function (n) { return items[n]; }) : [];
    if (!items.length) { box.innerHTML = '<p>Phần này chưa có câu nào. Chọn bài hoặc dạng khác nhé.</p>'; return; }
    function finish() { if (o.keep) H.half(o.keep, null); H.did();
      var pct = Math.round(right / items.length * 100); H.sfx('win'); H.xp(Math.round(right * 2));
      box.innerHTML = '<div class="end"><div class="big num">' + (Math.round(right * 10) / 10 + '').replace('.', ',') + '/' + items.length + '</div><p>' + (pct >= 90 ? 'Rất chắc bài. Qua phần khác được rồi.' : pct >= 60 ? 'Khá ổn. Làm lại các câu sai để nhớ lâu hơn.' : 'Xem lại từ mới và ngữ pháp rồi làm lại nhé.') + '</p><div class="acts" style="justify-content:center">' + (o.more ? '<button class="btn" data-x="m">' + (o.moreText || 'Làm tiếp đợt mới') + '</button>' : '') + (wrong.length ? '<button class="btn' + (o.more ? ' alt' : '') + '" data-x="w">Làm lại ' + wrong.length + ' câu sai</button>' : '') + (o.more ? '' : '<button class="btn alt" data-x="a">Làm lại từ đầu</button>') + '</div></div>';
      $$('[data-x]', box).forEach(function (b) { b.onclick = function () { if (b.dataset.x === 'm') o.more(); else H.runner(box, b.dataset.x === 'w' ? wrong : items, { id: o.id, more: o.more, moreText: o.moreText }); }; }); if (o.onDone) o.onDone(pct);
    }
    function show() {
      var x = items[i], id = x.L || o.id, tries = 0, val; x._o = null;
      box.innerHTML = '<div class="rn-top"><span class="num">' + (i + 1) + ' / ' + items.length + '</span><div class="rn-bar"><i style="width:' + i / items.length * 100 + '%"></i></div></div>' + (x.R ? '<div class="rnd">' + x.R + '</div>' : '') + '<div class="cd"></div><div class="fbk"></div>'; var cd = $('.cd', box), fb = $('.fbk', box);
      function say() { if (x.hear && x.hear.w) H.say(x.hear.w, x.hear.au); else if (x.say) H.say(x.say.w, x.say.au); else if (x.k === 'order' || x.k === 'build') H.say(x.a[0]); else if (x.k === 'write') H.say(x.a); else if (x.chat) H.say(x.opts[x.a]); }
      function end(g, late) {
        right += g.part; if (!g.ok) wrong.push(x); if (o.keep && i + 1 < items.length) H.half(o.keep, { i: i + 1, right: right, wrong: wrong.map(function (w) { return items.indexOf(w); }), items: items }); H.mark(id, x, g.ok && !late); H.sfx(g.ok ? 'ok' : 'no'); card(cd, x, { val: val, show: 1, on: function () {} }); say();
        fb.innerHTML = '<div class="fb mix' + (g.ok ? '' : ' no') + '" role="status"><b>' + (g.head || (g.ok ? (late ? 'Sửa đúng rồi' : 'Đúng rồi') : 'Chưa đúng')) + '</b>' + (!g.ok && g.hint ? '<div style="margin:4px 0 8px">' + g.hint + '</div>' : '') + '<div>' + g.html + '</div></div><div class="acts" style="margin-top:22px"><button class="btn" data-n>' + (i + 1 < items.length ? 'Câu tiếp' : 'Xem kết quả') + '</button></div>';
        var b = $('[data-n]', fb); b.onclick = function () { i++; if (i >= items.length) finish(); else show(); }; b.focus({ preventScroll: true }); if (b.getBoundingClientRect().bottom > innerHeight) b.scrollIntoView({ block: 'end', behavior: 'smooth' });
      }
      function check() {
        if ((x.k === 'write' || x.k === 'sent') && !String(val || '').trim()) { var t = $('.ty', cd); if (t) t.focus(); return; }
        var g = H.grade(x, val); if (g.ok || x.k !== 'write' || tries || !g.near) return end(g, tries); tries++; H.sfx('tap');
        fb.innerHTML = '<div class="fb no mix" role="status"><b>Gần đúng, sửa lại nhé</b><div class="k">' + g.you + '</div><div>' + g.hint + '</div></div><div class="acts" style="margin-top:18px"><button class="btn" data-c>Kiểm tra lại</button><button class="link" data-g>Xem đáp án</button></div>'; $('[data-c]', fb).onclick = check; $('[data-g]', fb).onclick = function () { end(H.grade(x, val)); }; $('.ty', cd).focus({ preventScroll: true });
      }
      card(cd, x, { focus: i > 0, on: function (v, done) { val = v; if (done) check(); } });
      if (x.k === 'write' || x.k === 'sent') { fb.innerHTML = '<div class="acts" style="margin-top:18px"><button class="btn" data-c>Kiểm tra</button>' + (x.say ? '<button class="btn alt" data-s>' + H.ic.say + 'Nghe gợi ý</button>' : '') + '</div>'; $('[data-c]', fb).onclick = check; if (x.say) $('[data-s]', fb).onclick = say; }
    }
    show();
  };

  /* ================= BÀI NGHE THEO SÁCH ================= */
  H.listenSet = function (box, set, done) {
    var all = [], ans = {}; set.parts.forEach(function (p) { p.items.forEach(function (x) { all.push(x); }); });
    function draw(g) {
      var n = 0; box.innerHTML = '<div class="rd-h"><h2>' + esc(set.name) + '</h2><b class="num">' + all.length + ' câu</b></div><div class="pl stick"></div>' + (g != null ? '<div class="fb" style="margin-top:18px"><b>Đúng ' + g + '/' + all.length + ' câu</b><div>Nghe lại và đối chiếu các câu sai bên dưới.</div></div>' : '') + set.parts.map(function (p) { return '<h3 class="mix" style="font-size:21px;margin:28px 0 4px">' + mix(p.note) + '</h3>' + p.items.map(function (x) { n++; return '<div class="lq"><b class="num">' + n + '</b><div data-q="' + (n - 1) + '"></div></div>'; }).join(''); }).join('') + '<div class="acts" style="margin-top:26px">' + (g != null ? '<button class="btn" data-re>Làm lại</button>' : '<button class="btn" data-ok>Nộp bài</button>') + '</div>';
      var pl = H.player($('.pl', box), set.audio, null, []); H.stopPage = pl.stop; $$('[data-q]', box).forEach(function (e) { var i = +e.dataset.q; card(e, all[i], { val: ans[i], show: g != null, on: function (v) { ans[i] = v; } }); });
      var s = $('[data-ok]', box); if (s) s.onclick = function () { var miss = all.length - Object.keys(ans).length; if (miss && !s.dataset.c) { s.dataset.c = 1; s.textContent = 'Còn ' + miss + ' câu trống, vẫn nộp'; return; } pl.stop(); H.did(); var c = all.filter(function (x, i) { return ans[i] === x.a; }).length; H.xp(c * 2); H.sfx('win'); draw(c); scrollTo(0, 0); if (done) done(Math.round(c / all.length * 100)); };
      var r = $('[data-re]', box); if (r) r.onclick = function () { pl.stop(); ans = {}; draw(null); };
    }
    draw(null);
  };

  /* ================= PHIẾU BÀI TẬP: làm từng phần, nộp một lần ================= */
  H.sheet = function (box, s, o) {
    var key = 'thh-nhap:' + H.session() + ':' + s.id, ans = {}, at = 0, res = null, pl = null, N = 0; s.parts.forEach(function (p) { p.at = N; N += p.items.length; }); try { ans = JSON.parse(localStorage.getItem(key)) || {}; } catch (e) {}
    var all = s.parts.reduce(function (a, p) { return a.concat(p.items); }, []); all.forEach(function (x) { x._o = null; });
    function keep() { try { localStorage.setItem(key, JSON.stringify(ans)); } catch (e) {} }
    function full(i) { var x = all[i], v = ans[i]; return v != null && v !== '' && (x.k !== 'order' || v.length === x.tok.length); }
    box.innerHTML = '<div class="ph-h"></div>' + (s.audio ? '<div class="pl stick"></div>' : '') + '<div class="steps ph-s"></div><div class="ph-b"></div>'; if (s.audio) { pl = H.player($('.pl', box), s.audio, null, []); H.stopPage = pl.stop; }
    function steps() { $('.ph-s', box).innerHTML = s.parts.map(function (p, i) { var d = p.items.every(function (_, j) { return full(p.at + j); }), r = res && p.items.filter(function (_, j) { return !res[p.at + j].ok; }).length; return '<button data-t="' + i + '" class="' + (i === at ? 'on' : res ? (r ? 'bad' : 'ok') : d ? 'ok' : '') + '">Phần ' + (i + 1) + (res ? ': ' + (p.items.length - r) + '/' + p.items.length : '') + '</button>'; }).join(''); }
    function draw() {
      var p = s.parts[at]; steps(); $('.ph-h', box).innerHTML = res ? '<div class="fb" style="margin:0 0 20px"><b>' + String(Math.round(res.sum * 10) / 10).replace('.', ',') + '/' + N + ' câu đúng</b><div>Bấm vào từng phần để xem câu sai và đáp án.</div></div>' : '';
      $('.ph-b', box).innerHTML = (p.title ? '<h3 class="mix" style="font-size:25px">' + mix(p.title) + '</h3>' : '') + (p.note ? '<p class="mix" style="margin-top:6px">' + mix(p.note) + '</p>' : '') + (p.ex ? '<div class="phx mix">' + mix(p.ex).replace(/\n/g, '<br>') + '</div>' : '') + (p.passage ? '<div class="pass k sm" style="margin-top:14px">' + esc(p.passage) + '</div>' : '') + p.items.map(function (_, j) { return '<div class="lq"><b class="num">' + (p.at + j + 1) + '</b><div><div data-q="' + (p.at + j) + '"></div><div data-f="' + (p.at + j) + '"></div></div></div>'; }).join('') + '<div class="foot">' + (at ? '<button class="btn alt" data-go="-1">Phần trước</button>' : '<span></span>') + (at < s.parts.length - 1 ? '<button class="btn" data-go="1">Phần tiếp</button>' : res ? '<button class="btn" data-re>Làm lại phiếu</button>' : '<button class="btn" data-ok>Nộp bài</button>') + '</div>';
      p.items.forEach(function (x, j) { var i = p.at + j, e = $('[data-q="' + i + '"]', box); card(e, x, { val: ans[i], show: !!res, quiet: true, on: function (v) { ans[i] = v; keep(); steps(); } }); if (res) { var g = res[i]; $('[data-f="' + i + '"]', box).innerHTML = '<div class="fb mix' + (g.ok ? '' : ' no') + '" style="margin-top:12px;padding:11px 16px"><b>' + (g.head || (g.ok ? 'Đúng' : 'Sai')) + '</b>' + (g.hint ? '<div>' + g.hint + '</div>' : '') + (g.html ? '<div>' + g.html + '</div>' : '') + '</div>'; } });
    }
    function top() { var y = $('.ph-s', box).getBoundingClientRect().top + scrollY - 90; if (scrollY > y) scrollTo(0, y); }
    box.onclick = function (e) {
      var t = e.target.closest('[data-t]'), g = e.target.closest('[data-go]'), k = e.target.closest('[data-ok]');
      if (t && t.closest('.ph-s')) { at = +t.dataset.t; draw(); } else if (g) { at += +g.dataset.go; draw(); top(); }
      else if (k) { var m = all.filter(function (_, i) { return !full(i); }).length; if (m && !k.dataset.c) { k.dataset.c = 1; k.textContent = 'Còn ' + m + ' câu trống, vẫn nộp'; return; } if (pl) pl.stop(); H.did(); res = all.map(function (x, i) { return H.grade(x, ans[i]); }); res.sum = res.reduce(function (a, r) { return a + r.part; }, 0); H.xp(Math.round(res.sum * 2)); H.sfx('win'); try { localStorage.removeItem(key); } catch (z) {} at = 0; draw(); scrollTo(0, 0); if (o && o.onDone) o.onDone(Math.round(res.sum / N * 100)); }
      else if (e.target.closest('[data-re]')) { ans = {}; res = null; at = 0; draw(); scrollTo(0, 0); }
    };
    draw();
  };

  /* ================= KIỂM TRA 15 PHÚT ================= */
  var MIX = [['tu', 7], ['np', 8], ['dien', 4], ['doan', 1], ['xep', 3], ['doc', 3], ['viet', 2], ['dich', 2]];
  H.buildTest = function (ids, personal) {
    return Promise.all(ids.map(H.bank)).then(function (bs) {
      var wk = H.weak(ids), out = [], ok = H.S().ok;
      MIX.forEach(function (m) {
        var pool = []; bs.forEach(function (b) { b.B[m[0]].forEach(function (x) { if (m[0] === 'doan' && x.a.length > 8) return; pool.push(Object.assign({}, x, { L: b.id, K: m[0] })); }); });
        pool = H.shuffle(pool); if (personal) { var sc = function (x) { return (wk.some(function (q) { return q.id === x.L && (q.t === 'w' ? q.x === x.w : q.x === x.g); }) ? 2 : 0) + (ok[x.h] ? 0 : .5); }; pool.sort(function (a, b) { return sc(b) - sc(a); }); var n = Math.ceil(m[1] * .6); pool = pool.slice(0, n).concat(H.shuffle(pool.slice(n))); }
        /* rải đều các bài, không lặp từ */
        var seen = {}, cnt = {}, got = []; for (var lim = 1; lim < 40 && got.length < m[1]; lim++) pool.forEach(function (x) { if (got.length >= m[1] || got.indexOf(x) >= 0) return; var k = x.w || x.q || x.h; if (seen[k] || (cnt[x.L] || 0) >= lim) return; seen[k] = 1; cnt[x.L] = (cnt[x.L] || 0) + 1; got.push(x); }); out = out.concat(got);
      });
      if (out.length < 30) { var ex = []; bs.forEach(function (b) { ['np', 'tu', 'xep'].forEach(function (k) { b.B[k].forEach(function (x) { if (!out.some(function (y) { return y.h === x.h; })) ex.push(Object.assign({}, x, { L: b.id, K: k })); }); }); }); out = out.concat(H.shuffle(ex).slice(0, 30 - out.length)); } return out;
    });
  };
  H.exam = function (box, items, o) {
    var i = 0, ans = [], t0 = Date.now(), T = 15 * 60, tm, over = false;
    function left() { return Math.max(0, T - Math.floor((Date.now() - t0) / 1000)); }
    function clock() { var s = left(), e = $('#ex-t'); if (!e) { clearInterval(tm); return; } e.textContent = Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); e.classList.toggle('low', s < 60); if (!s) submit(); }
    function full(j) { var x = items[j], v = ans[j]; return v != null && (x.k === 'write' || x.k === 'sent' ? !!v.trim() : x.k === 'choice' ? true : x.k === 'cloze' ? x.a.every(function (_, q) { return v[q]; }) : v.length === (x.n || x.tok.length)); }
    function draw() {
      box.innerHTML = '<div class="ex-h"><b class="num" id="ex-t" aria-label="Thời gian còn lại"></b><div class="ex-n">' + items.map(function (_, j) { return '<button data-g="' + j + '" class="num' + (j === i ? ' on' : full(j) ? ' f' : '') + '" aria-label="Câu ' + (j + 1) + '">' + (j + 1) + '</button>'; }).join('') + '</div></div><div class="sheet"><p class="sub" style="margin-bottom:8px">Câu ' + (i + 1) + ', ' + H.SETS[items[i].K].toLowerCase() + '</p><div class="cd"></div></div><div class="foot"><button class="btn alt" data-p' + (i ? '' : ' disabled') + '>Câu trước</button>' + (i < items.length - 1 ? '<button class="btn" data-n>Câu tiếp</button>' : '<button class="btn" data-s>Nộp bài</button>') + '</div><div style="text-align:right;margin-top:14px">' + (i < items.length - 1 ? '<button class="link" data-s>Nộp bài sớm</button>' : '') + '</div>';
      card($('.cd', box), items[i], { val: ans[i], focus: true, on: function (v, done) { ans[i] = v; var b = $('[data-g="' + i + '"]', box); if (b) b.classList.toggle('f', full(i)); if (done && items[i].k === 'write') go(1); } }); clock();
    }
    function go(d) { if (i + d < 0 || i + d >= items.length) return; i += d; draw(); }
    box.onclick = function (e) { var g = e.target.closest('[data-g]'), s = e.target.closest('[data-s]'); if (over) return; if (g && !g.closest('.cz')) { i = +g.dataset.g; draw(); } else if (e.target.closest('[data-p]') && !e.target.closest('.slots')) go(-1); else if (e.target.closest('[data-n]')) go(1); else if (s) { var m = items.filter(function (_, j) { return !full(j); }).length; if (m && !s.dataset.c) { s.dataset.c = 1; s.textContent = 'Còn ' + m + ' câu chưa làm, vẫn nộp'; return; } submit(); } };
    function submit() {
      if (over) return; over = true; clearInterval(tm); H.hush(); box.onclick = null; var by = {}, sum = 0, res = items.map(function (x, j) { var g = H.grade(x, ans[j]); sum += g.part; var b = by[x.K] = by[x.K] || [0, 0]; b[0] += g.part; b[1]++; H.mark(x.L, x, g.ok); return g; });
      var sc = Math.round(sum / items.length * 100) / 10, used = Math.min(T, Math.round((Date.now() - t0) / 1000)), s = H.S(); H.did(); s.tests.push({ t: Date.now(), k: o.key, name: o.name, sc: sc, done: Object.keys(s.done).length }); H.xp(Math.round(sum * 3)); H.sfx('win'); H.save();
      var bad = items.map(function (x, j) { return [x, res[j], j]; }).filter(function (r) { return !r[1].ok; }), wl = {}; bad.forEach(function (r) { var x = r[0]; if (x.g || x.w) wl[(x.g ? 'g|' : 'w|') + (x.g || x.w)] = x.L; });
      var gs = Object.keys(wl).filter(function (k) { return k[0] === 'g'; }), ws = Object.keys(wl).filter(function (k) { return k[0] === 'w'; });
      box.innerHTML = '<div class="sheet"><div class="ex-r"><div><div class="big num">' + String(sc).replace('.', ',') + '</div><p class="sub">trên 10 điểm, làm trong ' + Math.floor(used / 60) + ' phút ' + used % 60 + ' giây</p></div><div class="ex-b">' + Object.keys(by).map(function (k) { var p = Math.round(by[k][0] / by[k][1] * 100); return '<div><span>' + H.SETS[k] + '</span><div class="rn-bar"><i style="width:' + p + '%;background:' + (p >= 70 ? 'var(--leaf)' : 'var(--hot)') + '"></i></div><b class="num">' + p + '%</b></div>'; }).join('') + '</div></div>' +
        (gs.length || ws.length ? '<h3 style="font-size:26px;margin-top:26px">Bạn nên ôn lại</h3><ul class="nt mix" style="margin-top:12px">' + gs.slice(0, 6).map(function (k) { var id = wl[k]; return '<li>' + mix(k.slice(2)) + ' <a class="link" style="min-height:0;margin-left:8px" href="#bai-tap-' + id + '">Bài tập bài ' + id.slice(2) + '</a></li>'; }).join('') + (ws.length ? '<li>Từ: ' + ws.slice(0, 12).map(function (k) { return '<span class="z">' + esc(k.slice(2)) + '</span>'; }).join('、') + '</li>' : '') + '</ul>' : '<p style="margin-top:20px;font-weight:600">Không sai câu nào. Giỏi quá!</p>') +
        '<div class="acts" style="margin-top:24px"><a class="btn" href="#on-loi">Ôn chỗ hay sai</a><a class="link" href="#kiem-tra">Về trang kiểm tra</a></div></div>' + (bad.length ? '<h2 style="font-size:32px;margin:34px 0 14px">Các câu sai</h2>' + bad.map(function (r) { return '<div class="sheet" style="margin-bottom:14px"><p class="sub">Câu ' + (r[2] + 1) + '</p><div data-w="' + r[2] + '"></div><div class="fb mix no">' + (r[1].hint ? '<div>' + r[1].hint + '</div>' : '') + (r[1].head ? '<b>' + r[1].head + '</b>' : '') + r[1].html + '</div></div>'; }).join('') : '');
      $$('[data-w]', box).forEach(function (e) { var j = +e.dataset.w; card(e, items[j], { val: ans[j], show: 1, on: function () {} }); }); scrollTo(0, 0);
    }
    draw(); tm = setInterval(clock, 500); H.stopPage = function () { clearInterval(tm); };
  };
})();
