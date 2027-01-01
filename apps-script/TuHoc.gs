/**
 * TỰ HỌC HSK · Máy chủ riêng của web tự học.
 * Dán vào Apps Script của một Google Sheet MỚI (không phải Sheet của web Huyen Dieu).
 * 1. Chạy hàm caiDat một lần và cấp quyền.
 * 2. Triển khai → Tùy chọn triển khai mới → Ứng dụng web. Thực thi bằng: Tôi. Ai có quyền truy cập: Bất kỳ ai.
 * Giáo viên đăng nhập bằng mã của web Huyen Dieu: máy chủ này hỏi lại web cũ xem mã có đúng là quản trị viên không.
 */
var WEB_CU = "https://script.google.com/macros/s/AKfycbzjr0qo0R-BsIqG0N8FRaYQ8Vec9UWCM6ZACsqBGeWzIlB0Zw3N4GVvzzURUEEISBTX/exec";
var BANG = {
  HS: ["HocSinh", ["Mã", "Họ tên", "Cấp được học", "Trạng thái", "Ghi chú", "Ngày tạo"]],
  TD: ["TienDo", ["Mã", "Họ tên", "Học gần nhất", "Đang học", "Ngày HSK1", "Ngày HSK2", "Ngày HSK3", "Chuỗi ngày", "Điểm", "Kiểm tra gần nhất", "Hay sai"]],
  KT: ["KiemTra", ["Thời gian", "Mã", "Họ tên", "Đề", "Điểm"]],
  LD: ["LuotDung", ["Ngày", "Lượt truy cập", "Lượt làm", "Người mới"]],
  DL: ["DuLieu", ["Mã", "Bản", "Cập nhật", "Tóm tắt", "Dữ liệu 1", "Dữ liệu 2", "Dữ liệu 3", "Dữ liệu 4", "Dữ liệu 5", "Dữ liệu 6", "Dữ liệu 7", "Dữ liệu 8"]]
};
var O_DAI = 45000, SO_O = 8;   /* mỗi ô Google Sheet chứa tối đa 50.000 ký tự nên dữ liệu được cắt nhỏ */

function caiDat() {
  PropertiesService.getScriptProperties().setProperty("SHEET", SpreadsheetApp.getActiveSpreadsheet().getId());
  Object.keys(BANG).forEach(function (k) { bang_(k); });
  bang_("DL").hideSheet();
  var t = UrlFetchApp.fetch(WEB_CU, { muteHttpExceptions: true }).getResponseCode();
  Logger.log("Xong. Kết nối web cũ: " + (t === 200 ? "được" : "lỗi " + t) + ". Bước tiếp theo: Triển khai → Tùy chọn triển khai mới → Ứng dụng web.");
}
function file_() { var id = PropertiesService.getScriptProperties().getProperty("SHEET"); return id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet(); }
function bang_(k) {
  var f = file_(), d = BANG[k], s = f.getSheetByName(d[0]);
  if (!s) { s = f.insertSheet(d[0]); s.getRange(1, 1, 1, d[1].length).setValues([d[1]]).setFontWeight("bold"); s.setFrozenRows(1); s.getRange(1, 1, s.getMaxRows(), d[1].length).setNumberFormat("@"); }
  return s;
}
function doGet() { return ContentService.createTextOutput("Máy chủ Tự học HSK đang chạy."); }
function doPost(e) {
  var o; try { o = xuLy_(JSON.parse(e.postData.contents)); } catch (err) { o = { ok: false, error: String(err) }; }
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/* ---------- tiện ích ---------- */
function ma_(c) { return String(c || "").trim().toUpperCase().slice(0, 40); }
function chu_(s, n) { s = String(s == null ? "" : s).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n || 80); return /^[=+\-@]/.test(s) ? "'" + s : s; }   /* không cho ô tính chạy công thức lạ */
function cap_(x) { var o = String(x || "").split(/[^123]+/).join("").split("").filter(function (c, i, a) { return a.indexOf(c) === i; }).sort(); return (o.length ? o : ["1", "2", "3"]).join(","); }
function capGhi_(x) { return "HSK " + cap_(x).split(",").join(" + "); }
function dong_(k, ma) { var s = bang_(k), n = s.getLastRow(); if (n < 2) return 0; var v = s.getRange(2, 1, n - 1, 1).getValues(); for (var i = 0; i < v.length; i++) if (ma_(v[i][0]) === ma) return i + 2; return 0; }
function hocSinh_() { var v = bang_("HS").getDataRange().getValues(), o = []; for (var i = 1; i < v.length; i++) if (v[i][0]) o.push({ code: ma_(v[i][0]), name: String(v[i][1]), lv: cap_(v[i][2]), active: String(v[i][3]) !== "Khóa", note: String(v[i][4] || ""), created: String(v[i][5] || "") }); return o; }
function maMoi_(co) { var A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", c; do { c = "TH-"; for (var i = 0; i < 5; i++) c += A.charAt(Math.floor(Math.random() * A.length)); } while (co[c]); co[c] = 1; return c; }
function khoa_(f) { var l = LockService.getScriptLock(); l.waitLock(20000); try { return f(); } finally { l.releaseLock(); } }
function gio_() { return Utilities.formatDate(new Date(), "Asia/Ho_Chi_Minh", "yyyy-MM-dd HH:mm"); }
function bam_(s) { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s)); }

/* giáo viên: hỏi web cũ, nhớ kết quả đúng trong 20 phút */
function giaoVien_(ma) {
  var c = CacheService.getScriptCache(), k = "gv" + bam_(ma); if (c.get(k)) return true;
  var r = JSON.parse(UrlFetchApp.fetch(WEB_CU, { method: "post", contentType: "text/plain", payload: JSON.stringify({ action: "login", code: ma }), followRedirects: true, muteHttpExceptions: true }).getContentText());
  if (r && r.ok && r.role === "teacher" && r.master !== false) { c.put(k, "1", 1200); return true; } return false;
}

function xuLy_(q) {
  var c = CacheService.getScriptCache(), ma = ma_(q.code), a = String(q.action || "");
  if ((+c.get("sai") || 0) >= 80) return { ok: false, error: "locked" };
  function sai() { c.put("sai", String((+c.get("sai") || 0) + 1), 600); return { ok: false, error: "auth" }; }
  if (a === "dem") return khoa_(function () { return dem_(q); });
  if (!ma) return { ok: false, error: "auth" };

  if (a === "login" || a === "sync") {
    var hs = hocSinh_().filter(function (x) { return x.code === ma && x.active; })[0]; if (!hs) return sai();
    if (a === "login") return { ok: true, name: hs.name, lv: hs.lv, data: doc_(ma) };
    return khoa_(function () { return ghi_(hs, q); });
  }
  if (a.indexOf("gv") !== 0) return { ok: false, error: "unknown" };
  if (!giaoVien_(ma)) return sai();
  if (a === "gvDem") return { ok: true, url: file_().getUrl(), today: ngay_(), rows: luot_() };
  if (a === "gvXem") {
    var td = {}; var v = bang_("DL").getDataRange().getValues(); for (var i = 1; i < v.length; i++) if (v[i][0]) { try { td[ma_(v[i][0])] = { at: String(v[i][2]), s: JSON.parse(v[i][3] || "{}") }; } catch (e) {} }
    return { ok: true, url: file_().getUrl(), students: hocSinh_().map(function (x) { var t = td[x.code]; x.at = t ? t.at : ""; x.s = t ? t.s : null; return x; }) };
  }
  if (a === "gvThem") return khoa_(function () {
    var co = {}, moi = []; hocSinh_().forEach(function (x) { co[x.code] = 1; });
    (q.list || []).slice(0, 200).forEach(function (x) { var ten = chu_(x.name, 60); if (!ten) return; var m = x.code ? ma_(x.code) : ""; if (m) { if (co[m] || !/^[A-Z0-9-]{3,40}$/.test(m)) return; co[m] = 1; } else m = maMoi_(co); bang_("HS").appendRow([m, ten, capGhi_(x.lv), "Hoạt động", chu_(x.note, 80), gio_()]); moi.push({ code: m, name: ten, lv: cap_(x.lv) }); });
    return { ok: true, created: moi };
  });
  if (a === "gvSua") return khoa_(function () {
    var r = dong_("HS", ma_(q.student)), s = bang_("HS"); if (!r) return { ok: false, error: "notfound" };
    if (q.active !== undefined) s.getRange(r, 4).setValue(q.active ? "Hoạt động" : "Khóa"); if (q.lv !== undefined) s.getRange(r, 3).setValue(capGhi_(q.lv)); if (q.name !== undefined && chu_(q.name, 60)) s.getRange(r, 2).setValue(chu_(q.name, 60)); return { ok: true };
  });
  return { ok: false, error: "unknown" };
}

/* ---------- đếm lượt khi web mở tự do: mỗi ngày một dòng, không lưu thông tin cá nhân ---------- */
function ngay_() { return Utilities.formatDate(new Date(), "Asia/Ho_Chi_Minh", "yyyy-MM-dd"); }
function luot_() { var v = bang_("LD").getDataRange().getValues(), o = []; for (var i = 1; i < v.length; i++) if (v[i][0]) o.push([v[i][0] instanceof Date ? Utilities.formatDate(v[i][0], "Asia/Ho_Chi_Minh", "yyyy-MM-dd") : String(v[i][0]), +v[i][1] || 0, +v[i][2] || 0, +v[i][3] || 0]); return o; }
function dem_(q) {
  var so = function (x, n) { return Math.max(0, Math.min(n, Math.floor(+x || 0))); }, v = so(q.v, 20), l = so(q.l, 100), m = so(q.m, 1); if (!(v + l)) return { ok: true };
  var s = bang_("LD"), n = s.getLastRow(), d = ngay_(), c = n > 1 ? luot_().pop() : null;
  if (c && c[0] === d) s.getRange(n, 2, 1, 3).setValues([[c[1] + v, c[2] + l, c[3] + m]]); else s.getRange(n + 1, 1, 1, 4).setValues([[d, v, l, m]]);
  return { ok: true };
}

/* ---------- tiến độ của học sinh ---------- */
function doc_(ma) { var r = dong_("DL", ma); if (!r) return { rev: 0, state: "" }; var v = bang_("DL").getRange(r, 1, 1, 4 + SO_O).getValues()[0]; return { rev: +v[1] || 0, state: v.slice(4).join("") }; }
function ghi_(hs, q) {
  var st = String(q.state || ""), cu = doc_(hs.code); if (st.charAt(0) !== "{" || st.length > O_DAI * SO_O) return { ok: false, error: "size" };
  if ((+q.rev || 0) !== cu.rev) return { ok: false, error: "rev", data: cu };   /* máy khác vừa lưu: trả bản mới để web gộp lại rồi gửi tiếp */
  var s = q.sum || {}, d = s.day || {}, ngan = function (a, n, l) { return (Array.isArray(a) ? a : []).slice(0, n).map(function (x) { return chu_(x, l); }); };
  var tests = (Array.isArray(s.tests) ? s.tests : []).slice(-20).map(function (t) { return { t: +t.t || 0, name: chu_(t.name, 60), sc: Math.max(0, Math.min(10, +t.sc || 0)) }; });
  var tom = { cur: chu_(s.cur, 80), lv: +s.lv || 1, day: { 1: +d[1] || 0, 2: +d[2] || 0, 3: +d[3] || 0 }, tot: s.tot && typeof s.tot === "object" ? { 1: +s.tot[1] || 0, 2: +s.tot[2] || 0, 3: +s.tot[3] || 0 } : {}, xp: +s.xp || 0, streak: +s.streak || 0, tests: tests, words: ngan(s.words, 20, 12), gram: ngan(s.gram, 10, 60) };
  var dl = bang_("DL"), r = dong_("DL", hs.code), truoc = [], hang = [hs.code, String(cu.rev + 1), gio_(), JSON.stringify(tom)]; if (r) try { truoc = (JSON.parse(dl.getRange(r, 4).getValue()).tests || []).map(function (t) { return t.t; }); } catch (e) {}
  for (var i = 0; i < SO_O; i++) hang.push(st.substr(i * O_DAI, O_DAI)); if (!r) r = dl.getLastRow() + 1; dl.getRange(r, 1, 1, hang.length).setNumberFormat("@").setValues([hang]);
  var td = bang_("TD"), k = dong_("TD", hs.code) || td.getLastRow() + 1, cuoi = tests[tests.length - 1];
  td.getRange(k, 1, 1, 11).setValues([[hs.code, hs.name, gio_(), tom.cur, tom.day[1], tom.day[2], tom.day[3], tom.streak, tom.xp, cuoi ? cuoi.name + ": " + cuoi.sc : "", tom.words.concat(tom.gram).join("、")]]);
  tests.filter(function (t) { return truoc.indexOf(t.t) < 0 && (truoc.length < 20 || t.t > truoc[0]); }).forEach(function (t) { bang_("KT").appendRow([Utilities.formatDate(new Date(t.t), "Asia/Ho_Chi_Minh", "yyyy-MM-dd HH:mm"), hs.code, hs.name, t.name, t.sc]); });
  return { ok: true, rev: cu.rev + 1, name: hs.name, lv: hs.lv };
}
