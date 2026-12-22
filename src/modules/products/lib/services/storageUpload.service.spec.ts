import { isCancel } from 'axios'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { isApiError } from '@shared/api/errors/apiError'
import { ErrorCode } from '@shared/api/errors/errorCode'

import { postToStorage } from './storageUpload.service'

/** XHR giả: test quyết định kho ảnh trả gì. */
class FakeXhr {
  static last: FakeXhr
  status = 0
  upload = { onprogress: null as ((event: ProgressEvent) => void) | null }
  onload: (() => void) | null = null
  onerror: (() => void) | null = null
  aborted = false
  constructor() {
    FakeXhr.last = this
  }
  open() {}
  send() {}
  abort() {
    this.aborted = true
  }
}

const SIGNED = { uploadUrl: 'https://storage.test/upload', fields: { key: 'k' } }

function upload(signal = new AbortController().signal) {
  vi.stubGlobal('XMLHttpRequest', FakeXhr)
  return postToStorage(SIGNED, new File(['x'], 'a.png', { type: 'image/png' }), signal, () => undefined)
}

afterEach(() => {
  vi.unstubAllGlobals()
})

// AC04: lỗi kho ảnh là ApiError mạng; huỷ là CanceledError để policy tra `aborted`.
describe('postToStorage', () => {
  it('Storage HTTP error rejects ApiError NETWORK_ERROR', async () => {
    const pending = upload()
    FakeXhr.last.status = 403
    FakeXhr.last.onload?.()

    const error: unknown = await pending.catch((e: unknown) => e)
    expect(isApiError(error) && error.status === 0 && error.code === ErrorCode.NETWORK_ERROR).toBe(true)
  })

  it('Network error rejects ApiError NETWORK_ERROR', async () => {
    const pending = upload()
    FakeXhr.last.onerror?.()

    const error: unknown = await pending.catch((e: unknown) => e)
    expect(isApiError(error) && error.code === ErrorCode.NETWORK_ERROR).toBe(true)
  })

  it('Abort rejects CanceledError', async () => {
    const controller = new AbortController()
    const pending = upload(controller.signal)
    controller.abort()

    const error: unknown = await pending.catch((e: unknown) => e)
    expect(isCancel(error)).toBe(true)
    expect(FakeXhr.last.aborted).toBe(true)
  })
})
