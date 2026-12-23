# Đề xuất tiện ích vận hành chưa làm

**Tài liệu bổ trợ**: chỉ tham khảo, không phải luật.

Đây là **đề xuất**, chuyển từ `canonical/architecture/app-capabilities.md` ngày 07/12/2026 vì chưa có trong `src/`. Chỉ thành yêu cầu khi một Ticket hoặc ADR chấp nhận. Phần đã có (Navigation, command palette, `useUnsavedGuard`, tool cho dev) ở [Navigation và tiện ích vận hành](../../canonical/architecture/app-capabilities.md). Command palette đã làm ở [01-ui-ux-hardening issue 15](../plan/tasks/todo/01-ui-ux-hardening/issues/15-command-palette.md) (#197); bảng dưới chỉ còn phần mở rộng chưa làm.

| Tính năng | Cách làm đề xuất | Phase dự kiến cũ | Hiện trạng `src/` |
| --- | --- | --- | --- |
| Mở rộng command palette | Nhóm "Hành động nhanh" (Tạo Sản phẩm, Tạo danh mục…) khai `meta.command.group: 'create'` trên route create; nhóm "Tìm kiếm" gọi query tìm kiếm của module | P5 | Palette đã có trong `AppShell.vue` và đã render nhóm `create`, nhưng chưa route nào khai `group: 'create'`. Chưa có nhóm Tìm kiếm |
| Phím tắt | `defineShortcuts` của Nuxt UI đọc `useNavigation().shortcuts`, gộp phím từ `meta.command.shortcut` (`g d`, `g p`, `g o`, `n`) với phím toàn cục (`/`, `?`, `Ctrl/⌘+K`) | P5 | `defineShortcuts` mới chỉ gắn `Ctrl/⌘+K` mở palette (`AppShell.vue`); chưa đọc `useNavigation().shortcuts`. Chỉ route dashboard khai báo `shortcut: ['g', 'd']` |
| Bảng phím tắt | `layouts/components/ShortcutsHelpModal.vue`, render `useNavigation().shortcuts` | P5 | Chưa có |
| Bộ lọc đã lưu | Trong `useListState.ts`: lưu và đặt tên tổ hợp filter vào `localStorage` theo route (`cms.views.<routeName>`) | P5 | Chưa có |
| Xem gần đây | `shared/composables/useRecentItems.ts` lưu 10 bản ghi vừa mở (id, title, route), hiện trong command palette | P5 | Chưa có |
| Thao tác hàng loạt | Chọn nhiều dòng và thanh bulk action (xoá, đổi trạng thái), luôn qua `useConfirm()` | P5 | `DataTable.vue` và `DataTableToolbar.vue` đã hỗ trợ chọn dòng và chỗ cho thanh thao tác; chưa màn hình nào dùng |
| Xuất CSV | Hàm xuất CSV không dùng thư viện, xuất theo filter hiện tại | P10 | Chưa có |
| Sao chép nhanh | Component sao chép (SKU, mã đơn) dùng `useClipboard` của VueUse | P5 | Chưa có |
| Thời gian tương đối | Thời gian tương đối kèm tooltip ngày giờ đầy đủ | P5 | Chưa có. Repo format ngày qua `Intl` (`shared/formatting/`), không cài `dayjs` |

Khi làm một dòng: theo luật hiện hành ở [cấu trúc source](../../canonical/conventions/project-structure.md) và [naming](../../canonical/conventions/naming.md) (ví dụ composable `useXxx.ts`, không `UseXxx.ts`; không có `shared/lib/`), rồi chuyển phần đã làm vào `app-capabilities.md`.
