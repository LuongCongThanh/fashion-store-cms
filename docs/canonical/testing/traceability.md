# Traceability CMS: scenario → criterion → bằng chứng

**Trạng thái:** thiết kế đã duyệt (2026-12-11), chờ audit bằng chứng. **Contract Version:** [`openapi-v0.14.1`](https://github.com/LuongCongThanh/be-demo/releases/tag/openapi-v0.14.1). Luật Backend được đối chiếu tại cùng tag; không dùng nhánh `dev` làm bằng chứng ổn định.

Backend sở hữu business rules, authorization và persistence. Bảng này chỉ theo dõi hành vi CMS. Tầng: **U** unit, **C** component/view, **I** integration feature, **E** E2E route-mock Backend, **K** contract.

## Cách ghi bằng chứng

- Mỗi criterion có trạng thái riêng: `Not assessed`, `PARTIAL`, `PASS`, `BLOCKED` hoặc `N/A`.
- Chỉ ghi `PASS` sau khi đọc assertion, chạy test và đặt link `path#test-name` vào cột Bằng chứng. Tên file hoặc coverage không đủ để suy ra `PASS`.
- `PARTIAL` ghi rõ phần chưa chứng minh; `BLOCKED` ghi dependency; `N/A` ghi lý do. Không gộp nhiều criterion vào một trạng thái.
- [CI](../../../.github/workflows/ci.yml) chạy các bộ test. `docs:check` kiểm liên kết và anchor Markdown. Khi audit, đối chiếu thủ công tên test và assertion với từng criterion. Khi behavior, Contract Version, Backend rule/permission, test path/name hoặc test layer đổi, đánh dấu lại criterion liên quan là `Not assessed` hoặc `PARTIAL`.
- Metadata đầu file giữ Contract Version và ngày audit gần nhất; không ghi từng CI run/commit vào bảng.

## P0

| Criterion | Scenario và kết quả quan sát được | Tầng | Trạng thái | Bằng chứng |
| --- | --- | --- | --- | --- |
| CMS-AUTH-01.a | Protected route khi chưa đăng nhập chuyển tới Login | U, E | Not assessed | — |
| CMS-AUTH-01.b | Đăng nhập xong quay lại safe route; không nhận external URL | U, E | Not assessed | — |
| CMS-AUTH-02.a | N request cùng nhận 401 chỉ gọi Session refresh một lần | U, I | Not assessed | — |
| CMS-AUTH-02.b | Refresh bị Backend từ chối tạo Expired session, xoá cache và về Login | I | Not assessed | — |
| CMS-AUTH-02.c | Connection loss khi refresh giữ Session và cho thử lại | U, I | Not assessed | — |
| CMS-AUTH-03.a | Logout xoá Query cache và state thuộc account | I | Not assessed | — |
| CMS-AUTH-03.b | Account đăng nhập sau không thấy dữ liệu của account trước | I | Not assessed | — |
| CMS-AUTH-04.a | Login gửi `X-Client-Surface: backoffice` | U, K | Not assessed | — |
| CMS-AUTH-04.b | Internal account không hợp lệ chỉ nhận lỗi đăng nhập chung | C, E | Not assessed | — |
| CMS-AUTH-05.a | Trang đặt mật khẩu hiện từng điều kiện BR-AUTH-03 còn thiếu; mật khẩu yếu hoặc nhập lại không khớp không gửi request | U, C, E | PASS | [login.schema.spec.ts](../../../src/modules/auth/lib/schemas/login.schema.spec.ts) `applies the BR-AUTH-03 length boundary`; [PasswordRequirements.spec.ts](../../../src/modules/auth/lib/components/PasswordRequirements.spec.ts) `marks only the missing condition`; [SetPasswordView.spec.ts](../../../src/modules/auth/SetPasswordView.spec.ts) `sends no request for`; [Auth.spec.ts](../../../e2e/Auth.spec.ts) `TC-SETPW-004` |
| CMS-AUTH-05.b | Đặt mật khẩu thành công mở phiên Backend cấp, nạp `GET /me` và vào trang chủ; phiên cũ mất dữ liệu cache | U, C, E | PASS | [useAuth.spec.ts](../../../src/modules/auth/lib/composables/useAuth.spec.ts) `sets the password from an email link and opens a session`, `drops the data of an account already signed in`, `revokes the new session`; [SetPasswordView.spec.ts](../../../src/modules/auth/SetPasswordView.spec.ts) `opens a session and lands on home`; [Auth.spec.ts](../../../e2e/Auth.spec.ts) `TC-SETPW-003` |
| CMS-AUTH-05.c | Link bị Backend từ chối (`400`) hoặc thiếu token hiện một màn hình link không còn hiệu lực, có nút tới quên mật khẩu, không toast | C, E | PASS | [SetPasswordView.spec.ts](../../../src/modules/auth/SetPasswordView.spec.ts) `shows the invalid-link state with the reset-link button`, `shows the invalid-link state and no form`; [Auth.spec.ts](../../../e2e/Auth.spec.ts) `TC-SETPW-001`, `TC-SETPW-002` |
| CMS-AUTH-05.d | Token bị xoá khỏi thanh địa chỉ ngay sau khi đọc và chỉ nằm trong memory của trang | C, E | PASS | [SetPasswordView.spec.ts](../../../src/modules/auth/SetPasswordView.spec.ts) `removes the token from the address bar`, `still sends the token from the link`; [Auth.spec.ts](../../../e2e/Auth.spec.ts) `TC-SETPW-004` |
| CMS-PERM-01.a | Navigation và route phản ánh permission response cho Admin, Staff và không quyền | U, E | Not assessed | — |
| CMS-PERM-02.a | Action tạo/sửa/xoá Product, Price, Voucher và Internal account ẩn khi thiếu permission | C | Not assessed | — |
| CMS-PERM-03.a | Backend trả 403 khi quyền đổi giữa Session: hiện lỗi và không commit optimistic UI | C | Not assessed | — |
| CMS-PERM-04 | Retired; không tái sử dụng mã, lịch sử chưa xác định | N/A | N/A | Tombstone |
| CMS-PERM-05.a | Retired; Vai trò cố định từ Ticket 12, CMS không còn màn hình sửa Vai trò. Không tái sử dụng mã | N/A | N/A | Tombstone |
| CMS-ACC-01.b | Email trùng khi mời Internal account hiện lỗi dưới field email, không hiện toast | C, E | PARTIAL | `src/modules/accounts/InternalAccountCreateView.spec.ts#shows a taken email under the email field` · `e2e/InternalAccounts.spec.ts#TC-ACC-001: duplicate email appears under the email field without a toast`. Route-mock chứng minh CMS; live API chưa được kiểm chứng. |
| CMS-ACC-01.c | Lỗi đổi tên hoặc đổi trạng thái Internal account hiện toast mặc định của thao tác | C, E | PARTIAL | `src/modules/accounts/InternalAccountEditView.spec.ts#shows the default operation toast when renaming fails` · `src/modules/accounts/InternalAccountEditView.spec.ts#shows the default operation toast when changing status fails` · `e2e/InternalAccounts.spec.ts#TC-ACC-002: rename failure shows the default operation toast` · `e2e/InternalAccounts.spec.ts#TC-ACC-003: status-change failure shows the default operation toast`. Route-mock chứng minh CMS; live API chưa được kiểm chứng. |
| CMS-AUD-01.a | Audit history hiện actor, timestamp, before/after và lượt xem Customer data | C | Not assessed | — |
| CMS-CUS-01.a | Customer view chỉ hiện field cần thiết | C | Not assessed | — |
| CMS-CUS-01.b | Export Customer data không lộ field nhạy cảm | C | Not assessed | — |

## P1

| Criterion | Scenario và kết quả quan sát được | Tầng | Trạng thái | Bằng chứng |
| --- | --- | --- | --- | --- |
| CMS-ACC-01.a | Admin tạo/khoá Internal account; account bị khoá đi tới Expired session | C, I | Not assessed | — |
| CMS-ORD-01.a | Order cần xử lý hiển thị action hợp lệ theo state Backend trả | C | Not assessed | — |
| CMS-ORD-02.a | Cancel Order bắt buộc reason, confirmation và chặn double submit | C | Not assessed | — |
| CMS-ORD-02.b | Cancel Order có label/name, keyboard flow, validation announcement và focus đúng | C | Not assessed | — |
| CMS-ORD-03.a | Huỷ khi shipment đang tạo: hiện lỗi và shipment state Backend trả | C | Not assessed | — |
| CMS-ORD-04.a | Processing flag được hiển thị và gỡ theo response | C | Not assessed | — |
| CMS-REF-01.a | Refund bắt buộc transaction reference và chặn double submit | C | Not assessed | — |
| CMS-REF-01.b | Refund có label/name, keyboard flow, validation announcement và focus đúng | C | Not assessed | — |
| CMS-RET-01.a | Return line nhận quantity hợp lệ, restock option; chặn vượt giới hạn | C | Not assessed | — |
| CMS-RET-01.b | Return có label/name, keyboard flow, validation announcement và focus đúng | C | Not assessed | — |
| CMS-RET-02.a | CMS hiển thị refund amount Backend trả, không tự tính | C | Not assessed | — |
| CMS-INV-01.a | Vượt sellable quantity: hiện maximum reduction từ API error | C | Not assessed | — |
| CMS-INV-02.a | Stocktake gửi count/confirmation và hiện variance Backend trả | C | Not assessed | — |
| CMS-INV-03.a | Inventory history hiện type, quantity, Order và actor | C | Not assessed | — |
| CMS-PRD-01.a | Product cần ít nhất một Variant; size × color không trùng; SKU đúng format | U, C | Not assessed | — |
| CMS-PRD-01.b | Duplicate SKU API error map vào đúng field | C | PASS | `src/modules/products/lib/composables/useProductVariants.spec.ts#POST 409 shows products.skuTaken on sku without a toast` · `e2e/ProductEditor.spec.ts#TC-PEF-006: duplicate SKU appears on the SKU field` |
| CMS-PRD-02.a | Publish/unpublish đúng; Product đã có Order không có delete action | C | Not assessed | — |
| CMS-PRD-03.a | Price 0, âm hoặc fractional bị form chặn | U | Not assessed | — |
| CMS-PRC-01.a | Sale price không thấp hơn price bị chặn; field khoá theo promotion state | U, C | Not assessed | — |
| CMS-VCH-01.a | Voucher percent có cap hoặc fixed amount; code hiển thị uppercase | U, C | Not assessed | — |
| CMS-VCH-02.a | Voucher đã dùng khoá immutable field và không có delete action | C | Not assessed | — |
| CMS-OPT-01.a | Size/color đã dùng chỉ có hide action, không có delete action | C | Not assessed | — |

## P2 và nghĩa vụ xuyên feature

| Criterion | Scenario và kết quả quan sát được | Tầng | Trạng thái | Bằng chứng |
| --- | --- | --- | --- | --- |
| CMS-CAT-01.a | Category parent không tạo cycle; hide áp dụng subtree; translation cần review được đánh dấu | C | Not assessed | — |
| CMS-CAT-02.a | Di chuyển Category bằng menu/bàn phím đổi đúng thứ tự và cấp; vị trí mới chỉ được thông báo khi Backend đã lưu; PATCH lỗi thì báo lỗi một lần và cây hiện đúng phần Backend đã lưu (PATCH trước đó không hoàn tác) | U, C, E | PASS | `src/modules/categories/lib/schemas/categoryTree.spec.ts#swaps a category with its neighbour and patches only those two` · `src/modules/categories/lib/schemas/categoryTree.spec.ts#moves a category in as the last child of the sibling above` · `src/modules/categories/lib/schemas/categoryTree.spec.ts#moves a category out to right after its former parent` · `src/modules/categories/CategoryListView.spec.ts#announces the new position only after the Backend saved the move` · `src/modules/categories/CategoryListView.spec.ts#restores the order and reports the failure once without announcing a move when a PATCH fails` · `src/modules/categories/CategoryListView.spec.ts#shows what the Backend kept when a later PATCH fails` · `e2e/CategoryTree.spec.ts#TC-TREE-001 moves a category up with the keyboard and keeps focus on it` · `e2e/CategoryTree.spec.ts#TC-TREE-002 restores the order and shows the error when the move fails` |
| CMS-CAT-03.a | POST 409 maps duplicate name to the accessible field; PATCH 409 keeps the default toast | C, E | PASS | `src/modules/categories/CategoryCreateView.spec.ts#POST 409 displays categories.nameTaken on the name field and associates the message with the input` · `src/modules/categories/CategoryEditView.spec.ts#PATCH 409 displays the default toast once and does not mark the name field invalid` · `e2e/CategoryTree.spec.ts#TC-CAT-001: duplicate category name appears on the create field` · `e2e/CategoryTree.spec.ts#TC-CAT-002: PATCH conflict stays on the default toast and leaves the name field valid` · `e2e/CategoryTree.spec.ts#TC-CAT-005: create form supports keyboard submit and returns focus after Escape` |
| CMS-CAT-03.b | DELETE 409 announces the blocked state; delete confirmation works by keyboard | C, E | PASS | `src/modules/categories/CategoryEditView.spec.ts#DELETE 409 with remaining child categories or products shows deleteBlocked using categories.notEmpty` · `e2e/CategoryTree.spec.ts#TC-CAT-003: DELETE conflict announces the blocked state after keyboard confirmation` |
| CMS-CAT-03.c | Generic save 500 shows one default toast without a duplicate field error | C, E | PASS | `src/modules/categories/CategoryEditView.spec.ts#A generic 500 while saving is reported once through the default toast` · `e2e/CategoryTree.spec.ts#TC-CAT-004: generic save failure shows one default toast` |
| CMS-NAV-01.a | Command palette mở bằng nút hoặc Ctrl/Cmd+K; chỉ route có permission hiện; nhãn đi qua i18n; chọn mục điều hướng và đóng palette | C, E | Not assessed | — |
| CMS-UI-01.a | Mỗi list view có loading, empty, retryable error và success | C | Not assessed | — |
| CMS-UI-02.a | Filter/pagination đồng bộ URL; stale response không ghi đè request mới | I | Not assessed | — |
| CMS-UI-03.a | Conflict response hiện lỗi và cho reload | C | Not assessed | — |
| CMS-UI-04.a | Màn Detail có tiến trình trạng thái: đúng một bước mang `aria-current="step"`, các bước trước đã xong; đơn đã huỷ hoặc hoàn trả hiện cảnh báo thay cho tiến trình | C, E | PASS | `src/modules/orders/lib/components/OrderProgress.spec.ts#marks the current status step with aria-current=step and the earlier steps as done` · `e2e/OrderDetail.spec.ts#TC-ODR-002 progress marks the current step, a cancelled order shows an alert instead` |
| CMS-UI-04.b | Bảng trong màn Detail căn phải số lượng và tiền bằng `tabular-nums`, căn trái tên và SKU | C, E | PASS | `src/modules/orders/lib/components/OrderItems.spec.ts#right aligns quantity and price headers and cells with tabular numbers` · `src/modules/orders/lib/components/OrderItems.spec.ts#labels every column header and left aligns the name and SKU headers like their cells` · `e2e/OrderDetail.spec.ts#TC-ODR-004 SKU is monospace, name and SKU headers are left, money is right aligned with tabular numbers and quantity stays apart from price with the SKU under the name at 375px` |
| CMS-UI-04.c | SKU hiển thị font mono, được xuống dòng; ở 375px SKU nằm dưới tên | C, E | PASS | `src/modules/orders/lib/components/OrderItems.spec.ts#shows the SKU in a monospace font that may wrap` · `e2e/OrderDetail.spec.ts#TC-ODR-004 SKU is monospace, name and SKU headers are left, money is right aligned with tabular numbers and quantity stays apart from price with the SKU under the name at 375px` |
| CMS-UI-04.d | Sidebar màn Detail nằm phải cột chính và luôn hiện đủ trong viewport khi cuộn ở 1280px; một cột ở 375px | E | PASS | `e2e/OrderDetail.spec.ts#TC-ODR-003 sidebar sits right of the main column and stays in view at 1280px, one column at 375px` |
| CMS-UI-05.a | Dashboard có header kèm một câu tóm tắt tổng việc cần xử lý; bố cục: hàng đợi → KPI hero + chart 2 cột cạnh 3 KPI phụ ở 1280px → đơn gần đây 2 cột + sắp hết hàng 1 cột; một cột ở 375px | C, E | PASS | `src/modules/dashboard/DashboardView.spec.ts#sums the visible queue counts into one summary sentence under the title` · `src/modules/dashboard/DashboardView.spec.ts#leaves out the summary sentence while a queue count has failed, instead of counting it as zero` · `src/modules/dashboard/DashboardView.spec.ts#lays out the queue, then the hero over two columns beside the secondary KPIs, then the lists` · `e2e/Dashboard.spec.ts#TC-DASH-001 hero spans two columns beside the secondary KPIs at 1280px, one column at 375px` |
| CMS-UI-05.b | Hàng đợi "Cần xử lý": mỗi ô là link có nhãn, badge `soft` đếm và mũi tên, mở list đã lọc; ô ngoài quyền bị ẩn và không gọi API | C, E | PARTIAL | `src/modules/dashboard/lib/components/DashboardQueue.spec.ts#links each tile to its filtered list with the label, a soft count badge and a chevron` · `src/modules/dashboard/DashboardView.spec.ts#hides restricted widgets and tiles and never requests their data` · `e2e/Dashboard.spec.ts#TC-DASH-002 the pending orders tile opens the order list filtered by that status`. Thiếu: số đếm đơn và tồn kho đi qua pending API chưa có trong Contract Version đã pin, mới chứng minh bằng route-mock |
| CMS-UI-05.c | KPI hero dùng thang hero; chart cột tô `primary` chỉ cột cao nhất, còn lại `accented`, có câu tóm tắt điểm cao nhất bằng chữ | C, E | PARTIAL | `src/modules/dashboard/lib/components/BarChart.spec.ts#puts only the highest point in the primary series and the others in the accented series` · `src/modules/dashboard/lib/components/BarChart.spec.ts#summarises the highest point in words with its formatted value` · `e2e/Dashboard.spec.ts#TC-DASH-003 the revenue chart names its highest day in words and stock 0 shows Out`. Thiếu: báo cáo doanh thu là pending API chưa có trong Contract Version đã pin |
| CMS-UI-05.d | KPI phụ hiện delta bằng badge kèm mũi tên và câu cho screen reader; giá trị không mang màu trạng thái; không có delta thì không có badge | C | PARTIAL | `src/modules/dashboard/lib/components/StatCard.spec.ts#shows a rise as a success badge with an up arrow and says it in words` · `src/modules/dashboard/lib/components/StatCard.spec.ts#shows no badge when the API sends no delta` · `src/modules/dashboard/lib/components/StatCard.spec.ts#never colours the value itself with a status colour`. Thiếu: Backend chưa trả delta |
| CMS-UI-05.e | Đơn gần đây là bảng compact dẫn tới chi tiết; sắp hết hàng xếp hết hàng trước, tồn `0` hiện badge "Hết" thay cho số `0` | C, E | PARTIAL | `src/modules/dashboard/DashboardView.spec.ts#lists recent orders from the order list linked to their detail page` · `src/modules/dashboard/DashboardView.spec.ts#lists out-of-stock items first with an Out badge, then low-stock items` · `src/modules/dashboard/lib/components/LowStockList.spec.ts#labels stock 0 as Out with an error badge and never shows the number 0` · `e2e/Dashboard.spec.ts#TC-DASH-003 the revenue chart names its highest day in words and stock 0 shows Out`. Thiếu: list Order và tồn kho là pending API chưa có trong Contract Version đã pin |
| CMS-UI-05.f | Mỗi widget Dashboard có loading, empty và error có thử lại; widget lỗi không kéo widget khác | C, E | PASS | `src/modules/dashboard/DashboardView.spec.ts#shows a labelled skeleton inside a widget whose data is still loading` · `src/modules/dashboard/DashboardView.spec.ts#shows the empty state inside a widget without data` · `src/modules/dashboard/DashboardView.spec.ts#keeps other widgets visible when one fails and can retry it` · `src/modules/dashboard/DashboardView.spec.ts#keeps the low-stock list when recent orders fail, and retrying reloads only recent orders` · `src/modules/dashboard/DashboardView.spec.ts#turns the whole hero into an error with retry when its chart fails` · `e2e/Dashboard.spec.ts#TC-DASH-004 one failing widget shows an error with retry while the others stay visible` |
| CMS-FORM-01.a | Refetch không ghi đè draft đã dirty | C, I | Not assessed | — |
| CMS-FORM-02.a | Submit lỗi hiện validation summary và focus field lỗi đầu tiên | C, E | Not assessed | — |
| CMS-FORM-02.b | Action bar của form dính, luôn trong viewport kể cả 375px | E | Not assessed | — |
| CMS-MAP-01.a | Mỗi DTO → model mapper có spec cho rename, optional/default và normalization | U, K | Not assessed | — |
| CMS-CACHE-01.a | Mutation invalidates/updates đúng query; không làm mới cache không liên quan | I | Not assessed | — |
| CMS-CONTRACT-01.a | `gen:api` không tạo diff ngoài Contract Version đã pin; typecheck pass riêng | K | Not assessed | — |
| CMS-ERROR-01.a | Error policy canonical map status/code tới ownership và presentation đúng | U, C | PARTIAL | `src/modules/colors/ColorEditView.spec.ts#shows a duplicate Color code on the code field without a toast` · `src/modules/colors/ColorEditView.spec.ts#uses one default toast for an unconfigured Color create error` · `src/modules/colors/ColorEditView.spec.ts#uses the default toast for a 409 while editing a Color` · `src/modules/sizes/SizeEditView.spec.ts#shows a duplicate Size code on the code field without a toast` · `src/modules/sizes/SizeEditView.spec.ts#uses one default toast for an unconfigured Size create error` · `src/modules/sizes/SizeEditView.spec.ts#uses the default toast for a 409 while editing a Size` · `e2e/ColorAndSize.spec.ts#TC-COL-001: duplicate Color code appears on the code field` · `e2e/ColorAndSize.spec.ts#TC-SIZ-001: duplicate Size code appears on the code field` · `src/modules/vouchers/VoucherCreateView.spec.ts#shows a duplicate Voucher code on the code field without a toast` · `src/modules/vouchers/VoucherCreateView.spec.ts#uses one default toast for an unconfigured Voucher create error` · `src/modules/vouchers/VoucherEditView.spec.ts#uses the default toast for a 409 while editing a Voucher` · `src/modules/vouchers/VoucherEditView.spec.ts#uses the default toast when deleting a Voucher fails` · `src/modules/settings/StoreSettingsView.spec.ts#shows one default toast for a Store settings validation error with fields` · `src/modules/settings/StoreSettingsView.spec.ts#shows one default toast when saving Store settings fails` · `e2e/Vouchers.spec.ts#TC-VOU-001: duplicate Voucher code appears on the code field` · `e2e/StoreSettings.spec.ts#TC-SET-001: a failed Store settings save shows one toast` · `src/modules/products/ProductCreateView.spec.ts#Create 422 with fields shows one default toast and no field error` · `src/modules/products/ProductEditView.spec.ts#Update 409 shows one default toast` · `src/modules/products/lib/composables/useProductVariants.spec.ts#PATCH 409 shows priceBelowSale only on the Variant saved` · `src/modules/products/lib/composables/useProductVariants.spec.ts#Archive 500 shows one default toast` · `src/modules/products/lib/composables/useProductSalePrices.spec.ts#Create 409 shows salePrices.conflict in the form, no toast` · `src/modules/products/lib/composables/useProductSalePrices.spec.ts#Create 400 shows salePrices.rejected in the form, no toast` · `src/modules/products/lib/composables/useProductSalePrices.spec.ts#End 409 shows one default toast` · `src/modules/products/lib/composables/useProductImages.spec.ts#422 on attach shows media.rejected without retry` · `src/modules/products/lib/composables/useProductImages.spec.ts#Storage failure shows media.failed with retry` · `src/modules/products/lib/composables/useProductImages.spec.ts#Cancel shows media.cancelled with retry` · `e2e/ProductEditor.spec.ts#TC-PEF-005: a failed product save shows one toast and keeps the edits` · `e2e/ProductEditor.spec.ts#TC-PEF-007: an overlapping sale price shows the form alert` · `e2e/ProductEditor.spec.ts#TC-PEF-008: a rejected image shows the rejected message without retry` · `src/modules/dashboard/DashboardView.spec.ts#shows a failed account load once and stops loading when the dashboard opens before the account is loaded` · `e2e/Dashboard.spec.ts#TC-DASH-005: reloading the dashboard loads the account once and shows the widgets without an error toast`. Thiếu: các màn hình còn lại của Ticket 17 chưa chuyển sang error policy. |

## E2E smoke journeys

| Criterion | Journey | Trạng thái | Bằng chứng |
| --- | --- | --- | --- |
| CMS-E2E-01 | Protected route → Login → safe return sau đăng nhập | Not assessed | — |
| CMS-E2E-02 | Admin → navigation và route quan trọng | Not assessed | — |
| CMS-E2E-03 | Staff → action thiếu permission bị ẩn | Not assessed | — |
| CMS-E2E-04 | Create/edit đại diện → success → cache/list cập nhật | Not assessed | — |
| CMS-E2E-05 | Expired session khi thao tác → xoá cache → Login | Not assessed | — |

Cross-browser là `N/A`: CMS nội bộ chỉ hỗ trợ Chromium đã chọn. E2E route-mock không chứng minh Backend authorization hay persistence.

## Khi cập nhật bảng

PR phải cập nhật criterion liên quan khi đổi P0/P1 behavior, Contract Version, Backend rule/permission, bằng chứng test hoặc test layer. Giữ ID ổn định; mã đã bỏ trở thành tombstone và không được tái sử dụng.

Tra cứu: [chiến lược](strategy.md) · [runtime](runtime.md) · [toàn bộ tài liệu](../../README.md).
