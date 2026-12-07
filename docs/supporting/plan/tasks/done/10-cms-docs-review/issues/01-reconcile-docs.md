# 01 — Đồng bộ tracker và tài liệu CMS

Status: superseded
Blocked by: none

## Công việc

Thực hiện đặc tả [Rà soát và đồng bộ tài liệu CMS](../spec.md). Trước khi sửa, ghi lại commit CMS và chạy `npm run docs:check` để xác nhận baseline. Xác minh từng blocker API với issue/Contract Version tương ứng và đối chiếu tuyên bố triển khai với source, config hoặc ADR.

## Tiêu chí hoàn tất

- [ ] Tracker summary và số đếm khớp `Status:` trong spec/issue; các Phase đang mở không liệt kê Work Item đã hoàn tất như việc sắp làm.
- [ ] Mỗi blocker CMS được gỡ có bằng chứng issue hoàn tất; các blocker Backend/Contract chưa giải quyết vẫn được giữ.
- [ ] COD được đối chiếu với Backend Ticket 53 và Contract Version có operation cần thiết cho Staff; blocker chỉ được gỡ khi cả hai đã xác minh.
- [ ] Inventory được đối chiếu với Contract Version theo từng tiêu chí; API tồn theo Biến thể/lịch sử chưa có thì giữ blocker phù hợp và ghi nguồn.
- [ ] Quan hệ `Blocked by:` nội bộ còn hiệu lực được giữ nguyên; không đổi `Status:` chỉ vì thay blocker.
- [ ] Tài liệu chính thống và glossary/design/contribution được rà theo source/config/ADR; ngày quyết định và lý do gốc trong ADR được bảo toàn.
- [ ] Tài liệu research kiến trúc cùng trang con liên quan được đánh dấu snapshot và dẫn tới ADR/canonical hiện hành.
- [ ] Các lỗi link/anchor baseline được sửa khi xác định được đích; đích chưa rõ và lý do được ghi nhận rõ ràng.
- [ ] `npm run docs:check` chạy thành công sau cập nhật.
- [ ] `git diff --check -- docs GLOSSARY.md DESIGN.md CONTRIBUTING.md` không báo lỗi whitespace; file mới cũng được kiểm.
- [ ] Không sửa source/config, không di chuyển effort/archive và không tách tài liệu dài trong phạm vi issue.

## Comments

- 07/12/2026: đóng `superseded`. Phần việc của issue tổng này đã làm hết qua issue 02–07 (PR #174). Người dùng quyết định trong cms#11/06.
