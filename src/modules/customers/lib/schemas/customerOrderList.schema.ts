import { z } from 'zod'

/** Trang bảng đơn ở chi tiết Khách hàng, giữ trên URL; bảng nằm trong cột chính nên mặc định 10 dòng. */
export const customerOrderListSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
})
