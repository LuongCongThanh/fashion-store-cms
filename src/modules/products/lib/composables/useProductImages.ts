import { useMutationState } from '@tanstack/vue-query'
import { computed, reactive, toValue } from 'vue'

import type { MaybeRefOrGetter } from 'vue'

import { useT } from '@i18n/i18n'
import { productKeys } from '@modules/products/lib/queries/productKeys'
import {
  useRemoveProductImageMutation,
  useUpdateProductImageMutation,
  useUploadProductImageMutation,
} from '@modules/products/lib/queries/useProductImageMutations'
import { useConfirm } from '@shared/components/confirm/useConfirm'
import { apiErrorState } from '@shared/composables/useApiErrors'

import type { MessageKey } from '@i18n/i18n'
import type { ProductDetail, ProductImage } from '@modules/products/lib/api/products.api'
import type { UploadImageInput } from '@modules/products/lib/queries/useProductImageMutations'
import type { ColorGallery } from '@modules/products/lib/types/product.types'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_BYTES = 5 * 1024 * 1024

interface UploadState {
  uploading: boolean
  progress: number
  error: string
  canRetry: boolean
}

/** Phần trạng thái ô upload không đến từ API: tiến độ, lỗi validate phía client, file để thử lại, nút huỷ. */
interface LocalUpload {
  progress: number
  error: string
  file?: File
  controller?: AbortController
}

/** Trạng thái `meta.errors` của mutation upload khai báo (`useProductImageMutations`). */
type UploadFailure = 'cancelled' | 'failed' | 'rejected'

const FAILURE_MESSAGES: Record<UploadFailure, MessageKey> = {
  cancelled: 'media.cancelled',
  failed: 'media.failed',
  rejected: 'media.rejected',
}

/** Ảnh theo màu (BR-CAT-05): mỗi màu đang có Biến thể có một khung upload và bộ ảnh riêng. */
export function useProductImages(id: MaybeRefOrGetter<string>, product: MaybeRefOrGetter<ProductDetail | undefined>) {
  const { t } = useT()
  const confirm = useConfirm()
  const upload = useUploadProductImageMutation(id)
  const setPrimary = useUpdateProductImageMutation(id)
  const remove = useRemoveProductImageMutation(id)
  const uploads = reactive<Record<string, LocalUpload>>({})

  const galleries = computed<ColorGallery[]>(() => {
    const detail = toValue(product)
    if (!detail) return []
    const colors = new Map(detail.variants.map((variant) => [variant.color.id, variant.color]))
    return [...colors.values()]
      .sort((a, b) => a.name.localeCompare(b.name, 'vi'))
      .map((color) => ({
        color,
        images: detail.images
          .filter((image) => image.colorId === color.id)
          .sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary) || a.sortOrder - b.sortOrder),
      }))
  })

  /**
   * Mỗi lần upload là một mutation riêng trong cache: đọc lần gần nhất của từng màu, để upload song song nhiều màu
   * không làm mất lỗi của màu khác (spec Q1). Trạng thái lỗi do policy gắn theo `meta.errors` của mutation.
   */
  const runs = useMutationState(() => ({
    filters: { mutationKey: productKeys.uploadImage(toValue(id)) },
    select: (mutation) => ({
      colorId: (mutation.state.variables as UploadImageInput | undefined)?.colorId,
      status: mutation.state.status,
      error: mutation.state.error,
    }),
  }))
  const latestRun = (colorId: string) => [...runs.value].reverse().find((run) => run.colorId === colorId)

  const local = (colorId: string): LocalUpload => (uploads[colorId] ??= { progress: 0, error: '' })

  function state(colorId: string): UploadState {
    const current = local(colorId)
    const run = latestRun(colorId)
    const failure = run?.status === 'error' ? (apiErrorState(run.error) as UploadFailure | undefined) : undefined
    return {
      uploading: run?.status === 'pending',
      progress: current.progress,
      error: current.error || (failure ? t(FAILURE_MESSAGES[failure]) : ''),
      canRetry: !current.error && !!failure && failure !== 'rejected' && !!current.file,
    }
  }

  function select(colorId: string, file: File) {
    const current = local(colorId)
    if (!ALLOWED_TYPES.includes(file.type)) return Object.assign(current, { error: t('media.invalidType') })
    if (file.size > MAX_BYTES) return Object.assign(current, { error: t('media.tooLarge') })
    const isPrimary = !galleries.value.find((gallery) => gallery.color.id === colorId)?.images.length
    const controller = new AbortController()
    Object.assign(current, { progress: 0, error: '', file, controller })
    upload.mutate({
      file,
      colorId,
      isPrimary,
      signal: controller.signal,
      onProgress: (percent) => (current.progress = percent),
    })
  }

  async function confirmRemove(image: ProductImage) {
    const accepted = await confirm({
      title: t('media.deleteTitle'),
      description: t('products.imageDeleteDescription'),
      confirmLabel: t('common.delete'),
      color: 'error',
    })
    // Mutation global: lỗi đã được MutationCache toast (§O.4), không toast thêm ở đây.
    if (accepted) remove.mutate(image.id)
  }

  return {
    galleries,
    state,
    select,
    cancel: (colorId: string) => local(colorId).controller?.abort(),
    retry: (colorId: string) => {
      const file = local(colorId).file
      if (file) select(colorId, file)
    },
    makePrimary: (image: ProductImage) => {
      setPrimary.mutate(image.id)
    },
    remove: confirmRemove,
    busy: computed(() => setPrimary.isPending.value || remove.isPending.value),
  }
}
