import { flushPromises } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'

import { ApiError } from '@shared/api/errors/apiError'
import { tagErrorContext } from '@shared/api/errors/errorPolicy'
import { renderWithPlugins } from '@testing/render'

import ErrorState from './ErrorState.vue'

describe('ErrorState', () => {
  it('calls onRetry when the user clicks Retry', async () => {
    const onRetry = vi.fn()
    const { wrapper } = renderWithPlugins(ErrorState, {
      props: { error: new ApiError(500, 'SERVER_ERROR', 'raw'), onRetry },
    })

    await wrapper.find('[data-action="retry"]').trigger('click')
    await flushPromises()

    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it('never shows the raw backend message', () => {
    const { wrapper } = renderWithPlugins(ErrorState, {
      props: { error: new ApiError(500, 'SERVER_ERROR', 'NullPointerException at Foo.java:42') },
    })

    expect(wrapper.text()).not.toContain('NullPointerException')
  })

  it('names the failed operation and leaves the reason to the toast', () => {
    const error = new ApiError(503, 'MAINTENANCE', 'raw')
    tagErrorContext(error, 'errorContext.products.list')
    const { wrapper } = renderWithPlugins(ErrorState, { props: { error } })

    expect(wrapper.text()).toContain('Không tải được danh sách sản phẩm')
    expect(wrapper.text()).not.toContain('Máy chủ gặp lỗi')
    expect(wrapper.text()).toContain('Thử lại')
  })

  it('falls back to a generic title when the error has no operation', () => {
    const { wrapper } = renderWithPlugins(ErrorState, { props: { error: new Error('boom') } })

    expect(wrapper.text()).toContain('Không tải được dữ liệu')
  })
})
