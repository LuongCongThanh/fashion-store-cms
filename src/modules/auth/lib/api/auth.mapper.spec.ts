import { describe, expect, it } from 'vitest'

import { toCurrentUser } from '@modules/auth/lib/api/auth.mapper'

describe('toCurrentUser', () => {
  it('maps the GET /me DTO to the FE model, taking permissions from the API', () => {
    const dto = {
      id: 'u1',
      email: 'lan@shop.vn',
      fullName: 'Lan',
      accountType: 'STAFF' as const,
      role: 'STAFF' as const,
      permissions: ['CATALOG_PRODUCT_VIEW' as const],
    }

    expect(toCurrentUser(dto)).toEqual({
      id: 'u1',
      name: 'Lan',
      email: 'lan@shop.vn',
      role: 'STAFF',
      permissions: ['CATALOG_PRODUCT_VIEW'],
    })
  })

  it('keeps a missing name as null and defaults missing permissions to none', () => {
    const dto = { id: 'u2', email: 'new@shop.vn', fullName: null, accountType: 'STAFF' as const }

    expect(toCurrentUser(dto)).toMatchObject({ name: null, permissions: [] })
  })
})
