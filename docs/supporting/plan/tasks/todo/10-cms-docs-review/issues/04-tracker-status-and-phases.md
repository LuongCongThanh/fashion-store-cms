# 04: Đồng bộ trạng thái tracker và kế hoạch Phase

**What to build:** Người phát triển có thể tin bảng tracker để nhận biết đúng effort và Work Item đang mở, thay vì nhầm việc đã hoàn tất là kế hoạch tương lai.

**Blocked by:** 03 — Xác minh blocker API và cập nhật issue tích hợp.

**Status:** done

- [x] Đối chiếu từng dòng tracker và số đếm với `Status:` trong spec và issue; trạng thái của issue là nguồn chuẩn.
- [x] Cập nhật phần tổng hợp cho effort rà soát tài liệu và các issue con mới; không sửa nội dung issue cha.
- [x] Loại các issue `done` khỏi danh sách issue đang mở, nhưng giữ nguyên file, vị trí và trạng thái từng issue.
- [x] Chuyển thứ tự Phase đã thực hiện thành thông tin lịch sử; chỉ giữ trong kế hoạch hiện hành các Ticket còn mở và phụ thuộc còn hiệu lực.
- [x] Bảo đảm mọi blocker Backend/Contract còn hiệu lực được phản ánh chính xác; không tự chuyển issue sang `ready-for-agent` ngoài các ticket con đã được duyệt.

## Kết quả kiểm tra tracker

- Đối chiếu `Status:` của toàn bộ issue 01/01–01/16: 01–06, 16 `done`; 07 `ready-for-human`; 08–13, 15 `ready-for-agent`; 14 `needs-triage`. Tracker đã bỏ 01/02 khỏi nhóm đang mở.
- Đối chiếu spec và issue của effort 07: spec `needs-triage`; 01–05 `needs-triage`. 03 còn `Blocked by: 02` và `Cross-repo blocked by: be-demo#53`; 04 còn `Blocked by: 02` và `Cross-repo blocked by: be-demo#65`; 05 còn `Blocked by: 02`; 01–02 không có blocker. Các dependency này khớp ticket 03; không thay đổi trạng thái issue.
- Đối chiếu effort 10: spec `needs-triage`; 01 `ready-for-agent`; 02–03 `done`; 04 được đánh dấu `done` theo tiêu chí ticket này; 05–07 `ready-for-agent`. Giữ nguyên issue 01 và các bản ghi hoàn tất 02–03.
- Tracker giữ đúng số effort: 3 `todo`, 6 `done`, 1 `wontfix`; 1 initiative Wayfinding mở. Đã cập nhật hàng mở và trạng thái issue con, không đổi số đếm hoặc vị trí thư mục.
- Các Phase 0–5 cũ được ghi rõ là lịch sử; danh sách hiện hành chỉ còn issue mở và dependency sống. Không chuyển issue sang `ready-for-agent` trong lần đồng bộ này.

Không chạy code tests/infrastructure: thay đổi này chỉ chạm tài liệu, theo seam tracker/evidence đã duyệt.
