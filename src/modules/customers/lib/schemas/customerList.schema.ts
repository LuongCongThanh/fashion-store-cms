import { z } from 'zod'

import type { CustomerStatus } from '@modules/customers/lib/api/customers.api'

/** Mọi Trạng thái Tài khoản Khách hàng theo Contract, theo thứ tự hiển thị ở bộ lọc. */
export const CUSTOMER_STATUSES = ['PENDING', 'ACTIVE', 'DISABLED'] as const satisfies readonly CustomerStatus[]

/** Giới hạn `q` của `GET /admin/customers` (Contract). */
export const SEARCH_MAX = 100

/**
 * Tham số danh sách trên URL. `search` (email hoặc số điện thoại) gửi đi là `q`; Backend giới hạn 100 ký tự và
 * luôn xếp mới nhất trước, nên không có tham số sắp xếp.
 */

export const customerListSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().max(SEARCH_MAX).default(''),
  status: z.enum(CUSTOMER_STATUSES).optional(),
})
export type CustomerListParams = z.infer<typeof customerListSchema>
