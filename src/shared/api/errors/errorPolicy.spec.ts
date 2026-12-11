import { CanceledError } from 'axios'
import { describe, expect, it } from 'vitest'

import { ApiError } from './apiError'
import {
  errorContextOf,
  errorDisplayOf,
  isExpiredSession,
  isRetryable,
  isSilent,
  messageKeyOf,
  resolveErrorDisplay,
  tagErrorContext,
  tagErrorDisplay,
} from './errorPolicy'

const err = (status: number, code: string, fields?: Record<string, string[]>) =>
  new ApiError(status, code, 'raw', fields)

describe('ErrorPolicy.isRetryable', () => {
  it.each([
    ['network error', err(0, 'NETWORK_ERROR'), true],
    ['timeout', err(0, 'TIMEOUT'), true],
    ['500', err(500, 'SERVER_ERROR'), true],
    ['503 with BE code', err(503, 'MAINTENANCE'), true],
    ['401', err(401, 'UNAUTHORIZED'), false],
    ['403', err(403, 'FORBIDDEN'), false],
    ['404', err(404, 'NOT_FOUND'), false],
    ['422', err(422, 'BUSINESS_RULE'), false],
    ['aborted request', new CanceledError(), false],
    ['non-API error', new Error('boom'), false],
  ])('%s → %s', (_label, error, expected) => {
    expect(isRetryable(error)).toBe(expected)
  })
})

describe('ErrorPolicy.messageKeyOf', () => {
  const known = new Set(['errors.PRODUCT_SLUG_TAKEN', 'errors.CONFLICT', 'errors.SERVER_ERROR', 'errors.UNKNOWN'])
  const has = (key: string) => known.has(key)

  it('uses the BE code when a translation exists', () => {
    expect(messageKeyOf(err(409, 'PRODUCT_SLUG_TAKEN'), has)).toBe('errors.PRODUCT_SLUG_TAKEN')
  })

  it('falls back to the status code when the BE code has no translation', () => {
    expect(messageKeyOf(err(409, 'SOMETHING_NEW'), has)).toBe('errors.CONFLICT')
    expect(messageKeyOf(err(502, 'GATEWAY'), has)).toBe('errors.SERVER_ERROR')
  })

  it('falls back to UNKNOWN when nothing matches or the error is not an ApiError', () => {
    expect(messageKeyOf(err(418, 'TEAPOT'), has)).toBe('errors.UNKNOWN')
    expect(messageKeyOf(new TypeError('x is undefined'), has)).toBe('errors.UNKNOWN')
  })
})

describe('ErrorPolicy.isSilent', () => {
  it('is silent only for aborted requests', () => {
    expect(isSilent(new CanceledError())).toBe(true)
    expect(isSilent(err(0, 'NETWORK_ERROR'))).toBe(false)
    expect(isSilent(new Error('boom'))).toBe(false)
  })
})

// Mỗi dòng "Mutation …" của bảng §O.4 là một ca: mặc định khi API không khai báo riêng.
describe('ErrorPolicy.resolveErrorDisplay — mutation defaults', () => {
  it.each([
    [
      '400 with fields → fields',
      err(400, 'VALIDATION_FAILED', { name: ['required'] }),
      { kind: 'fields', fields: { name: 'required' } },
    ],
    [
      '422 with fields → fields',
      err(422, 'BUSINESS_RULE', { sku: ['taken', 'x'] }),
      { kind: 'fields', fields: { sku: 'taken' } },
    ],
    ['409 without fields → toast', err(409, 'CONFLICT'), { kind: 'toast' }],
    ['400 with empty fields → toast', err(400, 'VALIDATION_FAILED', {}), { kind: 'toast' }],
    ['401 (expired session) → toast', err(401, 'UNAUTHORIZED'), { kind: 'toast' }],
    ['403 → toast', err(403, 'FORBIDDEN'), { kind: 'toast' }],
    ['500 → toast', err(500, 'SERVER_ERROR'), { kind: 'toast' }],
    ['network → toast', err(0, 'NETWORK_ERROR'), { kind: 'toast' }],
    ['unknown JS error → toast', new Error('boom'), { kind: 'toast' }],
    ['aborted → silent', new CanceledError(), { kind: 'silent' }],
  ] as const)('%s', (_label, error, expected) => {
    expect(resolveErrorDisplay(error, undefined, 'mutation')).toEqual(expected)
  })
})

// Query lỗi hiện tại chỗ (ErrorState); chỉ Expired session thì toast vì trang rời sang /login.
describe('ErrorPolicy.resolveErrorDisplay — query defaults', () => {
  it.each([
    ['401 → toast', err(401, 'UNAUTHORIZED'), { kind: 'toast' }],
    ['403 → inline', err(403, 'FORBIDDEN'), { kind: 'inline' }],
    ['404 → inline', err(404, 'NOT_FOUND'), { kind: 'inline' }],
    ['422 with fields → inline', err(422, 'BUSINESS_RULE', { a: ['b'] }), { kind: 'inline' }],
    ['500 → inline', err(500, 'SERVER_ERROR'), { kind: 'inline' }],
    ['aborted → silent', new CanceledError(), { kind: 'silent' }],
  ] as const)('%s', (_label, error, expected) => {
    expect(resolveErrorDisplay(error, undefined, 'query')).toEqual(expected)
  })
})

// Khai báo riêng (meta.errors, ADR 0006): mã BE → status → aborted/network → default; thắng mặc định.
describe('ErrorPolicy.resolveErrorDisplay — declared rules', () => {
  it('maps a status to a field message', () => {
    const rules = { 409: { field: 'code', message: 'colors.codeTaken' } }
    expect(resolveErrorDisplay(err(409, 'CONFLICT'), rules, 'mutation')).toEqual({
      kind: 'field',
      field: 'code',
      message: 'colors.codeTaken',
    })
  })

  it('prefers the BE code over the status', () => {
    const rules = { current_password_incorrect: { form: 'a.code' }, 400: { form: 'a.status' } }
    expect(resolveErrorDisplay(err(400, 'current_password_incorrect'), rules, 'mutation')).toEqual({
      kind: 'form',
      message: 'a.code',
    })
  })

  it('uses network for errors without a response, then default for the rest', () => {
    const rules = { network: { state: 'retry' }, default: { state: 'failed' } } as const
    expect(resolveErrorDisplay(err(0, 'TIMEOUT'), rules, 'mutation')).toEqual({ kind: 'state', state: 'retry' })
    expect(resolveErrorDisplay(err(500, 'SERVER_ERROR'), rules, 'mutation')).toEqual({ kind: 'state', state: 'failed' })
    expect(resolveErrorDisplay(new Error('boom'), rules, 'mutation')).toEqual({ kind: 'state', state: 'failed' })
  })

  it('maps an aborted request only through the aborted key', () => {
    expect(resolveErrorDisplay(new CanceledError(), { aborted: { state: 'cancelled' } }, 'mutation')).toEqual({
      kind: 'state',
      state: 'cancelled',
    })
    expect(resolveErrorDisplay(new CanceledError(), { default: 'toast' }, 'mutation')).toEqual({ kind: 'silent' })
  })

  it('falls back to the defaults for an error the API did not declare', () => {
    const rules = { 409: { form: 'x.conflict' } }
    expect(resolveErrorDisplay(err(500, 'SERVER_ERROR'), rules, 'mutation')).toEqual({ kind: 'toast' })
  })

  it('can silence or force a toast', () => {
    expect(resolveErrorDisplay(err(500, 'SERVER_ERROR'), { default: 'silent' }, 'mutation')).toEqual({ kind: 'silent' })
    expect(resolveErrorDisplay(err(404, 'NOT_FOUND'), { 404: 'toast' }, 'query')).toEqual({ kind: 'toast' })
  })
})

describe('ErrorPolicy.isExpiredSession', () => {
  it('is true only for a 401 ApiError', () => {
    expect(isExpiredSession(err(401, 'UNAUTHORIZED'))).toBe(true)
    expect(isExpiredSession(err(403, 'FORBIDDEN'))).toBe(false)
    expect(isExpiredSession(new Error('boom'))).toBe(false)
  })
})

describe('ErrorPolicy error display tag', () => {
  it('returns the display tagged on that error object only', () => {
    const a = err(409, 'CONFLICT')
    tagErrorDisplay(a, { kind: 'state', state: 'blocked' })
    expect(errorDisplayOf(a)).toEqual({ kind: 'state', state: 'blocked' })
    expect(errorDisplayOf(err(409, 'CONFLICT'))).toBeUndefined()
    expect(errorDisplayOf(null)).toBeUndefined()
  })
})

describe('ErrorPolicy error context', () => {
  it('returns the operation tagged on that error object only', () => {
    const a = err(500, 'SERVER_ERROR')
    const b = err(500, 'SERVER_ERROR')
    tagErrorContext(a, 'errorContext.products.list')
    expect(errorContextOf(a)).toBe('errorContext.products.list')
    expect(errorContextOf(b)).toBeUndefined()
  })

  it('keeps the first operation when an outer query sees the same error', () => {
    const e = err(401, 'UNAUTHORIZED')
    tagErrorContext(e, 'errorContext.products.count')
    tagErrorContext(e, 'errorContext.dashboard.widget')
    expect(errorContextOf(e)).toBe('errorContext.products.count')
  })

  it('ignores a missing context and non-object errors', () => {
    const e = err(500, 'SERVER_ERROR')
    tagErrorContext(e, undefined)
    tagErrorContext('boom', 'errorContext.products.list')
    expect(errorContextOf(e)).toBeUndefined()
    expect(errorContextOf('boom')).toBeUndefined()
  })
})
