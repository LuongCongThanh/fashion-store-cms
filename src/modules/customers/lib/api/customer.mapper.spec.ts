import { describe, expect, it } from 'vitest'

import { toCustomerDetail } from './customer.mapper'

const dto = {
  id: 'c1',
  email: 'lan@example.test',
  fullName: null,
  phone: null,
  status: 'ACTIVE' as const,
  createdAt: '2026-12-01T00:00:00.000Z',
  hasPassword: false,
  googleLinked: false,
  lastDisablement: null,
}

describe('toCustomerDetail', () => {
  it.each([
    [true, true, ['password', 'google']],
    [true, false, ['password']],
    [false, true, ['google']],
    [false, false, []],
  ])('hasPassword %s and googleLinked %s give sign-in methods %j', (hasPassword, googleLinked, methods) => {
    expect(toCustomerDetail({ ...dto, hasPassword, googleLinked }).signInMethods).toEqual(methods)
  })

  it('keeps a missing name and phone as null and no disablement as null', () => {
    expect(toCustomerDetail(dto)).toMatchObject({ name: null, phone: null, lastDisablement: null })
  })

  it('keeps the reason, the time and the email of who locked the account', () => {
    const detail = toCustomerDetail({
      ...dto,
      status: 'DISABLED',
      lastDisablement: {
        reason: 'Bom hàng',
        disabledAt: '2026-12-20T03:00:00.000Z',
        disabledBy: { id: 'a1', email: 'admin@example.test' },
      },
    })
    expect(detail.lastDisablement).toEqual({
      reason: 'Bom hàng',
      disabledAt: '2026-12-20T03:00:00.000Z',
      disabledBy: 'admin@example.test',
    })
  })
})
