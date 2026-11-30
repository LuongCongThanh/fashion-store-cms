import { flushPromises } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'

import { ApiError } from '@integrations/backend/errors/apiError'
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

  it('shows the translated message chosen by the error policy', () => {
    const { wrapper } = renderWithPlugins(ErrorState, {
      props: { error: new ApiError(503, 'MAINTENANCE', 'raw') },
    })

    expect(wrapper.text()).toContain('Máy chủ gặp lỗi. Vui lòng thử lại sau.')
    expect(wrapper.text()).toContain('Thử lại')
  })
})
