# 02: Tài liệu chính thống khớp code

Status: done

**What to build:** Mọi câu trong `docs/canonical/` mô tả đúng `src/` và config hiện tại. Phần chưa có thì chuyển sang tài liệu bổ trợ hoặc thành issue.

**Blocked by:** —

- [x] `architecture/app-capabilities.md`: chỉ giữ những gì đã có (`buildNavigation`, `useUnsavedGuard`, dev tools). Chuyển phần chưa có sang `docs/supporting/research/`, ghi rõ là đề xuất. Sửa dòng "Navigation" ở `conventions/README.md:24`.
- [x] `architecture/http-session.md:17,41,42`: mô tả đúng `createXxxApi(http)` cùng `useXxxApi()`; bỏ câu slice 07–14 đã cũ; sửa tên file `runtime.spec.ts`.
- [x] Luật test mapper (ADR 0005:16, `data-flow.md:29,44`): giữ luật, ghi rõ hiện mới có `auth.mapper.spec.ts`, và mở issue bổ sung test. Đã mở [issue 05](05-mapper-tests.md).
- [x] `module-boundaries.md:44`: bỏ ý component sanitize DOMPurify, hoặc ghi rõ "chưa có, `v-html` bị cấm".
- [x] `project-structure.md:21`: PWA nằm ở `src/pwa`.
- [x] `testing/strategy.md:3,29`, `traceability.md:3,5`: sửa path sang workspace `docs/testing/` và `be-demo/docs/canonical/business/`; bỏ câu lặp; dùng tên file hiện tại.
- [x] `testing/runtime.md:15-21`: dùng tên spec có thật; đổi "feature" thành "module".
- [x] `navigation.md:25,65`: sửa tên file `routes.ts` và text link `permission.ts`.
- [x] Mã tham chiếu cũ "CONVENTIONS §A/§T/§M" và D-code trong `architecture/README.md` và `data-flow.md`: thay bằng link tới file chủ đề; thêm ADR 0005 vào danh sách quyết định ở dòng 25.
