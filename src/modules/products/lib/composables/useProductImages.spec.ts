import { flushPromises } from '@vue/test-utils'
import { CanceledError } from 'axios'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'

import { postToStorage } from '@modules/products/lib/services/storageUpload.service'
import { ApiError } from '@shared/api/errors/apiError'
import { ErrorCode } from '@shared/api/errors/errorCode'
import { renderWithPlugins } from '@testing/render'

import type { ProductDetail, ProductImage } from '@modules/products/lib/api/products.api'

import { useProductImages } from './useProductImages'

vi.mock('@modules/products/lib/services/storageUpload.service', () => ({ postToStorage: vi.fn() }))

const IMAGE = { id: 'img-1' } as ProductImage
const PRODUCT = { id: 'p-1', variants: [], images: [] } as unknown as ProductDetail
const SIGNED = { uploadUrl: 'https://storage.test/upload', fields: {}, storageKey: 'products/p-1/k' }

function png() {
  return new File(['x'], 'a.png', { type: 'image/png' })
}

function renderImages() {
  let images!: ReturnType<typeof useProductImages>
  const Host = defineComponent({
    setup() {
      images = useProductImages('p-1', PRODUCT)
      return () => h('span')
    },
  })
  const result = renderWithPlugins(Host)
  result.http.onPost(/\/admin\/products\/p-1\/images\/presign$/).reply(201, SIGNED)
  return { ...result, images: () => images }
}

/** Upload lên kho ảnh treo tới khi bị huỷ; huỷ thì reject như axios (`CanceledError`). */
function hangUntilAborted() {
  vi.mocked(postToStorage).mockImplementationOnce(
    (_signed, _file, signal) =>
      new Promise((_resolve, reject) => {
        signal.addEventListener('abort', () => {
          reject(new CanceledError())
        })
      }),
  )
}

beforeEach(() => {
  vi.mocked(postToStorage).mockReset()
})

describe('useProductImages', () => {
  it('reports a failed "make primary" once, through the global mutation toast', async () => {
    const { http, notifier, images } = renderImages()
    http.onPatch(/\/admin\/products\/p-1\/images\/img-1$/).reply(500, {})

    images().makePrimary(IMAGE)
    await flushPromises()

    expect(notifier.error).toHaveBeenCalledTimes(1)
  })

  // AC04: lỗi upload khai báo trên mutation thành trạng thái của ô upload, không toast (ADR 0006).
  it('422 on attach shows media.rejected without retry', async () => {
    const { http, notifier, images } = renderImages()
    vi.mocked(postToStorage).mockResolvedValueOnce()
    http.onPost(/\/admin\/products\/p-1\/images$/).reply(422, { statusCode: 422, message: 'Bad image', requestId: 'r' })

    void images().select('c-1', png())
    await flushPromises()

    expect(images().state('c-1')).toMatchObject({
      uploading: false,
      error: 'Ảnh bị từ chối: chỉ nhận JPEG, PNG, WebP tối đa 5 MB',
      canRetry: false,
    })
    expect(notifier.error).not.toHaveBeenCalled()
  })

  it('Storage failure shows media.failed with retry', async () => {
    const { notifier, images } = renderImages()
    vi.mocked(postToStorage).mockRejectedValueOnce(new ApiError(0, ErrorCode.NETWORK_ERROR, 'storage 403'))

    void images().select('c-1', png())
    await flushPromises()

    expect(images().state('c-1')).toMatchObject({ uploading: false, error: 'Không thể tải ảnh lên', canRetry: true })
    expect(notifier.error).not.toHaveBeenCalled()
  })

  it('Cancel shows media.cancelled with retry', async () => {
    const { notifier, images } = renderImages()
    hangUntilAborted()

    void images().select('c-1', png())
    await flushPromises()
    expect(images().state('c-1').uploading).toBe(true)
    images().cancel('c-1')
    await flushPromises()

    expect(images().state('c-1')).toMatchObject({ uploading: false, error: 'Đã hủy tải ảnh', canRetry: true })
    expect(notifier.error).not.toHaveBeenCalled()
  })

  it('A failed color keeps its error while another color uploads', async () => {
    const { images } = renderImages()
    let failA!: (error: unknown) => void
    vi.mocked(postToStorage).mockImplementationOnce(
      () =>
        new Promise((_resolve, reject) => {
          failA = reject
        }),
    )
    hangUntilAborted()

    void images().select('c-a', png())
    await flushPromises()
    void images().select('c-b', png())
    await flushPromises()
    failA(new ApiError(0, ErrorCode.NETWORK_ERROR, 'storage down'))
    await flushPromises()

    expect(images().state('c-a')).toMatchObject({ uploading: false, error: 'Không thể tải ảnh lên', canRetry: true })
    expect(images().state('c-b')).toMatchObject({ uploading: true, error: '' })
  })
})
