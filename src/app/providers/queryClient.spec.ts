import { describe, expect, it, vi } from 'vitest'

import { ApiError } from '@shared/api/errors/apiError'
import { errorContextOf, errorDisplayOf } from '@shared/api/errors/errorPolicy'

import { createAppQueryClient } from './queryClient'

function setup() {
  const onError = vi.fn()
  const client = createAppQueryClient({ onError, retry: false })
  return { client, onError }
}

const failWith = (status: number) => () => Promise.reject(new ApiError(status, 'X', 'raw'))

describe('createAppQueryClient', () => {
  it('TC-ERR-001: a mutation cannot opt out of the error policy with errorHandling local', async () => {
    const { client, onError } = setup()

    const error = await client
      .getMutationCache()
      .build(client, {
        mutationFn: failWith(500),
        meta: {
          errorContext: 'errorContext.vouchers.save',
          // @ts-expect-error kiểu `meta` không còn `errorHandling`: mọi lỗi đi qua ErrorPolicy (ADR 0006)
          errorHandling: 'local',
        },
      })
      .execute(undefined)
      .catch((e: unknown) => e)

    expect(onError).toHaveBeenCalledTimes(1)
    expect(onError).toHaveBeenCalledWith(error)
    expect(errorContextOf(error)).toBe('errorContext.vouchers.save')
    expect(errorDisplayOf(error)).toEqual({ kind: 'toast' })
  })

  it('shows a declared mutation error where it was declared, without a toast', async () => {
    const { client, onError } = setup()

    const error = await client
      .getMutationCache()
      .build(client, {
        mutationFn: failWith(409),
        meta: { errors: { 409: { field: 'code', message: 'colors.codeTaken' } } },
      })
      .execute(undefined)
      .catch((e: unknown) => e)

    expect(onError).not.toHaveBeenCalled()
    expect(errorDisplayOf(error)).toEqual({ kind: 'field', field: 'code', message: 'colors.codeTaken' })
  })

  it('toasts an undeclared mutation error by default', async () => {
    const { client, onError } = setup()

    const error = await client
      .getMutationCache()
      .build(client, { mutationFn: failWith(500), meta: { errors: { 409: { form: 'salePrices.conflict' } } } })
      .execute(undefined)
      .catch((e: unknown) => e)

    expect(onError).toHaveBeenCalledWith(error)
    expect(errorDisplayOf(error)).toEqual({ kind: 'toast' })
  })

  it('toasts a mutation error with field details by default', async () => {
    const { client, onError } = setup()
    const failWithFields = () => Promise.reject(new ApiError(422, 'BUSINESS_RULE', 'raw', { name: ['taken'] }))

    const error = await client
      .getMutationCache()
      .build(client, { mutationFn: failWithFields })
      .execute(undefined)
      .catch((e: unknown) => e)

    expect(onError).toHaveBeenCalledWith(error)
  })

  it.each([401, 403, 404, 500])('toasts a query error (%i), tagged with its operation', async (status) => {
    const { client, onError } = setup()

    await client
      .query({
        queryKey: ['products'],
        queryFn: failWith(status),
        meta: { errorContext: 'errorContext.products.list' },
      })
      .catch(() => undefined)

    expect(onError).toHaveBeenCalledTimes(1)
    expect(errorContextOf(onError.mock.calls[0]?.[0])).toBe('errorContext.products.list')
  })
})
