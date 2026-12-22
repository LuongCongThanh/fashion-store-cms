import { describe, expect, it } from 'vitest'
import { defineComponent, h, ref } from 'vue'

import { ApiError } from '@shared/api/errors/apiError'
import { tagErrorDisplay } from '@shared/api/errors/errorPolicy'
import { renderWithPlugins } from '@testing/render'

import type { ErrorDisplay } from '@shared/api/errors/errorPolicy'

import { apiErrorState, useApiErrors } from './useApiErrors'

function renderErrors() {
  const error = ref<unknown>(null)
  let errors!: ReturnType<typeof useApiErrors>
  const Host = defineComponent({
    setup() {
      errors = useApiErrors({ error })
      return () => h('span')
    },
  })
  renderWithPlugins(Host)
  const fail = (display: ErrorDisplay) => {
    const e = new ApiError(409, 'CONFLICT', 'raw')
    tagErrorDisplay(e, display)
    error.value = e
  }
  return { error, errors: () => errors, fail }
}

describe('useApiErrors', () => {
  it('is empty while the mutation has no error', () => {
    const { errors } = renderErrors()

    expect(errors().fieldErrors.value).toEqual({})
    expect(errors().formError.value).toBeUndefined()
    expect(errors().state.value).toBeUndefined()
  })

  it('translates a declared field error', () => {
    const { errors, fail } = renderErrors()

    fail({ kind: 'field', field: 'email', message: 'auth.validation.emailInvalid' })

    expect(errors().fieldErrors.value).toEqual({ email: 'Email không hợp lệ' })
  })

  it('translates a form message and exposes a declared state', () => {
    const { errors, fail } = renderErrors()

    fail({ kind: 'form', message: 'auth.login.invalidCredentials' })
    expect(errors().formError.value).toBe('Email hoặc mật khẩu không đúng')

    fail({ kind: 'state', state: 'linkRejected' })
    expect(errors().state.value).toBe('linkRejected')
    expect(errors().formError.value).toBeUndefined()
  })

  it('clears when the mutation is sent again (error reset)', () => {
    const { error, errors, fail } = renderErrors()
    fail({ kind: 'form', message: 'auth.login.invalidCredentials' })

    error.value = null

    expect(errors().formError.value).toBeUndefined()
  })

  it('shows nothing for errors the policy toasts', () => {
    const { errors, fail } = renderErrors()

    fail({ kind: 'toast' })

    expect(errors().fieldErrors.value).toEqual({})
    expect(errors().formError.value).toBeUndefined()
  })
})

describe('apiErrorState', () => {
  it('returns the declared state of an error and nothing for other displays', () => {
    const rejected = new ApiError(422, 'UNPROCESSABLE', 'Bad image')
    const toasted = new ApiError(500, 'INTERNAL', 'Boom')
    tagErrorDisplay(rejected, { kind: 'state', state: 'rejected' })
    tagErrorDisplay(toasted, { kind: 'toast' })

    expect(apiErrorState(rejected)).toBe('rejected')
    expect(apiErrorState(toasted)).toBeUndefined()
    expect(apiErrorState(null)).toBeUndefined()
  })
})
