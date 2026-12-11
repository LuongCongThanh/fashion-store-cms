import { describe, expect, it, vi } from 'vitest'

import { ApiError } from '@shared/api/errors/apiError'
import { errorContextOf, errorDisplayOf } from '@shared/api/errors/errorPolicy'

import { createAppQueryClient } from './queryClient'

function setup() {
  const onMutationError = vi.fn()
  const onQueryError = vi.fn()
  const client = createAppQueryClient({ onMutationError, onQueryError, retry: false })
  return { client, onMutationError, onQueryError }
}

const failWith = (status: number) => () => Promise.reject(new ApiError(status, 'X', 'raw'))

describe('createAppQueryClient', () => {
  it('tags a locally handled mutation error with its operation before the screen catches it', async () => {
    const { client, onMutationError } = setup()

    const error = await client
      .getMutationCache()
      .build(client, {
        mutationFn: failWith(500),
        meta: { errorHandling: 'local', errorContext: 'errorContext.vouchers.save' },
      })
      .execute(undefined)
      .catch((e: unknown) => e)

    expect(errorContextOf(error)).toBe('errorContext.vouchers.save')
    expect(onMutationError).not.toHaveBeenCalled()
  })

  it('shows a declared mutation error where it was declared, without a toast', async () => {
    const { client, onMutationError } = setup()

    const error = await client
      .getMutationCache()
      .build(client, {
        mutationFn: failWith(409),
        meta: { errors: { 409: { field: 'code', message: 'colors.codeTaken' } } },
      })
      .execute(undefined)
      .catch((e: unknown) => e)

    expect(onMutationError).not.toHaveBeenCalled()
    expect(errorDisplayOf(error)).toEqual({ kind: 'field', field: 'code', message: 'colors.codeTaken' })
  })

  it('toasts an undeclared mutation error by default', async () => {
    const { client, onMutationError } = setup()

    const error = await client
      .getMutationCache()
      .build(client, { mutationFn: failWith(500), meta: { errors: { 409: { form: 'salePrices.conflict' } } } })
      .execute(undefined)
      .catch((e: unknown) => e)

    expect(onMutationError).toHaveBeenCalledWith(error)
    expect(errorDisplayOf(error)).toEqual({ kind: 'toast' })
  })

  it('hands an expired-session query error, tagged with its operation, to the toast', async () => {
    const { client, onQueryError } = setup()

    await client
      .query({ queryKey: ['products'], queryFn: failWith(401), meta: { errorContext: 'errorContext.products.list' } })
      .catch(() => undefined)

    expect(onQueryError).toHaveBeenCalledTimes(1)
    expect(errorContextOf(onQueryError.mock.calls[0]?.[0])).toBe('errorContext.products.list')
  })

  it('keeps other query errors in place (ErrorState), but still tags them', async () => {
    const { client, onQueryError } = setup()
    let thrown: unknown

    await client
      .query({
        queryKey: ['orders'],
        queryFn: failWith(500),
        meta: { errorContext: 'errorContext.orders.list' },
      })
      .catch((e: unknown) => (thrown = e))

    expect(onQueryError).not.toHaveBeenCalled()
    expect(errorContextOf(thrown)).toBe('errorContext.orders.list')
  })
})
