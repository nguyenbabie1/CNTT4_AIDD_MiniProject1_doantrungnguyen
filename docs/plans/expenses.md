# Plan: Sổ chi tiêu cá nhân (`expenses`)

**Spec:** `docs/specs/expenses.md`

### Task 1: Tiện ích định dạng tiền, kiểm tra tháng và chuẩn hóa mã

- **Files:**
  - Create: `src/format.js`
  - Modify: `src/app.js`
- **Interfaces:**
  - Consumes: `today` (`src/dates.js`), `USAGE` (`src/app.js`)
  - Produces: `formatNumber`, `formatMoney`, `isMonth`, `formatMonth`, `formatDayMonth`, `daysLeftInMonth`, `normalizeCode` (`src/format.js`), bộ điều phối lệnh `COMMANDS` trong `src/app.js`
- **Các bước:**
  1. Tạo `src/format.js` xuất các hàm: `formatNumber(n)` (ngăn hàng nghìn bằng dấu chấm, ví dụ `1510000` → `1.510.000`), `formatMoney(n)` (`1.510.000 đ`), `isMonth(s)` (đúng định dạng `YYYY-MM` và tháng `01..12`), `formatMonth(ym)` (`2026-12` → `12/2026`), `formatDayMonth(ymd)` (`2026-12-18` → `18/12`), `daysLeftInMonth(ymd)` (tính số ngày từ `ymd` đến hết tháng gồm cả ngày `ymd`, ví dụ `2026-12-18` → `14`), và `normalizeCode(s)` (bỏ khoảng trắng hai đầu, đưa về chữ thường).
  2. Cập nhật `src/app.js` thêm khung bảng điều phối `COMMANDS` và xử lý trường hợp không truyền lệnh hoặc lệnh không có trong `COMMANDS` thì trả `USAGE`, mã thoát `1`.
  3. Chạy các lệnh kiểm dưới đây rồi dừng để người duyệt đọc diff.
- Run: `node -e "const f=require('./src/format.js'); console.log([f.formatMoney(1510000), f.isMonth('2026-12'), f.isMonth('2026-13'), f.formatMonth('2026-12'), f.formatDayMonth('2026-12-18'), f.daysLeftInMonth('2026-12-18'), f.normalizeCode(' AN-UONG ')].join('|'))"`
- Expected: `1.510.000 đ|true|false|12/2026|18/12|14|an-uong`
- Run: `node scripts/try.js unknown`
- Expected: dòng đầu `Cách dùng:`, dòng cuối `mã thoát 1`

### Task 2: Lệnh list xem các khoản chi theo tháng

- **Files:**
  - Create: `src/list.js`
  - Modify: `src/app.js`
- **Interfaces:**
  - Consumes: `readData` (`src/store.js`), `today` (`src/dates.js`), `formatMoney`, `isMonth`, `formatMonth`, `formatDayMonth` (Task 1)
  - Produces: `listCommand(args)` (`src/list.js`)
- **Các bước:**
  1. Tạo `src/list.js` cài đặt `listCommand(args)`: nếu không truyền tháng thì lấy `today().slice(0, 7)`; kiểm tra `isMonth`, sai trả lỗi `Tháng không hợp lệ: <input>` (mã thoát `1`).
  2. Lọc giao dịch có `date.startsWith(month + '-')`, sắp xếp theo `date` tăng dần rồi theo `code` tăng dần; ánh xạ tên danh mục từ `categories.json`; ghi chú rỗng in `-`; không có khoản nào in `Tháng <MM/YYYY> chưa có khoản chi nào`; có khoản thì in từng dòng `<mã> | <dd/mm> | <tên> | <số tiền> | <ghi chú>` và dòng cuối `Tổng: <tổng tiền> (<n> khoản)`.
  3. Đăng ký lệnh `list` vào `COMMANDS` trong `src/app.js`.
  4. Chạy các lệnh kiểm dưới đây (phủ tiêu chí 1–4 của spec) rồi dừng để người duyệt đọc diff.
- Run: `node scripts/try.js list 2026-12`
- Expected: có dòng `GD015 | 11/12 | Đi lại | 50.000 đ | Đổ xăng`, dòng `GD014 | 16/12 | Ăn uống | 30.000 đ | -`, dòng `Tổng: 1.510.000 đ (13 khoản)`, `mã thoát 0`
- Run: `node scripts/try.js list`
- Expected: có dòng `GD004 | 01/12 | Ăn uống | 35.000 đ | Bún chả` và `Tổng: 1.510.000 đ (13 khoản)`, `mã thoát 0`
- Run: `node scripts/try.js list 2027-01`
- Expected: `Tháng 01/2027 chưa có khoản chi nào` và `mã thoát 0`
- Run: `node scripts/try.js list 2026-13`
- Expected: `Tháng không hợp lệ: 2026-13` và `mã thoát 1`

### Task 3: Lệnh total tổng hợp chi tiêu theo danh mục và hạn mức

- **Files:**
  - Create: `src/total.js`
  - Modify: `src/app.js`
- **Interfaces:**
  - Consumes: `readData` (`src/store.js`), `today` (`src/dates.js`), `formatNumber`, `formatMoney`, `isMonth` (Task 1)
  - Produces: `totalCommand(args)` (`src/total.js`)
- **Các bước:**
  1. Tạo `src/total.js` cài đặt `totalCommand(args)`: kiểm tra tháng như lệnh `list` (mặc định tháng của `today()`, sai báo `Tháng không hợp lệ: <input>`, mã thoát `1`).
  2. Cộng số tiền đã chi theo từng danh mục trong tháng, duyệt theo đúng thứ tự trong `categories.json`; tính phần trăm `Math.round((spent / limit) * 100)` (0,5 làm tròn lên); khi `spent > limit` thêm hậu tố ` vượt hạn mức`; dòng cuối `Tổng: <tổng tiền>`.
  3. Đăng ký lệnh `total` vào `COMMANDS` trong `src/app.js`.
  4. Chạy các lệnh kiểm dưới đây (phủ tiêu chí 5 của spec) rồi dừng để người duyệt đọc diff.
- Run: `node scripts/try.js total 2026-12`
- Expected:
```text
Ăn uống: 330.000 / 1.500.000 đ (22%)
Đi lại: 310.000 / 300.000 đ (103%) vượt hạn mức
Học tập: 350.000 / 500.000 đ (70%)
Giải trí: 430.000 / 400.000 đ (108%) vượt hạn mức
Khác: 90.000 / 200.000 đ (45%)
Tổng: 1.510.000 đ
mã thoát 0
```
- Run: `node scripts/try.js total 2026-13`
- Expected: `Tháng không hợp lệ: 2026-13` và `mã thoát 1`

### Task 4: Lệnh add ghi khoản chi mới và kiểm lỗi theo thứ tự

- **Files:**
  - Create: `src/add.js`
  - Modify: `src/app.js`
- **Interfaces:**
  - Consumes: `readData`, `writeData` (`src/store.js`), `today`, `isDate`, `formatDate` (`src/dates.js`), `formatMoney`, `normalizeCode` (Task 1)
  - Produces: `addCommand(args)` (`src/add.js`)
- **Các bước:**
  1. Tạo `src/add.js` cài đặt `addCommand(args)` kiểm tra lỗi đúng thứ tự hợp đồng: (1) thiếu tham số → `Cách dùng: node src/app.js add <ngày> <số tiền> <mã danh mục> [ghi chú]`; (2) `!isDate(date)` → `Ngày không hợp lệ: <date>`; (3) `date > today()` → `Không ghi khoản chi cho ngày sau hôm nay: <dd/mm/yyyy>`; (4) số tiền không khớp `/^\d+$/` hoặc `<= 0` → `Số tiền không hợp lệ: <rawAmount>`; (5) không tìm thấy danh mục theo `normalizeCode` → `Không có danh mục <rawCat.trim()>`.
  2. Khi hợp lệ: tính mã mới `GD` + số lớn nhất đang có cộng 1 định dạng đủ 3 chữ số (`padStart(3, '0')`), ghép ghi chú bằng một dấu cách (không có thì chuỗi rỗng), lưu qua `writeData('transactions', transactions)`, in `Đã thêm <mã>: <dd/mm/yyyy>, <tên danh mục>, <số tiền>`.
  3. Đăng ký lệnh `add` vào `COMMANDS` trong `src/app.js`.
  4. Chạy các lệnh kiểm dưới đây (phủ tiêu chí 6–10 của spec) rồi dừng để người duyệt đọc diff.
- Run: `node scripts/try.js add 2026-12-18 35000 AN-UONG Cơm trưa + list 2026-12`
- Expected: có `Đã thêm GD017: 18/12/2026, Ăn uống, 35.000 đ`, `GD017 | 18/12 | Ăn uống | 35.000 đ | Cơm trưa`, `Tổng: 1.545.000 đ (14 khoản)`, `mã thoát 0`
- Run: `node scripts/try.js add 2026-02-30 35k an-vat`
- Expected: `Ngày không hợp lệ: 2026-02-30` và `mã thoát 1`
- Run: `node scripts/try.js add 2026-12-19 35000 an-uong`
- Expected: `Không ghi khoản chi cho ngày sau hôm nay: 19/12/2026` và `mã thoát 1`
- Run: `node scripts/try.js add 2026-12-18 35k an-uong`
- Expected: `Số tiền không hợp lệ: 35k` và `mã thoát 1`
- Run: `node scripts/try.js add 2026-12-18 35000 an-vat`
- Expected: `Không có danh mục an-vat` và `mã thoát 1`

### Task 5: Lệnh delete xóa khoản chi của tháng hiện tại

- **Files:**
  - Create: `src/delete.js`
  - Modify: `src/app.js`
- **Interfaces:**
  - Consumes: `readData`, `writeData` (`src/store.js`), `today` (`src/dates.js`), `formatMonth`, `normalizeCode` (Task 1)
  - Produces: `deleteCommand(args)` (`src/delete.js`)
- **Các bước:**
  1. Tạo `src/delete.js` cài đặt `deleteCommand(args)` kiểm tra đúng thứ tự: (1) thiếu mã → `Cách dùng: node src/app.js delete <mã khoản chi>`; (2) không tìm thấy khoản chi khớp `normalizeCode` → `Không có khoản chi <rawCode.trim()>`; (3) tháng của khoản chi khác tháng `today()` → `Không xóa được <code gốc>: khoản chi tháng <MM/YYYY> đã chốt`.
  2. Khi hợp lệ: xóa khoản chi khỏi mảng, lưu qua `writeData('transactions', nextList)`, in `Đã xóa <code gốc>`.
  3. Đăng ký lệnh `delete` vào `COMMANDS` trong `src/app.js`.
  4. Chạy các lệnh kiểm dưới đây và `npm test` (phủ tiêu chí 11–13 của spec và 18/18 ca test hợp đồng) rồi dừng để người duyệt đọc diff.
- Run: `node scripts/try.js delete gd016 + list 2026-12`
- Expected: có `Đã xóa GD016` và `Tổng: 1.485.000 đ (12 khoản)`, `mã thoát 0`
- Run: `node scripts/try.js delete GD002`
- Expected: `Không xóa được GD002: khoản chi tháng 11/2026 đã chốt` và `mã thoát 1`
- Run: `node scripts/try.js delete GD999`
- Expected: `Không có khoản chi GD999` và `mã thoát 1`
- Run: `npm test`
- Expected: `18` pass, `0` fail

### Task 6: Lệnh remain ước tính mức chi mỗi ngày còn lại

- **Files:**
  - Create: `src/remain.js`
  - Modify: `src/app.js`
  - Modify: `AGENTS.md`
- **Interfaces:**
  - Consumes: `readData` (`src/store.js`), `today` (`src/dates.js`), `formatMoney`, `formatMonth`, `formatDayMonth`, `daysLeftInMonth`, `normalizeCode` (Task 1)
  - Produces: `remainCommand(args)` (`src/remain.js`)
- **Các bước:**
  1. Tạo `src/remain.js` cài đặt `remainCommand(args)`: lấy ngày `now = today()`, tháng hiện tại `month = now.slice(0, 7)`, số ngày còn lại `daysLeft = daysLeftInMonth(now)`.
  2. Nếu có truyền mã danh mục: tìm theo `normalizeCode`, không thấy báo `Không có danh mục <raw.trim()>` (mã thoát `1`); nếu thấy chỉ in tiêu đề `Tháng <MM/YYYY> (còn <daysLeft> ngày từ <dd/mm>):` và 1 dòng cho danh mục đó.
  3. Nếu không truyền mã: in tiêu đề, lần lượt từng danh mục theo `categories.json`, và dòng `Tổng:` dựa trên tổng hạn mức trừ tổng đã chi của tháng. Mỗi dòng chưa vượt in `<tên>: còn <số tiền> (~<mức/ngày> đ/ngày)` với mức ngày `Math.floor(remaining / daysLeft / 1000) * 1000`; đã vượt in `<tên>: đã vượt <số tiền vượt>`.
  4. Đăng ký lệnh `remain` vào `COMMANDS`, bổ sung dòng hướng dẫn `remain` vào `USAGE` trong `src/app.js`, và thêm lệnh `node scripts/try.js remain` vào mục `## Lệnh` của `AGENTS.md`.
  5. Chạy các lệnh kiểm dưới đây và `npm test` (phủ tiêu chí 14–17 của spec) rồi dừng để người duyệt đọc diff.
- Run: `node scripts/try.js remain`
- Expected:
```text
Tháng 12/2026 (còn 14 ngày từ 18/12):
Ăn uống: còn 1.170.000 đ (~83.000 đ/ngày)
Đi lại: đã vượt 10.000 đ
Học tập: còn 150.000 đ (~10.000 đ/ngày)
Giải trí: đã vượt 30.000 đ
Khác: còn 110.000 đ (~7.000 đ/ngày)
Tổng: còn 1.390.000 đ (~99.000 đ/ngày)
mã thoát 0
```
- Run: `node scripts/try.js remain AN-UONG`
- Expected: có `Tháng 12/2026 (còn 14 ngày từ 18/12):` và `Ăn uống: còn 1.170.000 đ (~83.000 đ/ngày)`, `mã thoát 0`
- Run: `node scripts/try.js remain di-lai`
- Expected: có `Tháng 12/2026 (còn 14 ngày từ 18/12):` và `Đi lại: đã vượt 10.000 đ`, `mã thoát 0`
- Run: `node scripts/try.js remain an-vat`
- Expected: `Không có danh mục an-vat` và `mã thoát 1`
- Run: `npm test`
- Expected: `18` pass, `0` fail
