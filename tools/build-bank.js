/* Dựng kho bài tập data/bt-<bài>.json từ: bài tập trong bài khóa, sách bài tập (phiếu web Huyen Dieu), câu ví dụ, nội dung soạn thêm.
   Chạy sau build-data.js: node tools/build-bank.js <thư mục huyen-dieu> */
const fs = require('fs'), path = require('path');
const SRC = path.resolve(process.argv[2] || '../huyen-dieu'), OUT = path.resolve(__dirname, '..');
global.window = {}; ['data.js', 'tests1.js', 'tests2.js', 'tests3.js', 'sheets-extra.js'].forEach(f => require(path.join(SRC, f))); require(path.join(OUT, 'data/index.js'));
const X = require('./soan-them.js'), { HSK_INDEX: IDX, HSK_WORDS: WORDS, HSK_DICT: DICT, HD_SHEETS: SHEETS } = window;
const lid = i => { i = String(i); return i.includes('-') ? i : '1-' + i; };
const POS = {}; [].concat(window.HD_LESSONS, window.HD_LESSONS2, window.HD_LESSONS3).forEach(l => l.words.forEach(w => { POS[lid(l.id) + w[0]] = w[4] || ''; }));
const ZH = /[\u4e00-\u9fff]/, isZh = s => ZH.test(s) && !/[A-Za-z\u00c0-\u1ef9]/.test(s);
let seed = 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = s => String(s).replace(/[^\u4e00-\u9fffA-Za-z0-9]/g, '');
function seg(s) { const o = []; let i = 0; while (i < s.length) { if (!ZH.test(s[i])) { i++; continue; } let n = Math.min(6, s.length - i); for (; n > 1; n--) if (DICT[s.substr(i, n)]) break; o.push(s.substr(i, n)); i += n; } return o; }
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
const copied = new Set(), miss = new Set();
const cp = f => { if (!f) return ''; const a = path.join(SRC, f), b = path.join(OUT, f); if (!fs.existsSync(a)) { miss.add(f); return ''; } copied.add(f); if (!fs.existsSync(b)) { fs.mkdirSync(path.dirname(b), { recursive: true }); fs.copyFileSync(a, b); } return f; };
const shortVi = v => { const s = String(v).replace(/\([^)]*\)/g, '').split(/[;,]/)[0].trim(); return s || String(v).replace(/[()]/g, ''); };
const clean = w => String(w).split(/[\/（(、]/)[0].replace(/[^\u4e00-\u9fff]/g, '');
const TM = { a: 'āáǎàa', e: 'ēéěèe', i: 'īíǐìi', o: 'ōóǒòo', u: 'ūúǔùu', ü: 'ǖǘǚǜü' };
function toneAlts(py) { const at = []; [...py].forEach((c, i) => { for (const k in TM) { const t = TM[k].indexOf(c); if (t >= 0 && t < 4) at.push([i, k, t]); } }); const o = new Set(); if (!at.length) return []; for (let t = 0; t < 60 && o.size < 3; t++) { const a = [...py]; const [i, k, old] = at[Math.floor(rnd() * at.length)]; a[i] = TM[k][(old + 1 + Math.floor(rnd() * 3)) % 4]; const s = a.join(''); if (s !== py) o.add(s); } return [...o]; }
const choice = (right, wrong, o) => { const all = shuf([right].concat(wrong)); return Object.assign({ k: 'choice', opts: all, a: all.indexOf(right) }, o); };

/* chỉ giữ câu sửa lỗi mà học sinh suy ra được đáp án: không thiếu cả cụm từ */
const fixable = (w, r) => { const a = norm(w), b = norm(r); if (b.length < 5 || b.length - a.length > 1 || a.length - b.length > 4) return false; const c = [...b]; let k = 0; [...a].forEach(x => { const i = c.indexOf(x); if (i >= 0) { c.splice(i, 1); k++; } }); return c.length <= 2 && k / b.length >= .7; };
/* ---- nguồn: câu có bản dịch ---- */
const strip = v => String(v || '').replace(/\s*\([^)]*\)\s*$/, '').trim();
function keyOf(title) { return X.KHOA.find(k => title.includes(k[0])); }
function blank(zh, parts) { let i = 0, out = '', got = []; for (const p of parts) { const alts = p.split('|').map(a => [a, zh.indexOf(a, i)]).filter(a => a[1] >= 0).sort((a, b) => a[1] - b[1] || b[0].length - a[0].length); if (!alts.length) return null; const [w, j] = alts[0]; out += zh.slice(i, j) + '___'; i = j + w.length; got.push(w); } return [out + zh.slice(i), got]; }
let total = {}; const META = {};
const askOf = (it, p, pass, vi2, fx) => { const n = String(p.note || '').replace(/^(Câu|Các câu) \d[^:]*:\s*/, ''); if (pass) return 'Đọc rồi trả lời bằng chữ Hán'; if (vi2) return 'Dịch sang tiếng Trung'; if (fx) return 'Câu này sai. Gõ lại cho đúng'; if (it.vi) return it.vi; if (n && n.length < 140) return n; return String(p.title || '').replace(/^Phần\s*[\wIVX]+[.:]?\s*[—-]?\s*/, '') || 'Gõ câu trả lời bằng chữ Hán'; };
/* ---- phiếu bài tập cô đã giao ở web cũ: giữ nguyên từng phiếu, từng phần ---- */
function sheetOf(s) {
  const LET = /^[A-H]$/, parts = (s.parts || []).map(p => {
    const imgs = (p.imgs || []).map(cp), items = [];
    (p.items || []).forEach(it => {
      const img = it.img ? cp(it.img) : '', x = {}; if (img) x.img = img; if (it.exp) x.exp = it.exp; if (it.pass) x.pass = it.pass; if (it.vi) x.vi = it.vi;
      if (it.trans) { delete x.vi; items.push({ k: 'write', ask: it.vi ? 'Dịch đoạn văn sau sang tiếng Trung' : it.q, p: it.vi || '', a: it.a, long: 1, ...x }); return; }
      if (it.sent) { items.push({ k: 'sent', ask: 'Đặt một câu có từ này, dựa vào tranh', p: it.word, w1: it.word, a: '', ...x }); return; }
      if (it.fields) { it.fields.forEach(f => items.push({ k: 'write', ask: f.label, p: it.q, a: f.a[0], acc: f.a, ...x })); return; }
      if (it.opts) { let op = it.opts.slice(); if (op.every(o => LET.test(o))) { if (p.box && p.box.length) op = op.map((o, j) => p.box[j] == null ? '(câu ví dụ)' : p.box[j]); else if (imgs.length === op.length && imgs.every(Boolean)) x.io = imgs; } if (!(it.a >= 0) || !op[it.a]) return; if (it.audio) x.hear = { w: '', au: cp(it.audio) }; items.push({ k: 'choice', q: String(it.q || '').replace(/（\s*）/g, '___'), opts: op, a: it.a, ...x, ...(it.sub ? { ask: it.sub } : {}) }); return; }
      if (it.w) { const A = [].concat(it.a); items.push({ k: 'order', tok: it.w.filter(t => /[\u4e00-\u9fffA-Za-z0-9]/.test(t)), a: A, ...x }); return; }
      if (it.a) { const A = [].concat(it.a), show = it.show || A.find(a => !/^re:/.test(a)) || ''; if (!show) return; items.push({ k: 'write', ...(it.py ? { ask: 'Gõ chữ Hán đọc là ' + it.py, short: 1 } : {}), p: String(it.q || '').replace(/（\s*）/g, '___'), a: show, acc: A, ...(it.pre ? { pre: it.pre } : {}), ...x }); }
    });
    const o = { title: String(p.title || '').replace(/^Phần\s*([\wIVX]+)[.:]?\s*[—-]?\s*/, ''), items }; if (p.note) o.note = p.note; if (p.passage) o.passage = p.passage; if (p.ex) o.ex = p.ex; return o;
  }).filter(p => p.items.length);
  const o = { id: s.id, title: s.title.replace(/\s+/g, ' '), parts }; if (s.audio) o.audio = cp(s.audio); return o;
}
for (const l of IDX) {
  const id = l.id, L = JSON.parse(fs.readFileSync(path.join(OUT, 'data', id + '.json'))), ws = WORDS[id].map(w => ({ raw: w[0], w: clean(w[0]), py: w[1], vi: w[2], au: w[3], pos: POS[id + w[0]] || '' })).filter(w => w.w);
  const li = IDX.indexOf(l), prev = IDX.slice(Math.max(0, li - 2), li + 1).reduce((a, x) => a.concat(WORDS[x.id].map(w => ({ w: clean(w[0]), py: w[1], vi: w[2], pos: POS[x.id + w[0]] || '' }))), []).filter(w => w.w);
  const B = { tu: [], np: [], dien: [], doan: [], xep: [], dich: [], loi: [], doc: [], tranh: [], viet: [], cap: [], hoi: [], dong: [], ngc: [] }, nghe = [];
  const push = (k, x) => { B[k].push(x); };
  const dayOfWord = w => { const i = L.days.findIndex(d => (d.words || []).some(y => clean(y.w) === w)); return i < 0 ? 1 : i + 1; };
  /* 1. từ vựng */
  const sentOf = {}; L.days.forEach(d => (d.words || []).forEach(w => { const o = []; (w.lines || []).forEach(x => { if (isZh(x) && !/[→✗｜]/.test(x)) o.push([x, '']); }); (w.ex || []).forEach(x => o.push([x[0], x[2]])); sentOf[clean(w.w)] = o; }));
  ws.forEach(w => {
    const oth = (n, f) => shuf(prev.filter(x => x.w !== w.w && shortVi(x.vi) !== shortVi(w.vi) && (!f || f(x)))).filter((x, i, a) => a.findIndex(y => y.w === x.w || shortVi(y.vi) === shortVi(x.vi)) === i).slice(0, n), d = dayOfWord(w.w), m = { w: w.w, d }, say = { w: w.w, au: w.au || '' }, ex = w.w + ' ' + w.py + ': ' + w.vi;
    push('tu', choice(shortVi(w.vi), oth(3).map(x => shortVi(x.vi)), { ask: 'Từ này nghĩa là gì?', q: w.w, exp: ex, say, ...m }));
    push('tu', choice(w.w, oth(3).map(x => x.w), { ask: 'Chọn chữ Hán đúng nghĩa', q: w.vi, exp: ex, say, ...m }));
    push('tu', choice(w.w, oth(3).map(x => x.w), { ask: 'Nghe và chọn từ', q: '', hear: say, exp: ex, ...m }));
    const t = toneAlts(w.py); if (t.length === 3 && !/\//.test(w.py)) push('tu', choice(w.py, t, { ask: 'Chọn pinyin đúng', q: w.w, exp: ex, say, ...m }));
    push('viet', { k: 'write', ask: 'Gõ chữ Hán của từ này', p: w.vi, a: w.w, exp: w.py, strict: 1, say, ...m });
    (sentOf[w.w] || []).slice(0, 3).forEach(s => { const c = s[0].split(w.w).length - 1; if (c !== 1 || norm(s[0]).length < w.w.length + 2) return; const df = oth(3, x => !s[0].includes(x.w) && x.pos !== w.pos), op = df.length === 3 ? df : oth(3, x => !s[0].includes(x.w)); push('dien', choice(w.w, op.map(x => x.w), { ask: 'Chọn từ điền vào chỗ trống', q: s[0].replace(w.w, '___'), vi: s[1] || '', exp: w.w + ': ' + w.vi, ...m })); });
  });
  /* 2. ngữ pháp: câu có sẵn + câu soạn từ ví dụ */
  const SEN = [], addS = (zh, vi, d, g) => { zh = String(zh).trim(); vi = strip(vi); if (!vi || !isZh(zh) || /[→✗✓（(：]/.test(zh) || (zh.match(/[。？！]/g) || []).length > 1) return; if (!SEN.some(s => s.zh === zh)) SEN.push({ zh, vi, d, g }); };
  L.days.forEach((x, i) => {
    (x.ex || []).forEach(t => conv(t, 'np', { g: t.g, d: i + 1 }));
    (x.gram || []).forEach(g => { const gt = /Mẫu câu/.test(g.badge) ? '' : g.title; (g.ex || []).forEach(e => addS(e.zh, e.vi, i + 1, gt)); (g.uses || []).forEach(u => { const v = String(u[1] || '').split(' — ')[1]; if (u[2] && v) addS(u[2], v, i + 1, gt); });
      (g.notes || []).forEach(n => { if (!Array.isArray(n) || n.length < 3) return; const A = n[1].replace(/✗/g, '').trim(), Z = n[2].replace(/[✗✓→]/g, '').trim(); const a = A.split(/\s*[／\/]\s*/), z = Z.split(/\s*[／\/]\s*/); if (a.length !== z.length) return; a.forEach((w, j) => { const r = z[j].replace(/\([^)]*\)/g, '').trim(), e = n[0].replace(/[:：]\s*$/, ''); w = w.replace(/\([^)]*\)/g, '').trim(); if (!isZh(w) || !isZh(r) || norm(w) === norm(r) || /…/.test(w + r)) return; push('np', choice(r, [w], { ask: 'Câu nào đúng?', q: '', exp: e, g: gt, d: i + 1 })); if (fixable(w, r)) push('loi', { k: 'write', ask: 'Câu này sai. Gõ lại cho đúng', p: w, a: r, exp: e, g: gt, d: i + 1 }); }); }); });
  });
  L.days.forEach((x, i) => { if (x.text) x.text.lines.forEach(t => addS(t.zh, t.vi, i + 1, '')); (x.words || []).forEach(w => (w.ex || []).forEach(e => addS(e[0], e[2], i + 1, ''))); });
  const nd = Math.max(1, L.days.length - 1); (X.CAU[id] || []).forEach((c, i) => { const t = seg(c[0]), d = L.days.findIndex(x => (x.words || []).some(w => t.includes(clean(w.w)))); addS(c[0], c[1], d < 0 ? i % nd + 1 : d + 1, ''); });
  SEN.forEach((s, si) => {
    const m = { d: s.d }; if (s.g) m.g = s.g; const tk = seg(s.zh), kw = s.g && keyOf(s.g);
    if (kw) { const b = blank(s.zh, kw[1]); if (b && !(kw[0] === '越A越B' && s.zh.includes('越来越'))) { const r = b[1].join('……'), w = kw[2].map(x => x.replace('……', '……')).filter(x => x !== r).slice(0, 3); push('np', choice(r, w, { ask: 'Điền vào chỗ trống', q: b[0], vi: s.vi, exp: s.zh, ...m })); } }
    if (l.lv < 3) { const f = tk.map((t, i) => [t, i]).filter(t => X.HUTU[t[0]] && tk.filter(y => y === t[0]).length === 1 && s.zh.split(t[0]).length === 2); shuf(f).slice(0, 2).forEach(t => push('np', choice(t[0], X.HUTU[t[0]].filter(h => h !== t[0]), { ask: 'Điền vào chỗ trống', q: s.zh.replace(t[0], '___'), vi: s.vi, exp: s.zh, ...m, w: t[0] }))); }
    const o3 = shuf(SEN.filter(y => y !== s && Math.abs(y.vi.length - s.vi.length) < 30)).slice(0, 2); if (o3.length === 2 && (s.g || l.lv < 3)) push('np', choice(s.vi, o3.map(y => y.vi), { ask: 'Câu này nghĩa là gì?', q: s.zh, exp: '', ...m }));
    if (tk.length >= 3 && tk.length <= 9 && !/[0-9A-Za-z]/.test(s.zh)) push('xep', { k: 'order', ask: 'Sắp xếp thành câu', hint: s.vi, tok: tk, a: [s.zh], ...m });
    if (norm(s.zh).length <= 22 && !/\d{3}/.test(s.zh)) push('dich', { k: 'write', ask: 'Dịch sang tiếng Trung', p: s.vi, a: s.zh, tr: 1, ...m });
  });
  /* 3. bài tập tổng hợp trong bài khóa */
  const rv = L.days[L.days.length - 1].sets || [];
  rv.forEach(s => s.items.forEach(t => conv(t, { fill: 'dien', order: 'xep', trans: 'dich', read: 'doc', gram: 'np', quiz: 'dien', talk: 'tranh' }[s.kind], {})));
  function conv(t, k, m) {
    if (t.k === 'cloze') return push('doan', { k: 'cloze', passage: t.passage, bank: t.bank, a: t.a });
    if (t.k === 'fill') return push('dien', { ask: 'Chọn từ điền vào chỗ trống', k: 'choice', q: t.q, opts: t.bank, a: t.bank.indexOf(t.a), w: t.a });
    if (t.k === 'order') return push(k === 'np' ? 'np' : 'xep', { ...t, q: undefined, ask: 'Sắp xếp thành câu', ...m });
    if (t.k === 'choice') { const c = { ...t, ...m }; if (!c.ask) c.ask = c.pass ? 'Đọc rồi chọn đáp án đúng' : /Câu nào|đúng\?|SAI/.test(c.q || '') ? 'Đọc kỹ từng câu' : /_/.test(c.q || '') ? 'Chọn từ điền vào chỗ trống' : 'Chọn đáp án đúng'; if (/^\s*$|^图/.test(c.q || '') && !c.img) c.q = c.q || ''; return push(k, c); }
    /* câu tự do: máy chấm được câu dịch và câu sửa lỗi, còn lại đổi thành ghép từ */
    const a = t.a.trim(), img = t.img ? { img: t.img } : {};
    if (/改错|[Ss]ửa/.test(t.q) && isZh(t.p) && isZh(a)) return fixable(t.p, a) && push('loi', { k: 'write', ask: 'Câu này sai. Gõ lại cho đúng', p: t.p, a, ...m });
    if (!isZh(a) || /\n|……/.test(a) || (/\d/.test(a) && k !== 'dich')) return;
    if (!ZH.test(t.p) && /[a-zà-ỹ]/i.test(t.p) && k === 'dich') return push('dich', { k: 'write', ask: 'Dịch sang tiếng Trung', p: t.p, a, tr: 1, ...m });
    const tk = seg(a); if (tk.length < 1 || tk.length > 11) return; const ex = shuf(ws.filter(w => !a.includes(w.w))).slice(0, 2).map(w => w.w);
    push(k === 'np' ? 'np' : 'tranh', { k: 'build', ask: /_/.test(t.p) ? 'Chọn từ để hoàn thành câu' : 'Ghép thành câu trả lời', p: t.p, tok: tk.concat(ex), n: tk.length, a: [a], ...img, ...m });
  }
  /* 3b. dạng bài từ hội thoại: điền lời thoại, xếp lại hội thoại, nghe câu; nối cặp từ vựng */
  const TX = L.days.map((d, i) => d.text && { d: i + 1, prose: d.text.prose, L: d.text.lines.filter(x => x.zh) }).filter(Boolean);
  TX.forEach(t => {
    const ln = t.L, other = TX.filter(y => y !== t).reduce((a, y) => a.concat(y.L.map(x => x.zh)), []).filter(z => norm(z).length > 3);
    if (!t.prose && ln.length >= 3 && ln.every(x => x.who)) {
      for (let i = 1; i < ln.length; i++) { const r = ln[i].zh, w = shuf(other.filter(z => z !== r && Math.abs(z.length - r.length) < 14)).slice(0, 2); if (w.length < 2 || norm(r).length < 2) continue; const a = Math.max(0, i - 2); push('hoi', choice(r, w, { ask: 'Chọn câu nói còn thiếu', chat: ln.slice(a, i + 2).map(x => [x.who, x.zh]), miss: i - a, exp: ln[i].vi, d: t.d })); }
      for (let i = 0; i + 4 <= ln.length; i += 3) { const s = ln.slice(i, i + (ln.length - i < 6 ? Math.min(5, ln.length - i) : 4)).map(x => [x.who, x.zh]); if (new Set(s.map(x => x[1])).size === s.length) push('dong', { k: 'lines', ask: 'Xếp các câu thành đoạn hội thoại đúng thứ tự', L: s, d: t.d }); }
    }
    ln.forEach((x, i) => { const n = norm(x.zh).length; if (n < 4 || n > 24) return; const w = shuf(TX.reduce((a, y) => a.concat(y.L.map(q => q.vi)), []).filter(v => v && v !== x.vi)).slice(0, 2), hear = { w: x.zh, py: x.py }; if (w.length === 2 && x.vi) push('ngc', choice(x.vi, w, { ask: 'Nghe câu, chọn nghĩa', hear, exp: x.zh, d: t.d })); const tk = seg(x.zh); if (tk.length >= 3 && tk.length <= 8 && !/[0-9A-Za-z]/.test(x.zh)) push('ngc', { k: 'build', ask: 'Nghe rồi ghép lại câu vừa nghe', hear, tok: tk.concat(shuf(ws.filter(q => !x.zh.includes(q.w))).slice(0, 2).map(q => q.w)), n: tk.length, a: [x.zh], exp: x.vi, d: t.d }); });
  });
  L.days.forEach((d, i) => { if (!d.words || d.words.length < 2) return; const g = d.words.map(w => [clean(w.w), shortVi(w.vi)]).filter((x, j, a) => x[0] && a.findIndex(y => y[0] === x[0] || y[1] === x[1]) === j); for (let j = 0; j < g.length; j += 5) { let c = g.slice(j, j + 5); if (c.length < 4) c = c.concat(shuf(ws.map(w => [w.w, shortVi(w.vi)]).filter(x => !c.some(y => y[0] === x[0] || y[1] === x[1]))).slice(0, 5 - c.length)).filter((x, q, a) => a.findIndex(y => y[1] === x[1]) === q); if (c.length >= 3) push('cap', { k: 'pair', ask: 'Nối chữ Hán với nghĩa', P: c, d: i + 1 }); } });
  /* 4. đoạn văn điền từ */
  (X.DOAN[id] || []).forEach(p => { const [t, d] = p.split('|'), b = [...t.matchAll(/\[(.+?)\]/g)].map(x => x[1]); push('doan', { k: 'cloze', passage: t.replace(/\[.+?\]/g, '___'), bank: shuf(b.concat(d.split(' ').filter(Boolean))), a: b }); });
  function autoCloze(t, dd) { if (norm(t).length < 38) return; const c = shuf(ws.filter(w => t.split(w.w).length === 2 && !ws.some(y => y !== w && y.w.includes(w.w) && t.includes(y.w)))).sort((a, b) => b.w.length - a.w.length).slice(0, 7); if (c.length < 4) return; const at = c.map(w => [t.indexOf(w.w), w.w]).sort((a, b) => a[0] - b[0]); let o = '', i = 0; at.forEach(x => { o += t.slice(i, x[0]) + '___'; i = x[0] + x[1].length; }); const ex = shuf(ws.filter(w => !t.includes(w.w))).slice(0, 2).map(w => w.w); push('doan', { k: 'cloze', passage: o + t.slice(i), bank: shuf(at.map(x => x[1]).concat(ex)), a: at.map(x => x[1]), ...(dd ? { d: dd } : {}) }); }
  L.days.forEach((d, i) => { if (d.text) autoCloze(d.text.lines.map(x => (x.who ? x.who + '：' : '') + x.zh).join(d.text.prose ? '' : '\n'), i + 1); });
  [...new Set(B.doc.map(x => x.pass).filter(Boolean))].forEach(t => autoCloze(t));
  /* 5. câu hỏi bài khóa */
  const QS = []; L.days.forEach((d, i) => d.text && d.text.qs.forEach(q => { if (isZh(q[0]) && isZh(q[1])) QS.push({ q: q[0], a: q[1], d: i + 1, pass: d.text.lines.map(x => (x.who ? x.who + '：' : '') + x.zh).join(d.text.prose ? '' : '\n') }); }));
  if (QS.length > 3) QS.forEach(q => push('doc', choice(q.a, shuf(QS.filter(y => y !== q && y.a !== q.a)).slice(0, 2).map(y => y.a), { ask: 'Đọc bài khóa và chọn câu trả lời', pass: q.pass, q: q.q, exp: '', d: q.d })));
  /* 6. sách bài tập */
  SHEETS.filter(s => lid(s.lesson) === id && !/thi-thu|dich$/.test(s.id)).forEach(s => {
    const NP = [];
    (s.parts || []).forEach(p => {
      const imgs = (p.imgs || []).map(cp), LET = /^[A-H]$/, hear = s.audio && /听|Nghe/i.test(p.title + (p.note || '')); const G = [];
      (p.items || []).forEach(it => {
        if (it.sent || it.fields || it.trans) return; let op = it.opts, io = null; const img = it.img ? cp(it.img) : ''; if (it.img && !img) return;
        const pass = it.pass || p.passage || '', base = {}; if (pass) base.pass = pass; if (img) base.img = img; if (it.exp) base.exp = it.exp;
        if (op) {
          if (op.every(o => LET.test(o))) { if (p.box && p.box.length >= op.length - 1) { op = op.map((o, j) => p.box[j] == null ? o : p.box[j]); } else if (imgs.length === op.length && imgs.every(Boolean)) io = imgs; }
          const x = { k: 'choice', q: String(it.q || '').replace(/（\s*）|\(\s*\)/g, '___'), opts: op, a: it.a, ...base }; if (io) x.io = io;
          if (x.a == null || !op[x.a]) return; if (it.vi) x.vi = it.vi;
          if (hear || (s.audio && !it.q && !it.audio)) { G.push(x); return; } if (!it.q && !it.audio && !img) return;
          if (it.audio) { x.hear = { w: '', au: cp(it.audio) }; x.ask = 'Nghe và chọn'; push('tu', x); return; }
          x.ask = p.box && /[，。？！]/.test(p.box.join('')) ? 'Chọn câu đi với câu này' : io ? 'Chọn tranh đúng với câu' : pass ? 'Đọc rồi chọn đáp án đúng' : /___/.test(x.q) ? 'Chọn từ điền vào chỗ trống' : 'Chọn đáp án đúng';
          push(pass || /[，。？！]/.test((p.box || []).join('')) || io ? 'doc' : /___|（\d+）/.test(x.q) ? 'dien' : img ? 'tranh' : /pinyin|phiên âm/i.test(p.title) ? 'tu' : 'np', x);
        } else if (it.w) push('xep', { k: 'order', ask: 'Sắp xếp thành câu', tok: it.w, a: [].concat(it.a), ...base });
        else if (it.a && it.q) { const A = [].concat(it.a), show = it.show || A.find(a => !/^re:/.test(a)) || ''; if (!show || !ZH.test(show)) return; const q = String(it.q).replace(/（\s*）/g, '___');
          if (it.py) return push('viet', { k: 'write', ask: 'Gõ chữ Hán theo pinyin: ' + it.py, p: q, a: show, acc: A, strict: 1, short: 1, ...base });
          const vi2 = !ZH.test(q); const fx = /sai|sửa/i.test((p.title || '') + (p.note || '')); push(pass ? 'doc' : vi2 ? 'dich' : fx ? 'loi' : 'np', { k: 'write', ask: askOf(it, p, pass, vi2, fx), p: q, a: show, acc: A, ...(it.pre ? { pre: it.pre } : {}), ...base }); }
      });
      if (G.length) NP.push({ note: (p.note || p.title || '').replace(/^第.*?[：:]/, '').replace(/每题听两次。/, ''), items: G });
    });
    if (NP.length) nghe.push({ name: /Ngữ âm/.test(s.title) ? 'Nghe ngữ âm' : 'Nghe theo sách bài tập', audio: cp(s.audio), parts: NP });
  });
  /* dọn: rút gọn lựa chọn quá dài, bỏ trùng, gắn mã */
  Object.values(B).forEach(b => b.forEach(x => { if (x.k === 'choice' && !x.io && x.opts.length > 5) { const g = x.opts[x.a]; x.opts = shuf([g].concat(shuf([...new Set(x.opts.filter(o => o !== g))]).slice(0, 4))); x.a = x.opts.indexOf(g); } }));
  const seen = new Set(); Object.keys(B).forEach(k => { B[k] = B[k].filter(x => { if (x.k === 'choice') { if (new Set(x.opts).size !== x.opts.length || !(x.a >= 0)) return false; } if (x.k === 'cloze' && ((x.passage.match(/_{2,}/g) || []).length !== x.a.length)) return false; x.h = hash(k + (x.ask || '') + (x.q || '') + (x.p || '') + (x.passage || '') + (x.tok || x.opts || []).slice().sort().join('') + JSON.stringify(x.a) + JSON.stringify(x.P || x.L || x.chat || '') + (x.hear ? x.hear.w : '') + (x.k === 'choice' ? x.opts[x.a] : '')); if (seen.has(x.h)) return false; seen.add(x.h); Object.keys(x).forEach(f => { if (x[f] === '' || x[f] === undefined) delete x[f]; }); return true; }); total[k] = (total[k] || 0) + B[k].length; });
  fs.writeFileSync(path.join(OUT, 'data', 'bt-' + id + '.json'), JSON.stringify({ id, B, nghe }));
  const PH = SHEETS.filter(s => lid(s.lesson) === id).map(sheetOf).filter(s => s.parts.length); fs.writeFileSync(path.join(OUT, 'data', 'ph-' + id + '.json'), JSON.stringify(PH));
  const nn = nghe.reduce((a, n) => a + n.parts.reduce((b, p) => b + p.items.length, 0), 0); META[id] = { n: Object.fromEntries(Object.entries(B).map(([k, v]) => [k, v.length])), nghe: nn, ph: PH.map(s => [s.id, s.title, s.parts.reduce((a, p) => a + p.items.length, 0), s.audio ? 1 : 0]), d: L.days.map((_, i) => Object.keys(B).reduce((a, k) => a + B[k].filter(x => x.d === i + 1).length, 0)) };
  if (process.argv[3]) console.log(id.padEnd(5), Object.entries(B).map(([k, v]) => k + v.length).join(' '), 'nghe' + nghe.reduce((a, n) => a + n.parts.reduce((b, p) => b + p.items.length, 0), 0));
}
fs.writeFileSync(path.join(OUT, 'data', 'cham.js'), 'window.HSK_DONGNGHIA=' + JSON.stringify(X.DONGNGHIA.split('|').map(g => g.split(' '))) + ';\nwindow.HSK_BT=' + JSON.stringify(META) + ';\n');
/* kiểm tra: câu nào cũng phải có đề và có nội dung để trả lời */
let loi = 0; IDX.forEach(l => { const b = JSON.parse(fs.readFileSync(path.join(OUT, 'data', 'bt-' + l.id + '.json'))).B; Object.keys(b).forEach(k => b[k].forEach(x => { const has = x.q || x.p || x.hint || x.passage || x.hear || x.img || x.P || x.L || x.chat || x.k === 'order' || /Câu nào đúng/.test(x.ask || ''); if (!has || (!x.ask && x.k !== 'cloze')) { loi++; if (loi < 9) console.log('THIẾU ĐỀ', l.id, k, JSON.stringify(x).slice(0, 160)); } })); });
console.log('câu thiếu đề:', loi);
console.log('TỔNG', total, Object.values(total).reduce((a, b) => a + b, 0), 'file', copied.size, 'thiếu', [...miss].slice(0, 5));
