/* Tự học HSK · bản xem thử giao diện (dữ liệu mẫu) */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var code = ''; try { code = localStorage.getItem('thh-code') || ''; } catch (e) {}
  if (!code) { location.replace('index.html'); return; }
  $('code').textContent = code; $('me').firstChild.textContent = code.charAt(0);
  $('hello').textContent = 'Chào ' + code + ', hôm nay học gì?';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var skills = [['听', 'Nghe', 'Hai lượt, lượt đầu ẩn chữ', 'var(--mint-l)', '#0A6B4B'], ['说', 'Nói', 'Nghe mẫu, ghi âm, so lại', 'var(--coral-l)', '#8A2F0E'], ['读', 'Đọc', 'Chạm từ để xem nghĩa', 'var(--pri-l)', '#1E4DB7'], ['写', 'Viết', 'Tập viết từng nét', 'var(--sun-l)', '#6B5200'], ['词', 'Từ vựng', 'Thẻ ghi nhớ theo bài', 'var(--violet-l)', '#4C2FA8'], ['法', 'Ngữ pháp', 'Giải thích ngắn, có bài tập', 'var(--mint-l)', '#0A6B4B']];
  $('skills').innerHTML = skills.map(function (k) { return '<a class="card skill" href="#luyen-tap"><div class="ic zh" style="background:' + k[3] + ';color:' + k[4] + '">' + k[0] + '</div><div><b>' + k[1] + '</b><small>' + k[2] + '</small></div></a>'; }).join('');

  var games = [['连', 'Nối từ', 'Nối chữ Hán với nghĩa tiếng Việt.', '2 phút', 'Kỷ lục: 4/4 cặp', 'var(--mint-l)', '#0A6B4B'], ['认', 'Nhận mặt chữ', 'Nhìn pinyin hoặc nghĩa, chọn đúng chữ Hán.', '3 phút', 'Kỷ lục: 9/10', 'var(--pri-l)', '#1E4DB7'], ['听', 'Nghe và chọn', 'Nghe một từ, chọn chữ đúng.', '3 phút', 'Kỷ lục: 8/10', 'var(--coral-l)', '#8A2F0E'], ['排', 'Xếp câu', 'Kéo các từ vào đúng thứ tự.', '4 phút', 'Kỷ lục: 6/8', 'var(--sun-l)', '#6B5200'], ['快', 'Thử thách 60 giây', 'Trả lời thật nhanh, phá kỷ lục của chính mình.', '1 phút', 'Kỷ lục: 23 câu', 'var(--violet-l)', '#4C2FA8'], ['打', 'Gõ chữ Hán', 'Nhìn nghĩa, gõ lại chữ Hán.', '5 phút', 'Chưa chơi', '#E9EFF8', '#1F2A44']];
  $('games').innerHTML = games.map(function (g) { return '<a class="gm" href="#nhoi" style="background:' + g[5] + ';color:' + g[6] + '"><div class="t"><span class="zh">' + g[0] + '</span><small>' + g[3] + '</small></div><h3>' + g[1] + '</h3><p>' + g[2] + '</p><em>' + g[4] + '</em></a>'; }).join('');

  /* Nối từ */
  var pairs = [['最近', 'zuìjìn', 'gần đây'], ['常', 'cháng', 'thường'], ['习惯', 'xíguàn', 'thói quen'], ['健康', 'jiànkāng', 'khỏe mạnh']], order = [2, 0, 3, 1], sel = -1, done = [false, false, false, false];
  function showMsg(id, cls, t) { var m = $(id); m.className = 'msg ' + cls; m.textContent = t; }
  function drawGame() {
    $('gzh').innerHTML = pairs.map(function (p, i) { return '<button class="opt' + (done[i] ? ' ok' : sel === i ? ' sel' : '') + '" data-z="' + i + '"><span class="zh">' + p[0] + '</span><small>' + p[1] + '</small></button>'; }).join('');
    $('gvi').innerHTML = order.map(function (j) { return '<button class="opt' + (done[j] ? ' ok' : '') + '" data-v="' + j + '">' + pairs[j][2] + '</button>'; }).join('');
    $('gcount').textContent = done.filter(Boolean).length + ' / 4 cặp';
  }
  $('gzh').addEventListener('click', function (e) { var b = e.target.closest('[data-z]'); if (!b) return; var i = +b.dataset.z; if (done[i]) return; sel = i; $('gmsg').className = 'msg hide'; drawGame(); });
  $('gvi').addEventListener('click', function (e) {
    var b = e.target.closest('[data-v]'); if (!b) return; var j = +b.dataset.v; if (done[j]) return;
    if (sel < 0) { showMsg('gmsg', 'info', 'Chọn chữ Hán ở cột trái trước nhé.'); return; }
    if (sel === j) { done[j] = true; sel = -1; $('gmsg').className = 'msg hide'; if (done.every(Boolean)) showMsg('gmsg', 'ok', 'Xong rồi! Bạn nhận +20 XP.'); }
    else { sel = -1; showMsg('gmsg', 'bad', 'Chưa khớp, thử lại nhé.'); }
    drawGame();
  });
  $('greset').addEventListener('click', function () { sel = -1; done = [false, false, false, false]; $('gmsg').className = 'msg hide'; drawGame(); });
  drawGame();

  /* Lộ trình */
  var T1 = { 1: 'AI小语，你好！', 2: '我叫李文', 3: '我是中国人', 4: '我有两个孩子', 5: '今天我休息', 6: '你的手机号是多少？', 7: '我晚上六点半下班', 8: '我爸爸也在医院工作', 9: '我明天上午在学校学习' }, T3 = { 6: '高铁上还可以点外卖', 7: '那条裙子比短裤更好看', 8: '今天我出院了' }, counts = { 1: 15, 2: 15, 3: 18 }, level = 3;
  function drawLessons() {
    $('lv').innerHTML = [1, 2, 3].map(function (v) { return '<button class="btn ' + (v === level ? 'on' : 'ghost') + '" data-l="' + v + '">HSK ' + v + '</button>'; }).join('');
    var h = '';
    for (var n = 1; n <= counts[level]; n++) {
      var zh = level === 1 ? T1[n] : level === 3 ? T3[n] : '', known = !!zh, tag = 'Đang chuẩn bị', bg = '#E9EFF8', fg = 'var(--sub)';
      if (known) { tag = (level === 1 && n <= 3) ? 'Đã học' : (level === 3 && n === 8) ? 'Đang học' : 'Chưa học'; }
      if (tag === 'Đã học') { bg = 'var(--mint-l)'; fg = '#0A6B4B'; } if (tag === 'Đang học') { bg = 'var(--pri)'; fg = '#fff'; }
      h += '<a class="card tl" href="#luyen-tap" style="opacity:' + (known ? 1 : .55) + '"><div class="n" style="background:' + bg + ';color:' + fg + '">' + n + '</div><div><div class="zh">' + esc(known ? zh : 'Bài ' + n) + '</div><small>' + tag + '</small></div></a>';
    }
    $('lessons').innerHTML = h;
  }
  $('lv').addEventListener('click', function (e) { var b = e.target.closest('[data-l]'); if (b) { level = +b.dataset.l; drawLessons(); } });
  drawLessons();

  /* Luyện kỹ năng */
  var tabs = [['listen', 'Nghe và đọc'], ['speak', 'Nói'], ['quiz', 'Bài tập']], tab = 'listen';
  function drawTabs() { $('tabs').innerHTML = tabs.map(function (t) { return '<button class="btn ' + (t[0] === tab ? 'on' : 'ghost') + '" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join(''); tabs.forEach(function (t) { $('p-' + t[0]).classList.toggle('hide', t[0] !== tab); }); }
  $('tabs').addEventListener('click', function (e) { var b = e.target.closest('[data-t]'); if (b) { tab = b.dataset.t; drawTabs(); } });
  drawTabs();

  var hs = [10, 18, 26, 14, 30, 22, 12, 28, 34, 20, 16, 30, 24, 10, 22, 32, 18, 26, 14, 28, 20, 12, 30, 24, 16, 26, 10, 18];
  $('wave').innerHTML = hs.map(function (h, i) { return '<i class="' + (i < 12 ? 'p' : '') + '" style="height:' + h + 'px"></i>'; }).join('');
  var playing = false; $('play').addEventListener('click', function () { playing = !playing; this.textContent = playing ? 'II' : '▶'; });
  var round = 1;
  function drawRound() { $('r1').style.cssText = round === 1 ? 'background:var(--ink);color:#fff' : 'background:#E9EFF8;color:var(--sub)'; $('r2').style.cssText = round === 2 ? 'background:var(--ink);color:#fff' : 'background:#E9EFF8;color:var(--sub)'; $('lock').classList.toggle('hide', round !== 1); $('txt').classList.toggle('hide', round !== 2); }
  $('go2').addEventListener('click', function () { round = 2; drawRound(); }); drawRound();

  function W(z, p, v) { return { z: z, p: p, v: v, k: 1 }; } function P(z) { return { z: z, k: 0 }; }
  var lines = [
    ['李文', 'Thiên Trung, dạo này hay thấy cậu đến nhà thi đấu.', [W('天中', 'Tiānzhōng', 'Thiên Trung (tên người)'), P('，'), W('最近', 'zuìjìn', 'gần đây'), W('常', 'cháng', 'thường'), W('看见', 'kànjiàn', 'nhìn thấy'), W('你', 'nǐ', 'bạn, cậu'), W('来', 'lái', 'đến'), W('体育馆', 'tǐyùguǎn', 'nhà thi đấu'), P('。')]],
    ['陈天中', 'Chiều nào mình cũng đến chạy bộ một tiếng.', [W('我', 'wǒ', 'tôi, mình'), W('每天', 'měitiān', 'mỗi ngày'), W('下午', 'xiàwǔ', 'buổi chiều'), W('都', 'dōu', 'đều'), W('来', 'lái', 'đến'), W('跑', 'pǎo', 'chạy'), W('一个小时', 'yí ge xiǎoshí', 'một tiếng đồng hồ'), W('步', 'bù', 'bộ (跑步: chạy bộ)'), P('。')]],
    ['李文', 'Thói quen vận động của cậu thật tốt.', [W('你', 'nǐ', 'bạn, cậu'), W('的', 'de', 'của'), W('运动', 'yùndòng', 'vận động, thể thao'), W('习惯', 'xíguàn', 'thói quen'), W('真', 'zhēn', 'thật, quá'), W('不错', 'búcuò', 'không tệ, tốt'), P('。')]]];
  var showVi = false;
  $('lines').innerHTML = lines.map(function (l) {
    return '<div class="line"><div class="wline"><span class="zh who">' + l[0] + '</span>' + l[2].map(function (w) { return w.k ? '<span class="w k" tabindex="0"><span class="tip"><b class="zh">' + w.z + '</b> · ' + esc(w.p) + '<br>' + esc(w.v) + '</span><span class="py">' + esc(w.p) + '</span><span class="z zh">' + w.z + '</span></span>' : '<span class="w"><span class="py"></span><span class="z zh">' + w.z + '</span></span>'; }).join('') + '</div><div class="vi hide">' + esc(l[1]) + '</div></div>';
  }).join('');
  $('tpy').addEventListener('click', function () { var off = $('lines').classList.toggle('nopy'); this.className = 'btn ' + (off ? 'ghost' : 'on'); });
  $('tvi').addEventListener('click', function () { showVi = !showVi; this.className = 'btn ' + (showVi ? 'on' : 'ghost'); [].forEach.call(document.querySelectorAll('.vi'), function (e) { e.classList.toggle('hide', !showVi); }); });
  var rec = false; $('rec').addEventListener('click', function () { rec = !rec; this.textContent = rec ? 'Dừng ghi âm' : 'Ghi âm'; this.style.background = rec ? 'var(--coral)' : '#fff'; this.style.color = rec ? '#fff' : 'var(--coral)'; });

  var picked = -1;
  function drawQuiz() {
    $('qopts').innerHTML = ['没有', '不比', '很比'].map(function (z, i) { var c = picked >= 0 && i === 1 ? ' ok' : picked === i ? ' bad' : ''; return '<button class="opt zh' + c + '" data-q="' + i + '">' + z + '</button>'; }).join('');
    if (picked < 0) { $('qmsg').className = 'msg hide'; return; }
    if (picked === 1) showMsg('qmsg', 'ok', 'Chính xác. 不比 nghĩa là không hơn: hai người bằng nhau, hoặc hơn kém rất ít.'); else showMsg('qmsg', 'bad', 'Chưa đúng. 没有 nghĩa là kém hơn rõ ràng, còn trong câu 比 không dùng 很. Thử lại nhé.');
  }
  $('qopts').addEventListener('click', function (e) { var b = e.target.closest('[data-q]'); if (b) { picked = +b.dataset.q; drawQuiz(); } }); drawQuiz();

  /* Thư viện nghe */
  var lib = [['HSK 1', '3 đoạn', '我叫李文', 'Tôi tên là Lý Văn'], ['HSK 1', '3 đoạn', '我有两个孩子', 'Tôi có hai đứa con'], ['HSK 1', '3 đoạn', '今天我休息', 'Hôm nay tôi nghỉ'], ['HSK 3', '4 đoạn', '高铁上还可以点外卖', 'Trên tàu cao tốc vẫn đặt được đồ ăn'], ['HSK 3', '4 đoạn', '那条裙子比短裤更好看', 'Chiếc váy đó đẹp hơn quần soóc'], ['HSK 3', '4 đoạn', '今天我出院了', 'Hôm nay tôi xuất viện rồi']];
  var heard = load('thh-heard', [false, true, true, false, false, false]);
  function drawBooks() {
    $('books').innerHTML = lib.map(function (b, i) { return '<div class="bk"><div class="m"><span>' + b[0] + '</span><span style="color:#B7C4DE">' + b[1] + '</span></div><div class="zh">' + b[2] + '</div><p>' + b[3] + '</p><button data-b="' + i + '" class="' + (heard[i] ? 'd' : '') + '">' + (heard[i] ? 'Đã nghe' : 'Đánh dấu đã nghe') + '</button></div>'; }).join('');
    $('hc').textContent = heard.filter(Boolean).length;
    $('heard').textContent = heard[5] ? 'Đã đánh dấu đã nghe' : 'Đánh dấu đã nghe'; $('heard').className = 'btn ' + (heard[5] ? 'on' : 'ghost');
  }
  $('books').addEventListener('click', function (e) { var b = e.target.closest('[data-b]'); if (b) { var i = +b.dataset.b; heard[i] = !heard[i]; save('thh-heard', heard); drawBooks(); } });
  $('heard').addEventListener('click', function () { heard[5] = !heard[5]; save('thh-heard', heard); drawBooks(); });
  drawBooks();

  var badges = [['初', 'Bước đầu', 'Hoàn thành bài đầu tiên', 'var(--mint-l)', '#0A6B4B', 1], ['五', '5 ngày liền', 'Học 5 ngày liên tiếp', 'var(--sun-l)', '#6B5200', 1], ['听', 'Tai thính', 'Nghe 10 bài', 'var(--pri-l)', '#1E4DB7', .5], ['王', 'Vua nối từ', 'Nối đúng 20 cặp liền', 'var(--coral-l)', '#8A2F0E', .5]];
  $('badges').innerHTML = badges.map(function (b) { return '<div class="card bd" style="opacity:' + b[5] + '"><div class="ic zh" style="border-radius:50%;width:48px;height:48px;background:' + b[3] + ';color:' + b[4] + '">' + b[0] + '</div><div><b>' + b[1] + '</b><div style="font-size:12.5px;color:var(--sub)">' + b[2] + '</div></div></div>'; }).join('');
})();
