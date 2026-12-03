# Phân loại phần lõi: session, permission, errors, generated

Type: research
Status: open
Blocked by:

## Question

Với từng file ngoài `endpoints/`, `mappers/` trong `src/integrations/backend/` (`client/*`, `errors/*`, `session/*`, `permission.ts`, `generated/*`): nó import gì, ai import nó, nó có biết nghiệp vụ (Vai trò, Quyền, tài khoản) không? Từ đó xếp mỗi file vào **lõi** (`src/shared/api/`, không biết nghiệp vụ, không import module) hay **thuộc module** (vd `auth`), và nêu chỗ nào nếu chuyển sẽ đảo chiều phụ thuộc (`shared` → `modules`, `app`) mà ESLint chặn. Ghi cả `scripts/GenApi.ts`, `src/testing/` và `vite.config.ts` có trỏ tới đường dẫn nào.
