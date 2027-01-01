/* Dựng dữ liệu cho web Tự học HSK từ nội dung của web Huyen Dieu.
   Chạy: node tools/build-data.js <thư mục huyen-dieu>   → ghi data/index.js, data/<bài>.json, chép audio + ảnh cần dùng */
const fs = require('fs'), path = require('path');
const SRC = path.resolve(process.argv[2] || '../huyen-dieu'), OUT = path.resolve(__dirname, '..');
global.window = {};
['data.js', 'textbook.js', 'dict.js', 'nghe.js'].forEach(f => require(path.join(SRC, f)));
const W = window, TB = W.HD_TB, files = new Set();
const isZh = s => /^[\u4e00-\u9fff]+$/.test(s);
const own = f => fs.existsSync(path.join(OUT, f)) ? f : '';   /* file chỉ có ở web này */
const cp = f => { if (f && fs.existsSync(path.join(SRC, f))) { files.add(f); return f; } return ''; };
const lessons = [].concat(W.HD_LESSONS, W.HD_LESSONS2, W.HD_LESSONS3);
const DICT = {}, WORDS = {};
const addD = (w, py, vi) => { if (!isZh(w) || !vi) return; const d = DICT[w]; if (!d) DICT[w] = [py, vi]; else if (d[0] !== py && !d[0].includes(py)) { d[0] += ' / ' + py; d[1] += ' / ' + vi; } };
lessons.forEach(l => { const id = lid(l.id); WORDS[id] = l.words.map(w => { const c = String(w[0]).split(/[\/、（(]/)[0].replace(/[^\u4e00-\u9fff]/g, ''); addD(c, w[1], w[2]); return [w[0], w[1], w[2]].concat(cp(w[3]) ? [w[3]] : []); }); });
(W.HD_NGHE || []).forEach(a => a.lines.forEach(l => (l.words || []).forEach(w => { if (!DICT[w[0]]) addD(w[0], w[1], w[2]); })));
Object.assign(DICT, JSON.parse(fs.readFileSync(path.join(__dirname, 'them-tu.json'), 'utf8')));
function lid(i) { i = String(i); return i.includes('-') ? i : '1-' + i; }
const tbOf = id => TB[id.startsWith('1-') ? id.slice(2) : id];
function seg(s) { const o = []; let i = 0; while (i < s.length) { if (!/[\u4e00-\u9fff]/.test(s[i])) { let j = i; while (j < s.length && !/[\u4e00-\u9fff]/.test(s[j])) j++; o.push([s.slice(i, j), 0]); i = j; continue; } let n = Math.min(6, s.length - i); for (; n > 1; n--) if (DICT[s.substr(i, n)]) break; const w = s.substr(i, n); o.push([w, DICT[w] ? 1 : 2]); i += n; } return o; }
const miss = {};
const arr = a => (Array.isArray(a) ? a : [a]).map(String);
function tasksOf(list) {
  const o = []; let pass = '';
  (list || []).forEach(t => {
    const img = t.img ? cp(t.img) : ''; if (t.pass) pass = t.pass;
    if (t.t === 'choice') { const x = { k: 'choice', q: t.q, opts: t.opts, a: t.a, exp: t.exp || '' }; if (pass) x.pass = pass; if (img) x.img = img; o.push(x); }
    else if (t.t === 'order') o.push({ k: 'order', q: t.q, tok: t.tok, a: arr(t.a) });
    else if (t.t === 'open') (t.items || []).forEach(i => { if (!i[1]) return; const x = { k: 'write', q: t.q, p: String(i[0]), a: String(i[1]) }; if (img) x.img = img; o.push(x); });
  });
  return o;
}
const isNote = g => /Mẫu câu/.test(g.badge || '');
const cleanG = g => { const x = { title: g.title, sub: g.sub || '', badge: g.badge || '' }; ['intro', 'formula', 'keys', 'uses', 'compare', 'notes', 'ex'].forEach(k => { if (g[k] && g[k].length !== 0) x[k] = g[k]; }); return x; };
const INDEX = [];
lessons.forEach(l => {
  const id = lid(l.id), T = tbOf(id), lv = +id[0], n = +id.split('-')[1], words = WORDS[id], days = [], sents = [];
  const extraNote = {}; if (T && T.words) T.words.forEach(w => { extraNote[w.w] = w.lines || []; });
  const wrec = w => { const r = { w: w[0], py: w[1], vi: w[2] }; if (w[3]) r.au = w[3]; const d = (W.HD_DICT || {})[w[0]]; if (extraNote[w[0]] && extraNote[w[0]].length) r.lines = extraNote[w[0]]; else if (d) { if (d.gram) r.gram = d.gram; if (d.ex) r.ex = d.ex; } return r; };
  if (T) {
    const nT = T.texts.length, buckets = T.texts.map(() => []), used = new Set();
    if (T.words && T.texts[0].words) T.texts.forEach((t, i) => T.words.slice(t.words[0], t.words[1]).forEach(x => { const w = words.find(y => y[0] === x.w && !used.has(y)); if (w) { used.add(w); buckets[i].push(w); } }));
    words.forEach(w => { if (used.has(w)) return; const c = String(w[0]).split(/[\/（(]/)[0].replace(/[^\u4e00-\u9fff]/g, ''); let i = T.texts.findIndex(t => t.lines.some(x => (x.zh || "").includes(c))); if (i < 0) i = buckets.reduce((m, b, j) => b.length < buckets[m].length ? j : m, 0); used.add(w); buckets[i].push(w); });
    const gr = T.grammar || [], after = (g, i) => g.after == null ? Math.min(i, nT - 1) : g.after;
    T.texts.forEach((t, i) => {
      const gs = gr.filter((g, j) => after(g, j) === i);
      t.lines = t.lines; const text = { title: t.title, scene: t.scene || null, img: cp(t.img), audio: cp(t.audio) || own('audio/tb/' + id + '-' + (i + 1) + '.mp3'), prose: !!t.prose, qs: t.qs || [], lines: t.lines.filter(x => x.zh).map(x => ({ who: x.who || '', zh: x.zh, py: x.py, vi: x.vi, t: x.t })) };
      const ex = []; gs.forEach(g => tasksOf(g.tasks).forEach(x => { x.g = g.title; ex.push(x); }));
      days.push({ k: 'text', words: buckets[i].map(wrec), text, gram: gs.slice().sort((a, b) => isNote(a) - isNote(b)).map(cleanG), ex });
      t.lines.forEach(x => addSent(x.zh, x.py, x.vi));
    });
    gr.forEach(g => (g.ex || []).forEach(x => addSent(x.zh, x.py, x.vi)));
    const sets = [];
    (T.practice || []).forEach(p => {
      if (p.passage) sets.push({ name: 'Điền vào đoạn văn', kind: 'fill', items: [{ k: 'cloze', passage: p.passage, bank: p.bank, a: p.items.map(i => i[1]) }] });
      else sets.push({ name: 'Chọn từ điền vào câu', kind: 'fill', items: p.items.map(i => ({ k: 'fill', q: i[0], bank: p.bank, a: i[1] })) });
    });
    (T.extra || []).forEach(e => { const it = tasksOf(e.tasks); if (!it.length) return; const ti = e.title; const kind = /翻译/.test(ti) ? 'trans' : /阅读/.test(ti) ? 'read' : /连词/.test(ti) ? 'order' : /语法|专练/.test(ti) ? 'gram' : it.every(x => x.k === 'choice') ? 'quiz' : 'talk'; const nm = { trans: 'Dịch câu', read: 'Đọc hiểu', order: 'Sắp xếp câu', gram: 'Ngữ pháp tổng hợp', quiz: 'Trắc nghiệm', talk: 'Nhìn tranh, đặt câu' }[kind]; sets.push({ name: nm, kind, items: it }); });
    const M = []; sets.forEach(s => { const m = M.find(x => x.name === s.name); if (m) m.items = m.items.concat(s.items); else M.push(s); });
    days.push({ k: 'review', sets: M });
  } else {
    const c = Math.ceil(words.length / 6), per = Math.ceil(words.length / c);
    for (let i = 0; i < words.length; i += per) days.push({ k: 'words', words: words.slice(i, i + per).map(wrec), gram: [], ex: [] });
    days.push({ k: 'review', sets: [] });
  }
  function addSent(zh, py, vi) {
    if (!zh || !vi || /[A-Za-z0-9：—]/.test(zh) || (zh.match(/[。！？]/g) || []).length > 1 || (zh.match(/[，；]/g) || []).length > 1) return;
    vi = vi.replace(/\s*\([^)]*\)\s*$/, '').trim();
    const s = seg(zh), tok = s.filter(x => x[1]).map(x => x[0]); if (tok.length < 3 || tok.length > 7 || s.some(x => x[1] === 2)) return;
    if (!sents.some(x => x.zh === zh)) sents.push({ zh, py, vi, tok });
  }
  (require('./soan-them.js').CAU[id] || []).forEach(c => addSent(c[0], seg(c[0]).filter(x => x[1]).map(x => (DICT[x[0]] || [''])[0].split(' / ')[0]).join(' '), c[1]));
  days.forEach(d => { if (d.text) d.text.lines.forEach(x => seg(x.zh).forEach(y => { if (y[1] === 2) miss[y[0]] = (miss[y[0]] || 0) + 1; })); });
  const zh = l.zh, vi = l.topic || (T && T.vi) || '', py = (T && T.py) || '';
  fs.writeFileSync(path.join(OUT, 'data', id + '.json'), JSON.stringify({ id, zh, py, vi, days, sents }));
  const im = days.map(d => d.text && d.text.img).filter(Boolean)[0]; INDEX.push({ id, lv, n, zh, py, vi, full: !!T, img: im || '', days: days.map(d => d.k === 'review' ? { k: d.k, sets: d.sets.map(s => [s.name, s.items.length]) } : { k: d.k, w: d.words.map(w => w.w), g: d.gram.filter(g => !isNote(g)).map(g => g.title), ex: d.ex.length }) });
});
const NGHE = (W.HD_NGHE || []).map(a => ({ id: a.id, title: a.title, level: a.level, audio: cp(a.audio), img: cp(a.img), lines: a.lines.map(l => ({ p: l.p, zh: l.zh, py: l.py, vi: l.vi || '', t: l.t, words: l.words })) }));
fs.writeFileSync(path.join(OUT, 'data', 'nghe.json'), JSON.stringify(NGHE));
fs.writeFileSync(path.join(OUT, 'data', 'index.js'), '/* Tự sinh bởi tools/build-data.js. Không sửa tay. */\nwindow.HSK_INDEX=' + JSON.stringify(INDEX) + ';\nwindow.HSK_WORDS=' + JSON.stringify(WORDS) + ';\nwindow.HSK_DICT=' + JSON.stringify(DICT) + ';\nwindow.HSK_NGHE=' + JSON.stringify(NGHE.map(a => ({ id: a.id, title: a.title, img: a.img, n: a.lines.length, zh: a.lines[0].zh }))) + ';\n');
files.forEach(f => { const d = path.join(OUT, f); fs.mkdirSync(path.dirname(d), { recursive: true }); if (!fs.existsSync(d)) fs.copyFileSync(path.join(SRC, f), d); });
console.log('bài', INDEX.length, 'chặng', INDEX.reduce((a, l) => a + l.days.length, 0), 'file', files.size);
console.log('thiếu nghĩa:', Object.entries(miss).sort((a, b) => b[1] - a[1]).map(x => x[0] + x[1]).join(' '));
