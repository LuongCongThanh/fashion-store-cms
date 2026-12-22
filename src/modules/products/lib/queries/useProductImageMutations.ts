import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { toValue } from 'vue'

import type { MaybeRefOrGetter } from 'vue'

import { useProductsApi } from '@modules/products/lib/api/products.api'
import { productKeys } from '@modules/products/lib/queries/productKeys'
import { postToStorage } from '@modules/products/lib/services/storageUpload.service'

import type { PresignImageBody } from '@modules/products/lib/api/products.api'

export interface UploadImageInput {
  file: File
  colorId: string
  isPrimary: boolean
  signal: AbortSignal
  onProgress: (percent: number) => void
}

/**
 * Upload hai bước (API không nhận byte ảnh): xin chữ ký → gửi form POST
 * thẳng lên kho ảnh (`fields` + `file`) → gắn `storageKey` vào Sản phẩm theo
 * màu. API kiểm lại file thật (định dạng, ≤ 5 MB) ở bước gắn.
 */
export function useUploadProductImageMutation(id: MaybeRefOrGetter<string>) {
  const api = useProductsApi()
  const client = useQueryClient()
  return useMutation(() => ({
    mutationKey: productKeys.uploadImage(toValue(id)),
    // Mọi lỗi upload hiện ở ô upload của màu đó, không toast (ADR 0006).
    meta: {
      errorContext: 'errorContext.products.uploadImage',
      errors: {
        aborted: { state: 'cancelled' },
        422: { state: 'rejected' },
        network: { state: 'failed' },
        default: { state: 'failed' },
      },
    },
    mutationFn: async ({ file, colorId, isPrimary, signal, onProgress }: UploadImageInput) => {
      const productId = toValue(id)
      // ImageUploader chỉ nhận JPEG/PNG/WebP; API vẫn từ chối loại khác bằng 400.
      const contentType = file.type as PresignImageBody['contentType']
      const signed = await api.presignImage(productId, { contentType, size: file.size }, signal)
      await postToStorage(signed, file, signal, onProgress)
      return api.createImage(productId, { colorId, storageKey: signed.storageKey, isPrimary }, signal)
    },
    onSuccess: () => client.invalidateQueries({ queryKey: productKeys.detail(toValue(id)) }),
  }))
}

export function useUpdateProductImageMutation(id: MaybeRefOrGetter<string>) {
  const api = useProductsApi()
  const client = useQueryClient()
  return useMutation({
    meta: { errorContext: 'errorContext.products.setPrimaryImage' },
    mutationFn: (imageId: string) => api.updateImage(toValue(id), imageId, { isPrimary: true }),
    onSuccess: () => client.invalidateQueries({ queryKey: productKeys.detail(toValue(id)) }),
  })
}

export function useRemoveProductImageMutation(id: MaybeRefOrGetter<string>) {
  const api = useProductsApi()
  const client = useQueryClient()
  return useMutation({
    meta: { errorContext: 'errorContext.products.removeImage' },
    mutationFn: (imageId: string) => api.removeImage(toValue(id), imageId),
    onSuccess: () => client.invalidateQueries({ queryKey: productKeys.detail(toValue(id)) }),
  })
}
