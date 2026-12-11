import { MutationCache, QueryCache, QueryClient } from '@tanstack/vue-query'

import { isRetryable, resolveErrorDisplay, tagErrorContext, tagErrorDisplay } from '@shared/api/errors/errorPolicy'

import type { ErrorRules, ErrorSource } from '@shared/api/errors/errorPolicy'

interface ErrorMeta {
  errorContext?: string
  errors?: ErrorRules
  errorHandling?: 'global' | 'local'
}

/** QueryClient của app — chỉ là adapter của ErrorPolicy (§O.4, ADR 0006), không tự quyết định gì. */
export function createAppQueryClient(opts: {
  onMutationError: (e: unknown) => void
  /** Query lỗi cần toast (Expired session); lỗi query khác hiện tại chỗ. */
  onQueryError: (e: unknown) => void
  /** Test truyền false. */
  retry?: false
}) {
  /**
   * Chạy trước khi view thấy lỗi (hook cache chạy trước khi Vue Query cập nhật `error`): gắn thao tác và cách
   * hiển thị vào object lỗi; chỉ `toast` mới báo notifier, phần còn lại view đọc qua `useApiErrors`.
   */
  function handle(error: unknown, meta: ErrorMeta | undefined, source: ErrorSource, toast: (e: unknown) => void) {
    tagErrorContext(error, meta?.errorContext)
    // Cách cũ: màn hình tự `catch` (Ticket 17 bỏ dần).
    if (meta?.errorHandling === 'local' && !meta.errors) return
    const display = resolveErrorDisplay(error, meta?.errors, source)
    tagErrorDisplay(error, display)
    if (display.kind === 'toast') toast(error)
  }

  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: opts.retry ?? ((count, e) => count < 2 && isRetryable(e)),
        staleTime: 30_000,
      },
    },
    queryCache: new QueryCache({
      onError: (error, query) => {
        handle(error, query.meta, 'query', opts.onQueryError)
      },
    }),
    mutationCache: new MutationCache({
      onError: (error, _vars, _ctx, mutation) => {
        handle(error, mutation.meta, 'mutation', opts.onMutationError)
      },
    }),
  })
}
