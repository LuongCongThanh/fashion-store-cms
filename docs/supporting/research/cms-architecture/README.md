# Nghiên cứu Vue CMS — mục lục

> **Tài liệu bổ trợ**: chỉ tham khảo, không phải luật. Luật ở [tài liệu chính thống](../../../README.md).

Nguồn và đánh đổi được chia thành ba chủ đề. Quyết định đã duyệt nằm trong ADR; không áp riêng ví dụ research lên source.

> **Ảnh chụp research ngày 26/11/2026 (nhãn được rà soát 04/12/2026) — không phải inventory hay policy hiện hành.** Nội dung giữ bằng chứng và phương án tại thời điểm ghi nhận; một số cây và ví dụ `integrations/` mô tả cấu trúc trước migration hoặc đích đề xuất cũ. Không dùng chúng để xác định source hiện tại. Tham khảo [ADR 0004](../../../canonical/adr/0004-module-lib-layout.md), [ADR 0005](../../../canonical/adr/0005-backend-code-in-owning-module.md), [kiến trúc hiện hành](../../../canonical/architecture/README.md) và [conventions hiện hành](../../../canonical/conventions/README.md). [Nghiên cứu ngày 25/11](../../archive/architecture-research/README.md) đã superseded.

Ngày đối chiếu: **26/11/2026**. Phạm vi: toàn repository CMS, giữ Vue SPA + Vite và baseline UI/hành vi.
Đây là nghiên cứu và đề xuất migration; không phải báo cáo đã refactor, kiểm API thật hoặc đo hiệu năng.
Các dòng ghi **Đề xuất** là nhận định thiết kế cho CMS; nguồn framework không ban hành cây thư mục này.

## Theo chủ đề

- [Bằng chứng và lựa chọn boundary](boundaries.md)
- [Cấu trúc root và workflow Sản phẩm](structure.md)
- [API, state và migration](runtime-and-delivery.md)
- [Best practices cây thư mục Vue/Vite cho CMS](vue-vite-directory-best-practices.md)
- [Ảnh chụp cây module CMS ngày 03/12/2026](module-tree-snapshot.md)
- [Cây đích của `src/` theo ADR 0004](target-tree/README.md)

Mỗi chủ đề có một nơi giữ nội dung chuẩn. Khi sửa policy, cập nhật file chủ đề và source/config thực thi trong cùng thay đổi.
