# 01: Khuôn ADR

Status: done

**What to build:** ADR 0001–0005 theo khuôn ADR trong `docs/agents/docs-structure.md` (workspace#07): frontmatter `status`, `date`, `implementation`, `superseded-by`, `supersedes`; heading `Bối cảnh / Quyết định / Các phương án đã cân nhắc / Hệ quả`.

**Blocked by:** —

- [x] Thêm frontmatter. Ngày lấy từ commit đầu tiên của file (`git log --diff-filter=A --format=%as -- <file>`).
- [x] Đổi heading theo khuôn; giữ nguyên lời văn quyết định. ADR 0002 và 0003 có "Đánh đổi" thì gộp vào "Hệ quả"; ADR 0005 thêm "Hệ quả".
- [x] Đặt `implementation`, xác minh với `src/`. ADR 0005 là `partial`, vì luật test mapper mới có `auth.mapper.spec.ts`.
- [x] ADR 0005:3: sửa câu "DTO không ra khỏi tầng gọi Backend" cho khớp ADR 0001:34 và 0003:5 ("type đi theo owner"), ghi chú lý do ngay tại câu đó.
- [x] Viết lại các câu ở thì tương lai cho việc đã xong (ADR 0002:23, 0003:23-24) thành ghi chú trong `## Trạng thái triển khai`, không sửa lời văn gốc.
