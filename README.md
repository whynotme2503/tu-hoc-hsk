# Tự học HSK

Web tự học tiếng Trung theo giáo trình New HSK 3.0. HTML, CSS, JavaScript thuần, không cần build. Chạy trên GitHub Pages (nhánh `main`, thư mục gốc).

- `index.html`: khung trang. `js/app.js`: các trang. `js/study.js`: bài khóa, ngữ pháp, bài tập. `js/games.js`: ba trò chơi. `js/core.js`: tiến độ, âm thanh, tách từ.
- `js/quiz.js`: máy chấm, chạy bài tập, bài nghe, kiểm tra 15 phút. `js/games2.js`: ba trò chơi thêm.
- `data/`: nội dung, sinh tự động. `data/bt-*.json` là kho bài tập. Đoạn văn, câu mẫu soạn thêm nằm ở `tools/soan-them.js`. `data/videos.js`: dán link video bài giảng cho từng ngày học.
- Cập nhật nội dung từ web Huyen Dieu: `node tools/build-data.js ../huyen-dieu && node tools/build-bank.js ../huyen-dieu`
- Trước mỗi lần đẩy lên GitHub, chạy `bash tools/phien-ban.sh` để máy học sinh tải đồng bộ bản mới.
- Chạy thử trên máy: `python3 -m http.server` rồi mở `http://localhost:8000`

Chưa có: kiểm tra mã học sinh thật (đang nhập mã nào cũng vào được). Tiến độ lưu trong trình duyệt.

Phông chữ: Phudu, Be Vietnam Pro, LXGW WenKai Screen (giấy phép OFL, xem trong `fonts/`).
