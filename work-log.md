# Nhật ký Mini project 1

Đề đã chọn (`library`, `expenses` hoặc `room-booking`): `expenses`
Bản Antigravity: Antigravity 1.107.0
Mô hình agent đã dùng: Gemini (High)
Preset quyền (Settings > General > Global Permissions > Permission preset): Request Review
Hết hạn mức (nếu có, ghi từ lượt nào, phần nào tự làm): Không

## 1. Nhật ký làm việc với agent (AI-2)

Mỗi lượt gửi cho agent một dòng, đánh số 1, 2, 3... theo thứ tự gửi. Cột Bước ghi `Brainstorm`, `Plan` hoặc `Task k` (ví dụ `Task 3`). Lượt Brainstorm là các lượt hỏi đáp tới khi agent ghi spec; lượt Plan và lượt đầu của mỗi task gửi ở một hội thoại mới. Cột "Agent đáp" tóm tắt câu agent hỏi (giữ dấu ?), điều agent đề xuất, hoặc việc agent đã làm (tệp nào, lệnh nào, kết quả agent báo). Cột "Quyết định chốt" ghi điều đã chốt sau lượt đó (để trống nếu chưa chốt gì).

| Lượt | Bước | Mình gửi gì (tóm tắt) | Agent đáp: hỏi gì, đề xuất gì, làm gì | Quyết định chốt |
|---|---|---|---|---|
| 1 | Brainstorm | Gửi lời giao cố định mở hỏi đáp cho đề `expenses` | Đọc `docs/contract.md`, `data/`, `AGENTS.md`. Hỏi: Muốn xem hạn mức còn lại theo tổng số tiền còn lại hay mức tiêu mỗi ngày từ hôm nay tới hết tháng, và có cần lọc riêng từng danh mục không? Đề xuất lệnh mới `remain [mã danh mục]`. | Chọn lệnh mới `remain [mã danh mục]`, tính mức tiêu mỗi ngày từ hôm nay tới hết tháng (cả tháng hoặc từng danh mục). |
| 2 | Brainstorm | Trả lời ngắn theo tin nhắn Minh: tính mức tiêu mỗi ngày từ hôm nay tới hết tháng, xem được cả tháng lẫn riêng một mục | Hỏi: Số ngày còn lại tính gồm cả hôm nay hay từ ngày mai, và số tiền mỗi ngày làm tròn thế nào (tròn đồng, tròn trăm hay tròn nghìn)? Đề xuất tính gồm cả hôm nay để ngày cuối tháng không chia cho 0, làm tròn xuống hàng nghìn. | Tính số ngày còn lại gồm cả hôm nay; làm tròn xuống hàng nghìn (`Math.floor(... / 1000) * 1000`). |
| 3 | Brainstorm | Đồng ý tính gồm hôm nay và làm tròn xuống tới nghìn | Hỏi: Với danh mục đã vượt hạn mức thì hiển thị số âm hay báo thẳng số tiền đã vượt? Đề xuất in `đã vượt <số tiền>` và không in mức chi mỗi ngày. | Danh mục đã vượt in thẳng `đã vượt <số tiền>`, không in mức mỗi ngày. |
| 4 | Brainstorm | Đồng ý báo thẳng số tiền đã vượt, không cần biểu đồ hay xuất Excel | Nêu 3 cách làm (`remain`, cờ `--remain` trong `total`, chia bỏ hôm nay), chọn cách 1 và trình bày lại thiết kế toàn bộ lệnh `remain` cùng tiêu chí hợp đồng. Hỏi: Điều gì sai hoặc còn thiếu? | Chốt thiết kế lệnh `remain`, phạm vi chỉ tính tháng hiện tại của `today()`, không vẽ biểu đồ hay xuất Excel. |
| 5 | Brainstorm | Xác nhận thiết kế đúng và yêu cầu ghi spec vào `docs/specs/expenses.md` | Tạo mới `docs/specs/expenses.md` đủ 3 phần (User story, Tiêu chí chấp nhận, Ngoài phạm vi) rồi dừng, không sửa tệp nào khác. | Hoàn thành bản thảo spec `docs/specs/expenses.md` để chuyển sang duyệt AI-0. |
| 6 | Plan | Mở hội thoại mới, gửi lời giao lập plan cố định cho `docs/specs/expenses.md` | Đọc spec đã duyệt, `docs/contract.md` và `AGENTS.md`; tạo `docs/plans/expenses.md` gồm 6 task nhỏ có đủ Files, Interfaces, `Run:` và `Expected:`, rồi dừng. | Chốt cấu trúc plan 6 task chia theo mô-đun trong `src/`. |
| 7 | Task 1 | Hội thoại mới, giao làm Task 1 trong `docs/plans/expenses.md` | Tạo `src/format.js`, cập nhật khung `COMMANDS` trong `src/app.js`; chạy kiểm các hàm định dạng và `node scripts/try.js unknown` đạt kết quả mong đợi. | Hoàn thành tầng tiện ích dùng chung cho các lệnh sau. |
| 8 | Task 2 | Hội thoại mới, giao làm Task 2 trong `docs/plans/expenses.md` | Tạo `src/list.js`, đăng ký `list` vào `src/app.js`; chạy 4 lệnh `Run:` của Task 2 đạt kết quả mong đợi. | Hoàn thành lệnh `list [YYYY-MM]`. |
| 9 | Task 3 | Hội thoại mới, giao làm Task 3 trong `docs/plans/expenses.md` | Tạo `src/total.js`, đăng ký `total` vào `src/app.js`; chạy kiểm `total 2026-12` và `total 2026-13` đạt đúng hợp đồng. | Hoàn thành lệnh `total [YYYY-MM]`. |
| 10 | Task 4 | Hội thoại mới, giao làm Task 4 trong `docs/plans/expenses.md` | Tạo `src/add.js`, đăng ký `add` vào `src/app.js`; chạy 5 lệnh `Run:` kiểm đủ thứ tự lỗi và lưu mã `GD017` đạt kết quả mong đợi. | Hoàn thành lệnh `add`. |
| 11 | Task 5 | Hội thoại mới, giao làm Task 5 trong `docs/plans/expenses.md` | Tạo `src/delete.js`, đăng ký `delete` vào `src/app.js`; chạy kiểm `delete gd016`, `delete GD002`, `delete GD999` và `npm test` qua 18/18 ca. | Hoàn thành lệnh `delete` và đạt 18/18 test hợp đồng. |
| 12 | Task 6 | Hội thoại mới, giao làm Task 6 trong `docs/plans/expenses.md` | Tạo `src/remain.js`, đăng ký `remain` và cập nhật `USAGE` trong `src/app.js`, thêm lệnh vào `AGENTS.md`; chạy 4 lệnh `remain` và `npm test` đều đạt. | Hoàn thành lệnh mở `remain` và toàn bộ ứng dụng. |

## 2. Duyệt spec và plan (AI-0)

Mỗi chỗ đã đọc kỹ khi duyệt là một dòng: chỗ giữ nguyên vì đúng, chỗ tự sửa hoặc thêm. Cột Tài liệu ghi `Spec` hoặc `Plan`. Quyết định ghi `Giữ`, `Sửa` hoặc `Loại bỏ`. Lý do dẫn hợp đồng, dữ liệu hoặc lệnh đã chạy.

| STT | Tài liệu | Chỗ | Quyết định | Lý do |
|---|---|---|---|---|
| 1 | Spec | Dòng đầu `Người duyệt` và `Trạng thái` | Sửa | Đổi từ `(chờ)` và `chờ duyệt` sang `Người duyệt: nguyenbabie1 · Trạng thái: đã duyệt` sau khi đọc kiểm toàn bộ spec. |
| 2 | Spec | Tiêu chí 1, 5, 6, 7 về hợp đồng `list`, `total`, `add` | Sửa | Đối chiếu `docs/contract.md` và `data/transactions.json`: bổ sung rõ ca ghi muộn `GD015` (11/12), ghi chú rỗng `GD014` (`-`), phần trăm làm tròn 107,5% → 108% và kiểm thứ tự lỗi `add 2026-02-30 35k an-vat` báo lỗi ngày trước. |
| 3 | Spec | Tiêu chí 14–17 của lệnh mới `remain` | Giữ | Tự tính tay trên dữ liệu tháng 12/2026 (14 ngày từ 18/12 đến 31/12): Ăn uống còn `1.170.000 đ` (~`83.000 đ/ngày`), Đi lại vượt `10.000 đ`, Giải trí vượt `30.000 đ`, Tổng còn `1.390.000 đ` (~`99.000 đ/ngày`) đều chính xác. |
| 4 | Spec | Mục `Ngoài phạm vi` | Giữ | Có đủ 4 gạch đầu dòng nêu rõ không vẽ biểu đồ/Excel, không quản lý danh mục, `remain` chỉ tính tháng hiện tại và không sửa khoản chi đã lưu. |
| 5 | Plan | Thứ tự phụ thuộc và `Interfaces` của 6 task | Giữ | Task 1 tạo `src/format.js` trước; Tasks 2–6 chỉ dùng hàm của `src/store.js`, `src/dates.js` và Task 1, không có phụ thuộc ngược hay bước `git commit`. |
| 6 | Plan | Lệnh kiểm `Run:` và `Expected:` từng task | Sửa | Bổ sung đầy đủ lệnh kiểm cho cả trường hợp viết hoa/thường (`AN-UONG`, `gd016`) và `npm test` (18 pass, 0 fail) ở Task 5 và Task 6 để phủ 100% tiêu chí spec. |

## 3. Kiểm từng task (AI-0)

Mỗi task của plan một dòng, ghi sau khi đã tự chạy lệnh kiểm và đọc diff, trước khi commit task đó. Cột Commit ghi 7 ký tự đầu mã commit `Task k` (`git log --oneline`). Cột Ai làm ghi `Agent` hoặc `Tự làm` (khi hết hạn mức). Cột Lệnh kiểm ghi lệnh đã chạy trong dấu `` ` ``. Quyết định ghi `Giữ` (nhận bản agent), `Sửa` (sửa tay hoặc gửi một lượt `Còn lỗi:`) hoặc `Loại bỏ` (bỏ phần agent làm thừa hoặc sai). Ghi chú nói đã sửa gì, bỏ gì, vì sao.

| Task | Commit | Ai làm | Lệnh kiểm đã chạy | Kết quả | Quyết định | Ghi chú |
|---|---|---|---|---|---|---|
| Task 1 | `c4cdc8f` | Agent | `node -e "const f=require('./src/format.js'); ..."` và `node scripts/try.js unknown` | In đúng `1.510.000 đ\|true\|false\|12/2026\|18/12\|14\|an-uong` và `Cách dùng:` mã thoát 1 | Giữ | Đọc diff `src/format.js` và `src/app.js`: dùng UTC cho `daysLeftInMonth`, không sửa `data/`. |
| Task 2 | `3c638d5` | Agent | `node scripts/try.js list 2026-12`, `list`, `list 2027-01`, `list 2026-13` | Khớp từng chữ cả 4 ca (sắp đúng `GD015` ngày 11/12, ghi chú rỗng `-`, mã thoát 0/1) | Giữ | Đọc diff `src/list.js`: đọc qua `readData`, lấy tháng mặc định qua `today()`, đúng phạm vi Task 2. |
| Task 3 | `9d6ca26` | Agent | `node scripts/try.js total 2026-12` và `node scripts/try.js total 2026-13` | In đủ 5 danh mục đúng thứ tự, Giải trí `108% vượt hạn mức`, Tổng `1.510.000 đ`, lỗi tháng mã thoát 1 | Giữ | Đọc diff `src/total.js`: dùng phép tính nguyên `Math.floor((spent * 200 + limit) / (2 * limit))` tránh sai số dấu phẩy động khi làm tròn 0,5. |
| Task 4 | `c608183` | Agent | `node scripts/try.js add 2026-12-18 35000 AN-UONG Cơm trưa + list 2026-12` và 4 ca lỗi `add` | Sinh `GD017`, lưu đúng danh mục `an-uong`, 4 ca lỗi trả đúng thứ tự và mã thoát 1 | Giữ | Đọc diff `src/add.js`: kiểm đủ 5 lỗi đúng thứ tự hợp đồng, ghi qua `writeData`, `data/` gốc giữ nguyên. |
| Task 5 | `c1b818c` | Agent | `node scripts/try.js delete gd016 + list 2026-12`, `delete GD002`, `delete GD999`, `npm test` | Xóa được `GD016`, chặn xóa `GD002` tháng 11/2026, `npm test` đạt 18/18 ca qua | Giữ | Đọc diff `src/delete.js`: chuẩn hóa mã không phân biệt hoa/thường, câu lỗi giữ đúng mã gốc trong dữ liệu hoặc mã người gõ. |
| Task 6 | `0a5011a` | Agent | `node scripts/try.js remain`, `remain AN-UONG`, `remain di-lai`, `remain an-vat`, `npm test` | Khớp toàn bộ tiêu chí 14–17 của spec, `npm test` giữ nguyên 18/18 ca qua | Giữ | Đọc diff `src/remain.js`, `src/app.js`, `AGENTS.md`: cập nhật `USAGE` và mục `## Lệnh`, không đụng tệp cấm. |

## 4. Yêu cầu đã gửi

Chép nguyên văn từng lượt đã gửi, mỗi lượt một mục `### Lượt n`.

### Lượt 1

```text
Mình muốn hỏi đáp trước khi làm, chưa viết code. Repo đã có hợp đồng 4 lệnh trong docs/contract.md (giữ nguyên, không đổi) và file quy ước AGENTS.md. Yêu cầu của Minh: "Mình ghi chi tiêu vào ghi chú điện thoại, cuối tháng cộng tay mới biết tháng này lại vượt. Bạn làm giúp mình cái sổ chi tiêu chạy trên máy: ghi khoản chi, xem theo tháng, so với hạn mức từng mục. Với lại giữa tháng mình hay không biết còn được tiêu bao nhiêu nữa."
Hãy đọc dự án rồi hỏi mình từng câu một về phần chưa rõ, mỗi câu kèm vài phương án và phương án bạn khuyên. Dừng lại chờ mình trả lời; mình trả lời ngắn.
Khi đã đủ, nêu các cách làm kèm đề xuất để mình chọn, rồi trình bày lại thiết kế; cuối phần trình bày hỏi "Điều gì sai hoặc còn thiếu?".
Chỉ khi mình xác nhận mới ghi spec vào docs/specs/expenses.md. Dưới tiêu đề ghi một dòng "Người duyệt: (chờ) · Trạng thái: chờ duyệt". Ba mục: User story ("Là ..., mình muốn ..., để ..."); Tiêu chí chấp nhận (đánh số; mỗi tiêu chí ghi lệnh node scripts/try.js trong dấu backtick → kết quả in ra đúng từng chữ trong dấu backtick → mã thoát; có cả trường hợp lỗi); Ngoài phạm vi.
Không sửa tệp nào khác, không commit. Ghi spec xong thì dừng, chưa lập plan.
```

### Lượt 2

```text
Chọn lệnh remain [mã danh mục]. Minh muốn biết từ hôm nay tới hết tháng mỗi ngày tiêu được khoảng bao nhiêu, xem được cả tháng lẫn riêng một mục.
```

### Lượt 3

```text
Tính gồm cả hôm nay để ngày cuối tháng không lỗi. Làm tròn xuống tới hàng nghìn cho dễ nhớ và không bị vượt.
```

### Lượt 4

```text
Mục nào vượt rồi thì nói thẳng là đã vượt bao nhiêu. Chưa cần biểu đồ hay xuất Excel đâu.
```

### Lượt 5

```text
Đúng rồi, không thiếu gì. Ghi spec vào docs/specs/expenses.md giúp mình.
```

### Lượt 6

```text
Lập plan cho spec đã duyệt docs/specs/expenses.md (mình đã sửa trực tiếp trong tệp và đã commit). Đọc lại spec, docs/contract.md và AGENTS.md rồi lưu plan vào docs/plans/expenses.md.
Đầu plan ghi một dòng **Spec:** `docs/specs/expenses.md`. Chia thành các task nhỏ, mỗi task có tiêu đề "### Task N: tên", mục **Files:** (Create hoặc Modify từng tệp), mục **Interfaces:** (Consumes chỉ nhắc task đứng trước; Produces), rồi các bước. Task nào cũng có dòng Run: với lệnh trong dấu backtick và dòng Expected: với kết quả cụ thể; không viết "chạy ổn", "đảm bảo...". Mỗi tiêu chí của spec phải có lệnh kiểm ở một task nào đó. Bước cuối của mỗi task là dừng để mình đọc diff, không có bước commit.
Không viết mã, không sửa tệp nào khác, không commit. Viết plan xong thì dừng, chưa làm theo plan.
```

### Lượt 7

```text
Làm Task 1 trong plan docs/plans/expenses.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
```

### Lượt 8

```text
Làm Task 2 trong plan docs/plans/expenses.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
```

### Lượt 9

```text
Làm Task 3 trong plan docs/plans/expenses.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
```

### Lượt 10

```text
Làm Task 4 trong plan docs/plans/expenses.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
```

### Lượt 11

```text
Làm Task 5 trong plan docs/plans/expenses.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
```

### Lượt 12

```text
Làm Task 6 trong plan docs/plans/expenses.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
```
