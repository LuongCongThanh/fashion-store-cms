# Kế hoạch rà soát tài liệu CMS

> **Tài liệu bổ trợ**: đây là kế hoạch, chưa phải quy ước hiện hành. Xem [mục lục tài liệu CMS](../../../../../README.md) và [tracker](../../../README.md).

## Mục tiêu

Đồng bộ tài liệu CMS sau lần rà soát, làm rõ trạng thái hiện hành, loại bỏ blocker đã hết hiệu lực và phân biệt tài liệu lịch sử khỏi quy ước chính thống.

Đối chiếu sơ bộ ngày 04/12/2026 trên CMS commit `bafc564`. Trước khi sửa các tài liệu bên dưới, ghi lại commit CMS dùng để kiểm tra và xác minh riêng bằng chứng từ Backend.

## Phạm vi và thứ tự thực hiện

### 1. Xác minh blocker của 07/01–07/05

- Lập bảng theo từng issue với blocker hiện có, nguồn xác nhận và quyết định giữ hoặc gỡ. Đọc `Status:` của từng spec và issue liên quan.
- Đối chiếu từng blocker `cms#06/*` và `cms#09/*` với issue tương ứng trong `tasks/done/`. Gỡ những blocker đã xác nhận hoàn tất.
- Với 07/03, kiểm trạng thái Ticket Backend 53 và Contract Version chứa API xử lý đơn COD dành cho Staff. Giữ blocker nếu chưa đủ bằng chứng để gỡ.
- Với 07/04, đối chiếu từng tiêu chí nghiệm thu với các operation trong Contract Version đã phát hành. Gỡ blocker `openapi-v0.7.1` khi xác nhận phiên bản này đã được công bố và có các operation mà blocker này yêu cầu. Ghi riêng `be-demo#65` vào `Cross-repo blocked by:` nếu API danh sách tồn theo Biến thể hoặc lịch sử biến động vẫn chưa được phát hành.
- Giữ `Blocked by: 02` cho 07/03–07/05 khi 07/02 còn mở. Việc gỡ blocker không tự đổi `Status:`.

### 2. Đồng bộ issue, spec và tracker

- Cập nhật các dòng blocker của issue 07/01–07/05 theo bảng xác minh ở bước 1. Sửa các mô tả lỗi thời về việc chờ migration trong các issue, [spec 07](../../../tasks/todo/07-mvp-api-integration/spec.md) và [tracker CMS](../../../README.md). Giữ nguyên `Status:` của spec 07 và các issue. Chỉ người dùng mới chuyển Ticket sang `ready-for-agent`.
- Đối chiếu bảng và số đếm trong tracker với `Status:` của từng spec và issue.
- Trong mục Phase 0–5, đưa các Work Item đã hoàn tất ra khỏi thứ tự thực hiện hiện hành. Nếu cần giữ ngữ cảnh, gom liên kết vào đoạn “Lịch sử”. Phần Phase chỉ ghi thứ tự thực hiện của các Ticket đang mở và phụ thuộc còn hiệu lực. Tra trạng thái trong spec hoặc issue tương ứng.
- Giữ trạng thái và kết quả của spec/issue đã hoàn tất. Giữ nguyên vị trí thư mục và file.

### 3. Cập nhật tài liệu chính thống

- Rà `docs/canonical/`, `GLOSSARY.md`, `DESIGN.md` và `CONTRIBUTING.md` để tìm mô tả lỗi thời về migration hoặc trạng thái triển khai. Đối chiếu từng nhận định với source, config hoặc ADR hiện hành trước khi sửa. Kiểm cụ thể mục Shared module trong `GLOSSARY.md` và trạng thái trong `docs/canonical/testing/strategy.md`.
- Đối chiếu [Kiến trúc CMS](../../../../../canonical/architecture/README.md), [Navigation CMS](../../../../../canonical/architecture/navigation.md), [Runtime kiểm thử](../../../../../canonical/testing/runtime.md) và [mục lục conventions](../../../../../canonical/conventions/README.md) với source và config.
- Rà các tuyên bố về tình trạng triển khai trong [ADR 0001](../../../../../canonical/adr/0001-domain-workflows-and-vue-naming.md) và [ADR 0002](../../../../../canonical/adr/0002-state-runtime-and-session.md). Giữ ngày duyệt, quyết định và lý do gốc.
- Kiểm trạng thái cấu trúc theo ADR 0004/0005: nghiệp vụ ở `modules/`, lõi gọi Backend ở `shared/api/`, endpoint và mapper ở `lib/api/` của module sở hữu.

### 4. Đánh dấu research là snapshot lịch sử

Thêm nhãn snapshot và liên kết tới tài liệu chính thống/ADR hiện hành trong:

- [Nghiên cứu Vue CMS](../../../../research/cms-architecture/README.md).
- [Ảnh chụp cây module](../../../../research/cms-architecture/module-tree-snapshot.md).
- [Cây đích trước migration](../../../../research/cms-architecture/target-tree/README.md).
- [Best practices Vue/Vite](../../../../research/cms-architecture/vue-vite-directory-best-practices.md).
- [API, state và migration](../../../../research/cms-architecture/runtime-and-delivery.md).
- [Ranh giới module](../../../../research/cms-architecture/boundaries.md) và [cấu trúc CMS](../../../../research/cms-architecture/structure.md).
- Các trang con của `target-tree/` mô tả cây cũ, để người đọc mở trực tiếp vẫn thấy nhãn snapshot và nguồn hiện hành.

### 5. Kiểm tra trước khi bàn giao

- Đối chiếu bảng blocker với issue, spec 07 và tracker. Mỗi blocker được gỡ có bằng chứng hoàn tất và mỗi Ticket mở vẫn xuất hiện trong kế hoạch hiện hành.
- Đọc lại từ mục lục CMS. Kiểm nhãn snapshot, liên kết tới ADR hiện hành và các câu mô tả migration trong tài liệu chính thống.
- Chạy `npm run docs:check` trước khi sửa để ghi nhận lỗi hiện có. Lần kiểm tra tại `bafc564` báo 30 liên kết hỏng. Đối chiếu đích liên kết với cây tài liệu hiện tại của Backend và Storefront, rồi sửa đường dẫn trong tài liệu CMS, kể cả các trang lưu trữ nếu được báo lỗi. Nếu chưa xác định được đích tương đương, ghi rõ liên kết và lý do để xử lý trước khi bàn giao.
- Chạy lại `npm run docs:check` trong CMS. Tiêu chí bàn giao là lệnh chạy thành công.
- Chạy `git diff --check -- docs GLOSSARY.md DESIGN.md CONTRIBUTING.md` và kiểm tra khoảng trắng ở các file mới chưa được Git theo dõi.
- Chỉ báo kết quả của các kiểm tra thực sự chạy được; nêu rõ nếu môi trường chặn lệnh.

## Ngoài phạm vi

- Không tách/rút gọn các tệp vượt 180 dòng trong batch này.
- Không di chuyển effort, initiative hoặc tài liệu lịch sử sang archive.
- Không sửa source hoặc cấu hình ứng dụng.
- Không tạo commit, mở pull request hoặc đẩy nhánh.
- Không thay đổi quy tắc Git, commit và pull request.
