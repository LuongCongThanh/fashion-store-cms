import { CanceledError } from 'axios'

import { ApiError } from '@shared/api/errors/apiError'
import { ErrorCode } from '@shared/api/errors/errorCode'

/** Chữ ký upload do Backend cấp (`POST /admin/products/{id}/images/presign`). */
export interface SignedUpload {
  uploadUrl: string
  fields: Record<string, string>
}

/**
 * Gửi file thẳng lên kho ảnh (presigned POST, request external, không qua Backend): không gắn token, dùng XHR để có
 * tiến độ; `signal` huỷ upload. Lỗi đi ra cùng kiểu với HttpClient để error policy quyết định (ADR 0006): kho ảnh
 * trả lỗi hoặc không tới được → `ApiError` mạng (status 0); bị huỷ → `CanceledError` như axios.
 */
export function postToStorage(
  signed: SignedUpload,
  file: File,
  signal: AbortSignal,
  onProgress: (percent: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const form = new FormData()
    for (const [key, value] of Object.entries(signed.fields)) form.append(key, value)
    form.append('file', file)
    const xhr = new XMLHttpRequest()
    xhr.open('POST', signed.uploadUrl)
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100))
    }
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve()
      else reject(new ApiError(0, ErrorCode.NETWORK_ERROR, `Image storage answered HTTP ${xhr.status}`))
    }
    xhr.onerror = () => {
      reject(new ApiError(0, ErrorCode.NETWORK_ERROR, 'Image storage unreachable'))
    }
    signal.addEventListener('abort', () => {
      xhr.abort()
      reject(new CanceledError('Upload cancelled'))
    })
    xhr.send(form)
  })
}
