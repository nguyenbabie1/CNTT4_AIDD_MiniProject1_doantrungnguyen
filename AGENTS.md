# Quy ước dự án: Sổ chi tiêu cá nhân (`expenses`)

## Lệnh
- Chạy bộ test hợp đồng: `npm test`
- Chạy thử lệnh trên bản sao dữ liệu (hôm nay mặc định 18/12/2026): `node scripts/try.js list 2026-12`
- Xem tổng theo danh mục so với hạn mức: `node scripts/try.js total 2026-12`
- Xem mức chi còn lại mỗi ngày đến hết tháng: `node scripts/try.js remain`
- Chạy nối nhiều lệnh trên cùng một bản sao dữ liệu: `node scripts/try.js add 2026-12-18 35000 an-uong Cơm trưa + list 2026-12`
- Chạy trực tiếp ứng dụng (chỉ dùng khi thử với biến `APP_DATA` riêng): `node src/app.js <lệnh> [tham số]`

## Cấu trúc thư mục
- `src/app.js`: điểm vào CLI, điều phối các lệnh, xuất hàm `run` và `USAGE`.
- `src/store.js`: cung cấp `readData` và `writeData` đọc/ghi JSON theo `APP_DATA` hoặc `data/`.
- `src/dates.js`: cung cấp `today()`, `isDate`, `addDays`, `daysBetween`, `formatDate`, `weekday`.
- `data/categories.json` và `data/transactions.json`: dữ liệu chi tiêu thật của Minh (chỉ đọc qua bản sao khi thử).
- `docs/contract.md`: hợp đồng cố định cho 4 lệnh `add`, `list`, `total`, `delete`.
- `scripts/try.js`: công cụ chạy thử lệnh trên bản sao tạm của `data/`.
- `test/contract.test.js`: bộ 18 ca test hợp đồng công khai.

## Quy ước code
- Dùng Node.js thuần dạng CommonJS (`require` / `module.exports`), không phụ thuộc thư viện ngoài.
- Mọi thao tác đọc/ghi dữ liệu đều phải đi qua `readData` và `writeData` trong `src/store.js`.
- Ngày hiện tại luôn lấy qua `today()` trong `src/dates.js`, không gọi `new Date()` trực tiếp cho ngày hôm nay.
- Câu in thành công đi qua `console.log` (mã thoát `0`), câu báo lỗi đi qua `console.error` (mã thoát `1`, không in gì ra `stdout`, không đổi dữ liệu).
- Câu in ra, định dạng tiền (`1.510.000 đ`), thứ tự kiểm lỗi và chuẩn hóa mã (bỏ khoảng trắng hai đầu, không phân biệt hoa/thường) phải khớp đúng `docs/contract.md`.
- Tách logic từng lệnh thành các mô-đun nhỏ trong `src/` để dễ kiểm tra diff theo từng task.

## Không được làm
- Không sửa tay các tệp trong `data/`, không chạy lệnh ghi trực tiếp lên `data/` khi chưa tách `APP_DATA`.
- Không sửa `docs/contract.md`, `test/contract.test.js`, `scripts/try.js` hoặc `package.json`.
- Không cài đặt gói bên ngoài (`npm install`).
- Không tự chạy `git add` hay `git commit` khi chưa được người duyệt kiểm tra diff.
