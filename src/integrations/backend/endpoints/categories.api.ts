import { createContractClient } from '@integrations/backend/client/contractClient'
import { useHttpClient } from '@integrations/backend/client/httpClient'
import { toCategory } from '@integrations/backend/mappers/category.mapper'

import type { ContractBody, ContractInit } from '@integrations/backend/client/contractClient'
import type { HttpClient } from '@integrations/backend/client/httpClient'

/** Danh mục theo API (type đi theo owner là endpoint, ADR 0003). */
export interface Category {
  id: string
  name: string
  slug: string
  parentId: string | null
  description: string | null
  sortOrder: number
  isVisible: boolean
}

export type CreateCategoryBody = ContractBody<'/admin/categories', 'post'>
export type UpdateCategoryBody = ContractBody<'/admin/categories/{id}', 'patch'>

type Signal = ContractInit<'/admin/categories/{id}', 'get'>['signal']

/** API trả danh sách phẳng có phân trang (tối đa 100/trang); cây dựng ở client nên đọc hết các trang. */
const PAGE_LIMIT = 100

/** Endpoint Danh mục: path, query, body, response theo API Contract qua ContractClient (issue 06). */
export function createCategoriesApi(http: HttpClient) {
  const api = createContractClient(http)
  return {
    listAll: async (signal?: Signal): Promise<Category[]> => {
      const categories: Category[] = []
      for (let page = 1; ; page++) {
        const dto = await api.get('/admin/categories', { signal, query: { page, limit: PAGE_LIMIT } })
        categories.push(...dto.data.map(toCategory))
        if (page >= dto.meta.totalPages) return categories
      }
    },
    detail: async (id: string, signal?: Signal) =>
      toCategory(await api.get('/admin/categories/{id}', { path: { id }, signal })),
    create: (body: CreateCategoryBody) => api.post('/admin/categories', { body }),
    update: (id: string, body: UpdateCategoryBody) => api.patch('/admin/categories/{id}', { path: { id }, body }),
    /** API trả 409 khi Danh mục còn danh mục con hoặc Sản phẩm. */
    remove: (id: string) => api.delete('/admin/categories/{id}', { path: { id } }),
  }
}

/** Endpoint nối với HTTP client của runtime (chỉ endpoint và runtime được dùng `client/httpClient`, issue 03). */
export function useCategoriesApi() {
  return createCategoriesApi(useHttpClient())
}
