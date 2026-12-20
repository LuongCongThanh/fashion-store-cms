# 17-04-categories: Report — results, evidence, review

|  |  |
| --- | --- |
| Ticket | [04 — categories](../../../docs/supporting/plan/tasks/todo/17-declarative-error-handling/issues/04-categories.md) — categories error display migration |
| Code | `feature/17-04-categories-work` — commits: none |
| Date | 2026-12-20 |
| Mode | lite (slice S1) |
| Results | component 6/6 · e2e 9/9 · real API 0/0 (not needed) |

## 1. Summary

AC01–AC03 được chứng minh qua component tests và route-mocked E2E. Không cần chạy Real API: thay đổi chỉ khai báo chính sách hiển thị lỗi client theo status đã có trong Contract, không phụ thuộc dữ liệu/persistence của Backend; các seam này đã được duyệt ở G1. Review fix round và full verification đều pass; đang chờ G2.

## 2. Results per AC

| AC | Short text | Tests | Data | Result | Evidence |
| --- | --- | --- | --- | --- | --- |
| AC01 | POST 409 → field name; PATCH 409 → default toast | POST 409 field association; PATCH 409 toast once and valid field; TC-CAT-001/002/005 | Route-mocked 409 | ✅ PASS | [Evidence index](../../evidence/17-04-categories/INDEX.md): TC-CAT-001/002/005 |
| AC02 | DELETE 409 → deleteBlocked | DELETE 409 state and alert; TC-CAT-003 keyboard confirmation | Route-mocked 409 | ✅ PASS | [Evidence index](../../evidence/17-04-categories/INDEX.md): TC-CAT-003 |
| AC03 | Remove local catch; default toast once | Generic 500 toast once; TC-CAT-004 checks the visible semantic toast item and its copy | Route-mocked 500 | ✅ PASS | [Evidence index](../../evidence/17-04-categories/INDEX.md): TC-CAT-004 |

Evidence index: [INDEX.md](../../evidence/17-04-categories/INDEX.md). Look first: TC-CAT-001–005 trong `e2e/CategoryTree.spec.ts`.

### Verification

Final gate: `.delivery/17-04-categories/logs/gate/final/summary.md` — GATE GREEN. Full verify: [summary](../../17-04-categories/logs/gate/verify/summary.md), [verification.json](../../17-04-categories/verification.json); `check-verification` → VERIFICATION OK. Không có optional check bị bỏ qua. Real API không chạy vì AC chỉ đổi cách hiển thị lỗi theo Contract, không phụ thuộc dữ liệu Backend; G1 đã duyệt route-mocked seams.

## 3. External requests

Không có.

## 4. Code review

Review mode: Standards và Spec chạy song song. Fixed point: `b9fba7c2a0539b9049184f267ee430538af25195`.

### 4.1 Standards

| # | Severity | File:line | Finding | Standard | Verdict |
| --- | --- | --- | --- | --- | --- |
| S-01 | Hard | `CategoryEditView.spec.ts:13` | Response detail lặp lại, không có Generated API type | `runtime.md:37`: dữ liệu API lấy type từ Generated API | Fixed: dùng builder có type `CategoryResponseDto` |
| S-02 | Smell | `CategoryEditView.spec.ts:13` | Possible Duplicated Code trong fixture response | Heuristic, không phải vi phạm cứng | Fixed: gom shape vào một typed builder |

### 4.2 Spec

| # | Kind (missing / out of scope / possibly wrong) | File:line | Finding | AC line | Verdict |
| --- | --- | --- | --- | --- | --- |
| P-01 | missing assertion | `CategoryTree.spec.ts:176` | TC-CAT-004 chưa chứng minh notification có semantic structure | AC03 test design: lỗi phải có mặt với assistive technology, không có local message trùng | Fixed: kiểm tra một toast list item hiển thị có title và description |

### 4.3 AC ↔ test

| AC | Tests that assert the outcome | Enough? | Notes |
| --- | --- | --- | --- |
| AC01 | POST 409 field association; PATCH 409 toast once/field valid; TC-CAT-001/002/005 | Yes | Component và route-mocked E2E |
| AC02 | DELETE 409 blocked alert; TC-CAT-003 keyboard confirmation | Yes | `role="alert"` và E2E |
| AC03 | Generic 500 toast once/no field error; TC-CAT-004 | Yes | E2E xác minh toast trong semantic list item, chỉ một title và có description |

### 4.4 Scope

`check-scope`: S1, review-r1 và verify đều OK. `category.mapper.ts` được thêm vào plan để export Generated DTO type cho fixture; shared file `docs/canonical/testing/traceability.md` được G1 duyệt. `.codex/` là thay đổi có sẵn được giữ nguyên.

### 4.5 Requested changes

| Date | Request | Files | Tests |
| --- | --- | --- | --- |
| — | Không có | — | — |

## 5. Risks and open items

| # | Item | Severity | Owner |
| --- | --- | --- | --- |

## 6. Data left on shared environments

| Record | Date | Action | Final state |
| --- | --- | --- | --- |
| — | — | Không chạy Real API; không ghi dữ liệu | Không có thay đổi |

## 7. Re-run

```bash
npm test -- src/modules/categories/CategoryCreateView.spec.ts src/modules/categories/CategoryEditView.spec.ts
VITE_API_BASE_URL=/api VITE_MOCK_AUTH=false npx vite --port 4174 --strictPort --bypass-lock
PLAYWRIGHT_JSON_OUTPUT_NAME=.delivery/17-04-categories/logs/e2e.json npx playwright test --reporter=list,json e2e/CategoryTree.spec.ts --workers=1
```

Chạy Vite ở terminal riêng; sau browser check, dừng đúng PID và xác nhận cổng 4174 trống.
