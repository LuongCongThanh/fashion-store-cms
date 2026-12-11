import { z } from 'zod'

/** Mời Quản lý shop: chỉ email; người được mời tự đặt họ tên và mật khẩu qua Lời mời (US-1001). */
export const createInternalAccountSchema = z.object({
  email: z.email(),
})
export type CreateInternalAccountInput = z.infer<typeof createInternalAccountSchema>

export const renameInternalAccountSchema = z.object({ fullName: z.string().trim().min(1) })
export type RenameInternalAccountInput = z.infer<typeof renameInternalAccountSchema>

/** API phân trang bằng `page` + `limit`, chưa hỗ trợ tìm kiếm hay lọc. */
export const internalAccountListSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
})
export type InternalAccountListParams = z.infer<typeof internalAccountListSchema>
