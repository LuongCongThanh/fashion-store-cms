# Navigation và tiện ích vận hành

Trang này chỉ ghi những gì đã có trong `src/` và config. Tính năng chưa làm (phím tắt theo route, bảng phím tắt, xem gần đây, xuất CSV, sao chép nhanh, bộ lọc đã lưu, thao tác hàng loạt, thời gian tương đối) là đề xuất ở [tài liệu bổ trợ](../../supporting/research/app-capabilities-proposal.md), không phải luật.

## Navigation

- `layouts/navigation.ts` là **nơi duy nhất** đọc route meta để dựng điều hướng. `buildNavigation(routes, can)` là hàm thuần, trả `{ sidebar, sidebarGroups, commands, shortcuts, titleOf, breadcrumbs }`. `useNavigation()` bọc nó reactive với `useAuth().can`.
- Sidebar (`SidebarNav.vue`), breadcrumb (`AppBreadcrumb.vue`) và `document.title` chỉ render kết quả này, không tự đọc `meta`.
- `router.ts` đặt `document.title` từ `titleOf(route)` sau mỗi lần điều hướng, không tự đọc `meta.titleKey`.
- Command palette render `commands` (mục dưới). `shortcuts` đã được tính từ `meta.command.shortcut` nhưng chưa có component nào đọc nó.
- Test: `src/layouts/navigation.spec.ts`, gọi thẳng `buildNavigation`, không mount.

Route meta dùng chung (khai báo kiểu trong `src/app/router/routeMeta.d.ts`):

> Nguồn: [`src/app/router/routeMeta.d.ts`](../../../src/app/router/routeMeta.d.ts) — tài liệu không chép lại code, đọc file.

## Command palette

- `layouts/components/AppShell.vue` render `UDashboardSearch` của Nuxt UI. Hai cách mở: nút Tìm kiếm (`UDashboardSearchButton` trong `AppHeader.vue`) và `Ctrl/⌘ + K` (`defineShortcuts`, không chạy khi đang gõ trong ô nhập).
- Lệnh lấy từ `useNavigation().commands`, nên chỉ có route mà người dùng có quyền. Lệnh chia theo `meta.command.group`: `navigate` (nhãn `nav.menu`) và `create` (nhãn `common.create`). Nhóm không có lệnh thì ẩn. Hiện chưa route nào khai `group: 'create'`.
- Nhãn lệnh dịch từ `meta.titleKey`. Chọn một lệnh thì `router.push` tới route đó.
- Test: `src/app/views/layout.spec.ts`, `e2e/CommandPalette.spec.ts` (TC-CMD-001…004).

## Cảnh báo rời trang khi chưa lưu

`shared/composables/useUnsavedGuard.ts` nhận cờ dirty: `onBeforeRouteLeave`, `onBeforeRouteUpdate` (đổi record) và `beforeunload`, hỏi qua `useConfirm()`. Composable editor của các module gọi nó (ví dụ `useProductEditor.ts`, `useStoreSettingsEditor.ts`).

## Tool cho dev

| Tool | Vai trò |
| --- | --- |
| `vite-plugin-checker` | Hiện lỗi `vue-tsc` và ESLint trên overlay trình duyệt khi `npm run dev` |
| `vite-plugin-vue-devtools` | Vue devtools trong trang, chỉ khi dev server |
| `@tanstack/vue-query-devtools` | Xem cache query; `App.vue` chỉ load khi `import.meta.env.DEV` |
| `@faker-js/faker` | Factory dữ liệu test: `src/testing/factories/<entity>.factory.ts` |
| `.github/dependabot.yml` | Cập nhật hằng tháng, gom bản minor và patch theo ecosystem; bản major không tự động |
| `knip` | Tìm file, export, dependency thừa; job CI `knip` không chặn merge |
| `rollup-plugin-visualizer` | `npm run analyze` xem kích thước bundle (`dist/stats.html`) |

---

Tra cứu: [Mục lục chủ đề](../conventions/README.md) · [Toàn bộ tài liệu](../../README.md).
