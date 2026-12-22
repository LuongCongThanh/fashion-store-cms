import { toProductDetail, toProductImage, toProductListItem } from '@modules/products/lib/api/product.mapper'
import { createContractClient } from '@shared/api/client/contractClient'
import { useHttpClient } from '@shared/api/client/httpClient'

import type { ContractBody, ContractInit } from '@shared/api/client/contractClient'
import type { HttpClient } from '@shared/api/client/httpClient'
import type { components } from '@shared/api/generated/api.generated'
import type { Paginated } from '@shared/types/pagination.types'

type Schemas = components['schemas']

// Model của Sản phẩm theo API (type đi theo owner là endpoint, ADR 0003); `modules/products` dùng lại, không khai báo trùng.
export type ProductStatus = Schemas['ProductStatus']
export type ProductGender = Schemas['Gender']
export type VariantStatus = Schemas['VariantStatus']

/** Một dòng trong danh sách Sản phẩm của back-office. */
export interface ProductListItem {
  id: string
  name: string
  categoryId: string
  status: ProductStatus
  updatedAt: string
}

export interface ProductVariant {
  id: string
  sku: string
  /** VND số nguyên. */
  price: number
  status: VariantStatus
  size: { id: string; code: string; name: string }
  color: { id: string; code: string; name: string; hex: string }
}

/** Ảnh gắn theo màu (BR-CAT-05); `url` null khi API chưa cấu hình kho ảnh. */
export interface ProductImage {
  id: string
  /** `null`: ảnh dùng chung của Sản phẩm, không gắn màu (Contract v0.22.0). */
  colorId: string | null
  url: string | null
  altText: string | null
  isPrimary: boolean
  sortOrder: number
}

export interface ProductDetail {
  id: string
  name: string
  slug: string
  description: string
  categoryId: string
  /** `null` khi Sản phẩm nháp chưa có khối lượng (Contract v0.22.0). */
  weightGrams: number | null
  gender: ProductGender
  status: ProductStatus
  publishedAt: string | null
  variants: ProductVariant[]
  images: ProductImage[]
}

/** Lọc danh sách theo query của `GET /admin/products`; `pageSize` là `limit` của API. */
export interface ProductListQuery {
  page: number
  pageSize: number
  search?: string
  categoryId?: string
  status?: ProductStatus
}

export type CreateProductBody = ContractBody<'/admin/products', 'post'>
export type UpdateProductBody = ContractBody<'/admin/products/{id}', 'patch'>
export type CreateVariantBody = ContractBody<'/admin/products/{id}/variants', 'post'>
export type UpdateVariantBody = ContractBody<'/admin/products/{id}/variants/{variantId}', 'patch'>
export type PresignImageBody = ContractBody<'/admin/products/{id}/images/presign', 'post'>
export type CreateImageBody = ContractBody<'/admin/products/{id}/images', 'post'>
export type UpdateImageBody = ContractBody<'/admin/products/{id}/images/{imageId}', 'patch'>

type Signal = ContractInit<'/admin/products/{id}', 'get'>['signal']

/** Endpoint Sản phẩm, Biến thể và ảnh: path, body, response theo API Contract qua ContractClient (issue 06). */
export function createProductsApi(http: HttpClient) {
  const api = createContractClient(http)
  return {
    list: async (query: ProductListQuery, signal?: Signal): Promise<Paginated<ProductListItem>> => {
      const dto = await api.get('/admin/products', {
        signal,
        query: {
          page: query.page,
          limit: query.pageSize,
          q: query.search || undefined,
          categoryId: query.categoryId,
          status: query.status,
        },
      })
      const { limit, ...meta } = dto.meta
      return { data: dto.data.map(toProductListItem), meta: { ...meta, pageSize: limit } }
    },
    detail: async (id: string, signal?: Signal) =>
      toProductDetail(await api.get('/admin/products/{id}', { path: { id }, signal })),
    create: (body: CreateProductBody) => api.post('/admin/products', { body }),
    update: (id: string, body: UpdateProductBody) => api.patch('/admin/products/{id}', { path: { id }, body }),
    archive: (id: string) => api.post('/admin/products/{id}/archive', { path: { id } }),
    unarchive: (id: string) => api.post('/admin/products/{id}/unarchive', { path: { id } }),
    createVariant: (id: string, body: CreateVariantBody) =>
      api.post('/admin/products/{id}/variants', { path: { id }, body }),
    updateVariant: (id: string, variantId: string, body: UpdateVariantBody) =>
      api.patch('/admin/products/{id}/variants/{variantId}', { path: { id, variantId }, body }),
    archiveVariant: (id: string, variantId: string) =>
      api.post('/admin/products/{id}/variants/{variantId}/archive', { path: { id, variantId } }),
    unarchiveVariant: (id: string, variantId: string) =>
      api.post('/admin/products/{id}/variants/{variantId}/unarchive', { path: { id, variantId } }),
    /** Bước 1 của upload: xin chữ ký để trình duyệt gửi file thẳng lên kho ảnh. */
    presignImage: (id: string, body: PresignImageBody, signal?: Signal) =>
      api.post('/admin/products/{id}/images/presign', { path: { id }, body, signal }),
    /** Bước 3 của upload: gắn `storageKey` đã upload vào Sản phẩm theo màu; API kiểm lại file thật. */
    createImage: async (id: string, body: CreateImageBody, signal?: Signal) =>
      toProductImage(await api.post('/admin/products/{id}/images', { path: { id }, body, signal })),
    updateImage: (id: string, imageId: string, body: UpdateImageBody) =>
      api.patch('/admin/products/{id}/images/{imageId}', { path: { id, imageId }, body }),
    removeImage: (id: string, imageId: string) =>
      api.delete('/admin/products/{id}/images/{imageId}', { path: { id, imageId } }),
  }
}

/** Endpoint nối với HTTP client của runtime (chỉ endpoint và runtime được dùng `client/httpClient`, issue 03). */
export function useProductsApi() {
  return createProductsApi(useHttpClient())
}
