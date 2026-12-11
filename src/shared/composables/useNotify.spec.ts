import { CanceledError } from 'axios'
import { describe, expect, it, vi } from 'vitest'

import { ApiError } from '@shared/api/errors/apiError'
import { tagErrorContext } from '@shared/api/errors/errorPolicy'

import { createNotifier } from './useNotify'

const MESSAGES: Record<string, string> = {
  'errorContext.products.list': 'Không tải được danh sách sản phẩm',
  'errors.SERVER_ERROR': 'Lỗi máy chủ',
  'errors.UNKNOWN': 'Có lỗi xảy ra',
  'common.save': 'Đã lưu sản phẩm',
}

function setup() {
  const toast = { add: vi.fn() }
  const notifier = createNotifier({
    toast,
    t: (key) => MESSAGES[key] ?? key,
    te: (key) => key in MESSAGES,
  })
  return { notifier, toast }
}

describe('createNotifier', () => {
  it('shows an error toast translated by error policy', () => {
    const { notifier, toast } = setup()

    notifier.error(new ApiError(500, 'SOME_BE_CODE', 'stack trace from BE'))

    expect(toast.add).toHaveBeenCalledWith(expect.objectContaining({ color: 'error', title: 'Lỗi máy chủ' }))
  })

  it('titles the toast with the operation tagged on the error and explains the reason below', () => {
    const { notifier, toast } = setup()
    const error = new ApiError(500, 'SERVER_ERROR', 'raw')
    tagErrorContext(error, 'errorContext.products.list')

    notifier.error(error)

    expect(toast.add).toHaveBeenCalledWith({
      color: 'error',
      title: 'Không tải được danh sách sản phẩm',
      description: 'Lỗi máy chủ',
    })
  })

  it('shows one toast per failed request, even when the same error is reported twice', () => {
    const { notifier, toast } = setup()
    const first = new ApiError(500, 'SERVER_ERROR', 'raw')
    const second = new ApiError(500, 'SERVER_ERROR', 'raw')

    notifier.error(first)
    notifier.error(first)
    notifier.error(second)

    expect(toast.add).toHaveBeenCalledTimes(2)
  })

  it('stays silent for aborted requests', () => {
    const { notifier, toast } = setup()

    notifier.error(new CanceledError())

    expect(toast.add).not.toHaveBeenCalled()
  })

  it('shows a translated success toast', () => {
    const { notifier, toast } = setup()

    notifier.success('common.save')

    expect(toast.add).toHaveBeenCalledWith(expect.objectContaining({ color: 'success', title: 'Đã lưu sản phẩm' }))
  })

  it('shows a persistent prompt with a translated action', () => {
    const { notifier, toast } = setup()
    const onClick = vi.fn()

    notifier.prompt('common.save', { label: 'common.save', onClick })

    const shown = toast.add.mock.calls[0]?.[0]
    expect(shown).toMatchObject({ color: 'info', title: 'Đã lưu sản phẩm', duration: 0 })
    shown.actions[0].onClick()
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})
