# Spec: Sổ chi tiêu cá nhân (`expenses`)

Người duyệt: nguyenbabie1 · Trạng thái: đã duyệt

## User story

Là Minh (sinh viên ở ký túc xá), mình muốn có một chương trình dòng lệnh ghi, xem, tổng hợp, xóa các khoản chi tiêu theo tháng đúng quy định, đồng thời xem nhanh từ hôm nay tới hết tháng mỗi ngày còn tiêu được bao nhiêu cho cả tháng hoặc riêng từng danh mục, để chủ động điều chỉnh chi tiêu trước khi vượt hạn mức.

## Thiết kế lệnh mới (`remain`)

- Cú pháp: `node src/app.js remain [mã danh mục]`.
- Phạm vi thời gian: luôn tính cho tháng của hôm nay (`today()`), số ngày còn lại tính **từ hôm nay đến hết tháng** (tính cả hôm nay, tức `số ngày của tháng - ngày hôm nay + 1`, luôn ≥ 1).
- Công thức mức chi mỗi ngày: khi chưa vượt hạn mức (`còn = hạn mức - đã chi >= 0`), làm tròn **xuống** tới hàng nghìn (`Math.floor(còn / số ngày còn lại / 1000) * 1000`) để tiêu đúng mức gợi ý sẽ không bị vượt hạn mức.
- Khi đã vượt hạn mức (`đã chi > hạn mức`): in thẳng `đã vượt <số tiền vượt>`, không in mức chi mỗi ngày.
- Khi truyền `[mã danh mục]`: chuẩn hóa bỏ khoảng trắng hai đầu, không phân biệt hoa/thường; nếu không tồn tại báo `Không có danh mục <mã người dùng gõ>` ra `console.error`, mã thoát 1. Khi không truyền: in toàn bộ danh mục theo thứ tự trong `categories.json` và dòng `Tổng:` tính trên tổng hạn mức trừ tổng đã chi của tháng.

## Các cách đã cân nhắc

- Cách 1 (được chọn): thêm lệnh `remain [mã danh mục]`, làm tròn xuống hàng nghìn, tính số ngày gồm cả hôm nay. Gọn, dễ gõ, an toàn không làm vượt hạn mức.
- Cách 2: thêm cờ `--remain` vào lệnh `total`. Làm phức tạp cú pháp và dễ gây nhầm với hợp đồng `total [YYYY-MM]`.
- Cách 3: chia đều theo số ngày chưa tính hôm nay. Gây lỗi chia cho 0 vào ngày cuối tháng.

## Tiêu chí chấp nhận

1. Chạy `node scripts/try.js list 2026-12` → in các khoản theo thứ tự ngày tăng dần gồm `GD015 | 11/12 | Đi lại | 50.000 đ | Đổ xăng`, ghi chú rỗng in gạch nối `GD014 | 16/12 | Ăn uống | 30.000 đ | -` và dòng cuối `Tổng: 1.510.000 đ (13 khoản)` → mã thoát 0.
2. Chạy `node scripts/try.js list` (mặc định tháng hiện tại) → in danh sách tháng 12/2026 gồm `GD004 | 01/12 | Ăn uống | 35.000 đ | Bún chả` và `Tổng: 1.510.000 đ (13 khoản)` → mã thoát 0.
3. Chạy `node scripts/try.js list 2027-01` → in `Tháng 01/2027 chưa có khoản chi nào` → mã thoát 0.
4. Chạy `node scripts/try.js list 2026-13` → báo lỗi `Tháng không hợp lệ: 2026-13` → mã thoát 1.
5. Chạy `node scripts/try.js total 2026-12` → in đủ 5 danh mục gồm `Ăn uống: 330.000 / 1.500.000 đ (22%)`, `Đi lại: 310.000 / 300.000 đ (103%) vượt hạn mức`, `Giải trí: 430.000 / 400.000 đ (108%) vượt hạn mức` và `Tổng: 1.510.000 đ` → mã thoát 0.
6. Chạy `node scripts/try.js add 2026-12-18 35000 AN-UONG Cơm trưa + list 2026-12` (mã danh mục viết hoa vẫn hợp lệ và lưu lại) → in `Đã thêm GD017: 18/12/2026, Ăn uống, 35.000 đ`, sau đó hiện `GD017 | 18/12 | Ăn uống | 35.000 đ | Cơm trưa` và `Tổng: 1.545.000 đ (14 khoản)` → mã thoát 0.
7. Chạy `node scripts/try.js add 2026-02-30 35k an-vat` (kiểm thứ tự lỗi: ngày không hợp lệ trước số tiền và danh mục) → báo lỗi `Ngày không hợp lệ: 2026-02-30` → mã thoát 1.
8. Chạy `node scripts/try.js add 2026-12-19 35000 an-uong` (ngày sau hôm nay) → báo lỗi `Không ghi khoản chi cho ngày sau hôm nay: 19/12/2026` → mã thoát 1.
9. Chạy `node scripts/try.js add 2026-12-18 35k an-uong` (số tiền sai định dạng) → báo lỗi `Số tiền không hợp lệ: 35k` → mã thoát 1.
10. Chạy `node scripts/try.js add 2026-12-18 35000 an-vat` (danh mục không tồn tại, không ghi vào dữ liệu) → báo lỗi `Không có danh mục an-vat` → mã thoát 1.
11. Chạy `node scripts/try.js delete gd016 + list 2026-12` (mã viết thường vẫn xóa được khoản chi tháng hiện tại) → in `Đã xóa GD016` và `Tổng: 1.485.000 đ (12 khoản)` → mã thoát 0.
12. Chạy `node scripts/try.js delete GD002` (khoản chi tháng trước đã chốt) → báo lỗi `Không xóa được GD002: khoản chi tháng 11/2026 đã chốt` → mã thoát 1.
13. Chạy `node scripts/try.js delete GD999` (mã khoản chi không tồn tại) → báo lỗi `Không có khoản chi GD999` → mã thoát 1.
14. Chạy `node scripts/try.js remain` → in `Tháng 12/2026 (còn 14 ngày từ 18/12):`, `Ăn uống: còn 1.170.000 đ (~83.000 đ/ngày)`, `Đi lại: đã vượt 10.000 đ`, `Học tập: còn 150.000 đ (~10.000 đ/ngày)`, `Giải trí: đã vượt 30.000 đ`, `Khác: còn 110.000 đ (~7.000 đ/ngày)` và `Tổng: còn 1.390.000 đ (~99.000 đ/ngày)` → mã thoát 0.
15. Chạy `node scripts/try.js remain AN-UONG` (xem riêng một danh mục, không phân biệt hoa thường) → in `Tháng 12/2026 (còn 14 ngày từ 18/12):` và `Ăn uống: còn 1.170.000 đ (~83.000 đ/ngày)` → mã thoát 0.
16. Chạy `node scripts/try.js remain di-lai` (xem riêng danh mục đã vượt hạn mức) → in `Tháng 12/2026 (còn 14 ngày từ 18/12):` và `Đi lại: đã vượt 10.000 đ` → mã thoát 0.
17. Chạy `node scripts/try.js remain an-vat` (mã danh mục không tồn tại) → báo lỗi `Không có danh mục an-vat` → mã thoát 1.

## Ngoài phạm vi

- Không vẽ biểu đồ chi tiêu, không xuất tệp Excel hay CSV.
- Không có lệnh thêm, sửa, xóa danh mục hoặc thay đổi hạn mức trong `categories.json`.
- Lệnh `remain` chỉ tính cho tháng hiện tại của `today()`, không nhận tham số tháng quá khứ hay tháng tương lai.
- Không hỗ trợ chỉnh sửa khoản chi đã lưu và không hỗ trợ xóa khoản chi thuộc tháng đã chốt.
