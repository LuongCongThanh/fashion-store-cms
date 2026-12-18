# 01-11-tree-matrix: Report — results, evidence, review

|  |  |
| --- | --- |
| Ticket | [01-11-tree-matrix](../../../docs/supporting/plan/tasks/todo/01-ui-ux-hardening/issues/11-tree-matrix.md) — Category tree |
| Code | `feature/01-11-tree-matrix` — commits: `git log --oneline --grep "01-11"` |
| Date | 2026-12-18 |
| Mode | lite |
| Results | unit 568/568 · e2e 25/25 (API mock) · be-demo local: lên, xuống, bị từ chối đều đạt |

## 1. Summary

AC01 và AC02 đạt. Mỗi dòng Category có menu ⋯ để đưa lên, xuống, vào trong, ra ngoài chỉ bằng bàn phím; focus ở lại đúng dòng và vị trí mới được đọc lên. Kéo-thả giữ nguyên. Phần permission matrix đã bỏ khỏi ticket (spec Q5). Trên be-demo local, lên và xuống được lưu đúng; vào trong và ra ngoài thành công mới kiểm bằng API mock (mục 5).

## 2. Results per AC

| AC | Short text | Tests | Data | Result | Evidence |
| --- | --- | --- | --- | --- | --- |
| AC01 | Sắp xếp bằng bàn phím/menu | `categoryTree.spec.ts`, `CategoryListView.spec.ts`, TC-TREE-001, TC-TREE-002 | mock | ✅ | `.delivery/evidence/01-11-tree-matrix/e2e/AC01/` |
| AC02 | Spec di chuyển bằng bàn phím | `CategoryListView.spec.ts`, TC-TREE-001 | mock | ✅ | `.delivery/evidence/01-11-tree-matrix/e2e/AC01, AC02/` |

Evidence index: `.delivery/evidence/01-11-tree-matrix/INDEX.md`. Look first: `e2e/CategoryTree.spec.ts`.

Trình duyệt (API mock, trước lượt sửa review; sau đó giao diện chỉ đổi key i18n của nhãn nút, chữ không đổi): Admin 375px sáng/vi, 375px tối/en, 1280px sáng/en, 1280px tối/vi; Staff 375px sáng/vi, 1280px tối/en. Không tràn khung, không lỗi console, Staff không có menu.

be-demo local (2026-12-18, Admin, chỉ bàn phím, tải lại trang sau mỗi bước): đưa lên 3 PATCH 200, đưa xuống 2 PATCH 200, thứ tự còn đúng, focus ở lại nút menu. Chuyển vào Category đang có Sản phẩm: Backend trả 409 (BR-CAT-32), CMS báo lỗi, cây giữ nguyên.

E2E từng trượt vì quá 5 giây khi máy quá tải (tải 18–34 trên 16 CPU, be-demo đang chạy test). Hai test trượt đầu tiên đạt 16/16 với một worker; khi máy rảnh, gate xanh và toàn bộ E2E đạt 25/25.

## 3. External requests

Không có.

## 4. Code review

### 4.1 Standards

| # | Severity | File:line | Finding | Standard | Verdict |
| --- | --- | --- | --- | --- | --- |
| S1 | judgement | `e2e/CategoryTree.spec.ts` | Có thể nhiều E2E cho một tính năng | testing/strategy.md | reported: focus và độ rộng cần trình duyệt thật |
| S2 | judgement | `CategoryTree.vue` | Nhãn menu ghép chuỗi | localization.md | fixed: key `categories.rowActions` |
| S3–S5 | smell | `CategoryTree.vue`, `categoryTree.ts` | Ép kiểu `CategoryMove`, lặp cách lấy anh em, vài tên chưa rõ | baseline | reported |

### 4.2 Spec

| # | Kind (missing / out of scope / possibly wrong) | File:line | Finding | AC line | Verdict |
| --- | --- | --- | --- | --- | --- |
| F1 | possibly wrong | `useCategoryMutations.ts` | PATCH sau lỗi thì PATCH trước đã lưu | AC01 | reported: giới hạn đã nêu ở G1, ghi trong spec mục 6 |
| F2, F3, F5, F8 | missing | hai file spec | Thiếu ca PATCH sau lỗi, trùng số, đi xuống, ra ngoài, đang lưu | AC01, AC02 | fixed: thêm test |
| F4 | possibly wrong | `CategoryTree.vue` | Category có cha không nằm trong danh sách thì không di chuyển được bằng menu | AC01 | reported: CMS đọc đủ mọi trang nên khó xảy ra |
| F6 | out of scope | `CategoryTree.vue` | Cột cuối rộng thêm | AC01 | fixed: ghi vào spec, cần chỗ cho nút ⋯ |
| F7 | out of scope | `CategoryTree.vue` | Trả focus cho mọi control trong cây | AC01 | reported: nút sửa cũng mất focus khi dòng đổi chỗ |

### 4.3 AC ↔ test

| AC | Tests that assert the outcome | Enough? | Notes |
| --- | --- | --- | --- |
| AC01 | `categoryTree.spec.ts`, `CategoryListView.spec.ts`, TC-TREE-001, TC-TREE-002 | Có | Kiểm request, thứ tự, hoàn tác, quyền |
| AC02 | `CategoryListView.spec.ts`, TC-TREE-001 | Có | Chỉ dùng phím, kiểm focus và thông báo |

### 4.4 Scope

`check-scope` OK. File dùng chung: `vi.json`, `en.json` (thêm key), `traceability.md` (thêm CMS-CAT-02.a, PASS). Gate chạy trên bản sao chỉ có thay đổi của ticket; sau đó các file skill được gộp theo yêu cầu (mục 4.5) và `agents:check` đạt trong working tree.

### 4.5 Requested changes

| Date | Request | Files | Tests |
| --- | --- | --- | --- |
| 2026-12-18 | Gộp bản cập nhật skill `code-review`, `grilling`, `tdd` vào PR | `SKILL.md` của 3 skill ở `.agents/skills`, `.claude/skills`, `.github/skills`; `skills-lock.json` | `agents:check` đạt |

## 5. Risks and open items

| # | Item | Severity | Owner |
| --- | --- | --- | --- |
| 1 | Vào trong và ra ngoài thành công chưa kiểm với be-demo: mọi Category gốc ở đó đều có Sản phẩm hoặc không có cấp con | thấp | — |
| 2 | API không có lệnh đổi thứ tự gộp nên lỗi giữa chừng có thể lưu một phần | thấp | Backend, nếu cần |
| 3 | Menu vẫn hiện "Chuyển vào" với Category đang có Sản phẩm vì API danh sách không cho biết; Backend từ chối | thấp | — |
| 4 | E2E có thể quá 5 giây khi máy quá tải | thấp | — |

## 6. Data left on shared environments

Không có môi trường dùng chung. Trên be-demo local:

| Record | Date | Action | Final state |
| --- | --- | --- | --- |
| Category Shoes, Pants, Shirts | 2026-12-18 | Đổi `sortOrder` khi kiểm | Đã trả về 0; chỉ `updatedAt` đổi |

Lượt kiểm đầu bị ngắt trước bước trả dữ liệu. Giá trị 0 được suy ra từ seed cũ (không đặt `sortOrder`) và trạng thái còn lại, rồi trả về.

## 7. Re-run

```bash
npx vitest run src/modules/categories
npx playwright test e2e/CategoryTree.spec.ts
```
