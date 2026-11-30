import type { Permission } from '@integrations/backend/permission'

// Chính sách chặn màn hình chưa có API. Issue 05 chuyển file này sang `modules/auth/types/permission.types.ts`;
// kiểu `Permission` của API Contract đã ở `integrations/backend/permission.ts` (issue 03).

/**
 * Quyền của màn hình chưa có hợp đồng API (đơn hàng, tồn kho, khách hàng, cài đặt).
 * API không bao giờ cấp các chuỗi này nên `can()` luôn trả false: route ẩn khỏi menu, guard trả 403.
 * Slice nối API của màn hình nào thì đổi sang `Permission` thật và xoá chuỗi đó khỏi đây.
 */
export type PendingPermission =
  | 'order:read'
  | 'order:write'
  | 'inventory:read'
  | 'inventory:write'
  | 'customer:read'
  | 'settings:read'
  | 'settings:write'

/** Quyền mà route, nút hoặc widget yêu cầu. */
export type RequiredPermission = Permission | PendingPermission
