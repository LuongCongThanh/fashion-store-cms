/** Chữ ký upload do Backend cấp (`POST /admin/products/{id}/images/presign`). */
export interface SignedUpload {
  uploadUrl: string
  fields: Record<string, string>
}

/** Kho ảnh trả lỗi (status 0 = không tới được kho ảnh). */
export class StorageUploadError extends Error {
  readonly status: number
  constructor(status: number) {
    super(`Image storage answered HTTP ${status}`)
    this.status = status
  }
}

/**
 * Gửi file thẳng lên kho ảnh (presigned POST, request external, không qua Backend): không gắn token, dùng XHR để có
 * tiến độ; `signal` huỷ upload.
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
      else reject(new StorageUploadError(xhr.status))
    }
    xhr.onerror = () => {
      reject(new StorageUploadError(0))
    }
    signal.addEventListener('abort', () => {
      xhr.abort()
      reject(new DOMException('Upload cancelled', 'AbortError'))
    })
    xhr.send(form)
  })
}
