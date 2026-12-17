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
| Session                                | Pinia thật; `callRefresh`, `clearCache` là `vi.fn()` truyền vào `createSession()`                                                               | `session.spec.ts`: signIn/logout, `restore()` riêng gặp 401 không phát `authFailure`, `refresh()` gặp 401 có phát, mạng/5xx giữ phiên          |
| Component / composable / view          | `axios-mock-adapter` trên HTTP client mà `renderWithPlugins()` cung cấp — HTTP là seam duy nhất để giả phản hồi Backend                         | `ProductListView.spec.ts`, `ColorEditView.spec.ts`                               |
| Code dùng module khác                  | Chỉ được mock public entry của module đó: `vi.mock('@modules/auth/lib/composables/useAuth')`                                                      | `guards.spec.ts` (guard dùng `useAuth`)                                          |

Cấm `vi.mock` vào file nội bộ của module (`lib/api/`, `lib/stores/`…): test bị buộc vào cấu trúc file, đổi tên là vỡ.

**Quy tắc**

- Test đặt cạnh file nguồn (`*.spec.ts`); E2E ở `e2e/`, Vitest không quét `e2e/`.
- Component/view test dùng `renderWithPlugins()` để `createAppRuntime()` tạo Pinia, `QueryClient` (`retry: false`) và i18n mới. Unit test store có thể tự tạo Pinia bằng `createTestingPinia` hoặc `setActivePinia(createPinia())`. Không dùng singleton có thể rò giữa các test.
- `src/testing/setup.ts` bật `enableAutoUnmount(afterEach)` và xoá `localStorage`/`sessionStorage` sau mỗi test (Nuxt UI dùng shared composable cho locale/toast — không unmount là rò state).
- Helper `renderWithPlugins()` trong `src/testing/render.ts` gọi **chính** `createAppRuntime()` của app ([ADR 0002](../adr/0002-state-runtime-and-session.md)) với override: transport mock (`axios-mock-adapter`), `notifier` giả, `session` khởi tạo sẵn trạng thái đã đăng nhập (override được), `retry: false`. Trả về `http` mock để khai báo response và `notifier` để assert toast. Không tự ráp plugin riêng → wiring test không lệch wiring prod.
- Không snapshot toàn component; assert theo hành vi (text, event, gọi API).
- Coverage hiện chỉ báo cáo trong `vitest.config.ts`; chưa có threshold. Không suy threshold từ một số đo lịch sử. Khi audit xong P0/P1, đo baseline trên production code (loại test-support, Generated API và declaration) rồi mới đề xuất ratchet chống suy giảm.

## Test ổn định và dễ đọc

- Chờ điều kiện quan sát được bằng `findBy*`, `waitFor` hoặc helper flush phù hợp; không chờ bằng delay tùy ý.
- Request race dùng deferred promise hoặc mock response được điều khiển. Test dùng fake timer phải trả real timer trong cleanup.
- Console warning/error ngoài allowlist phải làm test fail. Không thêm allowlist chỉ để che warning chưa hiểu nguyên nhân.
- Dữ liệu API lấy type từ Generated API. Factory/builder tạo object mặc định hợp lệ; mỗi test chỉ override field liên quan và không dùng dữ liệu ngẫu nhiên không seed.
- Ưu tiên assertion theo role, accessible name, label và trạng thái nhìn thấy. Chỉ assert nguyên văn khi wording là contract; chỉ dùng `data-testid` khi không có selector semantic ổn định.

> Nguồn: [`vitest.config.ts`](../../../vitest.config.ts) — tài liệu không chép lại code, đọc file.

> Nguồn: [`src/testing/setup.ts`](../../../src/testing/setup.ts) — tài liệu không chép lại code, đọc file.

> Nguồn: [`src/testing/render.ts`](../../../src/testing/render.ts) — tài liệu không chép lại code, đọc file.

Chạy coverage bằng `npm run test:coverage` theo package.json.

---

Tra cứu: [Mục lục chủ đề](../conventions/README.md) · [Toàn bộ tài liệu](../../README.md).
