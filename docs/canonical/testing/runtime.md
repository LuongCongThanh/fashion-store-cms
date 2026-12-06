# Kiểm thử và runtime dùng chung

> Cấu hình unit/component test của source hiện tại. Phạm vi và tầng test: [chiến lược](strategy.md); trạng thái bằng chứng theo kịch bản: [traceability](traceability.md).

## Cấu hình unit / component test (Vitest)

> Test gì, ở tầng nào và danh sách kịch bản: [chiến lược kiểm thử](strategy.md), [traceability](traceability.md). Mục này giữ cách dựng test.

**Công cụ:** `vitest`, `@vue/test-utils`, `jsdom`, `@vitest/coverage-v8`, `axios-mock-adapter`.

**Chiến lược fake API (đã bỏ MSW):**

| Loại test                              | Cách fake                                                                                                                                        | Ví dụ                                                                            |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| Unit logic thuần (util, schema, guard) | Không fake                                                                                                                                       | `login.schema.spec.ts`, `safeRedirect.spec.ts`                                   |
| HTTP client                            | `createHttpClient({ session, transport: mock.adapter() })` trực tiếp trong `httpClient.spec.ts` (Session dựng bằng `createSession({ initial })`) | N request 401 → 1 lần `session.refresh()`; mất mạng → `ApiError` `NETWORK_ERROR` |
| Session                                | Pinia thật; `callRefresh`, `clearCache` là `vi.fn()` truyền vào `createSession()`                                                               | `session.spec.ts`: signIn/logout, refresh thất bại → phát `authFailure`          |
| Component / composable / view          | `axios-mock-adapter` trên HTTP client mà `renderWithPlugins()` cung cấp — **một seam duy nhất là HTTP**                                          | `ProductListView.spec.ts`, `ColorEditView.spec.ts`                               |
| Code dùng module khác                  | Chỉ được mock public entry của module đó: `vi.mock('@modules/auth/lib/composables/useAuth')`                                                      | `guards.spec.ts` (guard dùng `useAuth`)                                          |

Cấm `vi.mock` vào file nội bộ của module (`lib/api/`, `lib/stores/`…): test bị buộc vào cấu trúc file, đổi tên là vỡ.

**Quy tắc**

- Test đặt cạnh file nguồn (`*.spec.ts`); E2E ở `e2e/`, Vitest không quét `e2e/`.
- Mỗi test tự tạo Pinia (`createTestingPinia` hoặc `setActivePinia(createPinia())`), `QueryClient` mới (`retry: false`), i18n mới — tất cả do `createAppRuntime()` tạo trong `renderWithPlugins()`; không có singleton nào để rò giữa các test.
- `src/testing/setup.ts` bật `enableAutoUnmount(afterEach)` và xoá `localStorage`/`sessionStorage` sau mỗi test (Nuxt UI dùng shared composable cho locale/toast — không unmount là rò state).
- Helper `renderWithPlugins()` trong `src/testing/render.ts` gọi **chính** `createAppRuntime()` của app ([ADR 0002](../adr/0002-state-runtime-and-session.md)) với override: transport mock (`axios-mock-adapter`), `notifier` giả, `session` khởi tạo sẵn trạng thái đã đăng nhập (override được), `retry: false`. Trả về `http` mock để khai báo response và `notifier` để assert toast. Không tự ráp plugin riêng → wiring test không lệch wiring prod.
- Không snapshot toàn component; assert theo hành vi (text, event, gọi API).
- Coverage hiện cấu hình báo cáo trong `vitest.config.ts`; không suy threshold từ một số đo lịch sử.

> Nguồn: [`vitest.config.ts`](../../../vitest.config.ts) — tài liệu không chép lại code, đọc file.

> Nguồn: [`src/testing/setup.ts`](../../../src/testing/setup.ts) — tài liệu không chép lại code, đọc file.

> Nguồn: [`src/testing/render.ts`](../../../src/testing/render.ts) — tài liệu không chép lại code, đọc file.

Chạy coverage bằng `npm run test:coverage` theo package.json.

---

Tra cứu: [Mục lục chủ đề](../conventions/README.md) · [Toàn bộ tài liệu](../../README.md).
