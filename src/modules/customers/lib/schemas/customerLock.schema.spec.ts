import { describe, expect, it } from 'vitest'

import { customerLockSchema } from './customerLock.schema'

const schema = customerLockSchema((key) => key)

describe('customerLockSchema', () => {
  it.each([
    ['', 'customers.reasonRequired'],
    ['   ', 'customers.reasonRequired'],
    ['x'.repeat(501), 'customers.reasonTooLong'],
  ])('rejects the reason %j with %s', (reason, message) => {
    const result = schema.safeParse({ reason })
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.message).toBe(message)
  })

  it.each([['x'], ['x'.repeat(500)]])('accepts a reason of length %#', (reason) => {
    expect(schema.safeParse({ reason }).success).toBe(true)
  })

  it('trims the reason before it is sent', () => {
    expect(schema.parse({ reason: '  Bom hàng  ' })).toEqual({ reason: 'Bom hàng' })
  })
})
