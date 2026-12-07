# 03: File gốc tiếng Việt và hook đúng

Status: done

**What to build:** `CLAUDE.md`, `AGENTS.md`, `CONTRIBUTING.md`, `GLOSSARY.md` có lời văn tiếng Việt theo luật ngôn ngữ của `docs/agents/docs-structure.md`. Identifier, lệnh, path và thuật ngữ trong `GLOSSARY.md` giữ tiếng Anh.

**Blocked by:** —

- [x] Dịch bốn file. Không thêm hay bớt luật; so từng luật trước và sau khi dịch.
- [x] `CONTRIBUTING.md`: mô tả đúng `.husky/pre-push`. Hook chạy typecheck, bỏ qua khi thay đổi chỉ gồm docs hoặc ci, và chặn push thẳng vào `main`/`dev`/`master`. Hook không chạy test. Sửa tên required check thành `pr-title / conventional-title` và `pr-body / template-sections` (trên `main` còn tên cũ `conventional-title`, `template-sections`).
- [x] Mục "Khác biệt" trong `CONTRIBUTING.md` chỉ giữ lệnh và job riêng của CMS, theo `git-flow.md`.
