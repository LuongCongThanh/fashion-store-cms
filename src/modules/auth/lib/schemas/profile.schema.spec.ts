import { describe, expect, it } from 'vitest'

import { changePasswordSchema, profileSchema } from './profile.schema'

const t = (key: string) => key
const STRONG = 'Abcdefgh1234!xy'

function errors(input: Record<string, string>) {
  const result = changePasswordSchema(t).safeParse(input)
  return result.success ? [] : result.error.issues.map((issue) => [issue.path.join('.'), issue.message])
}

describe('profileSchema', () => {
  it('requires a non-blank full name', () => {
    expect(profileSchema(t).safeParse({ fullName: '  ' }).success).toBe(false)
    expect(profileSchema(t).safeParse({ fullName: 'Lan' }).success).toBe(true)
  })
})

describe('changePasswordSchema', () => {
  it('accepts a BR-AUTH-03 password that matches its confirmation', () => {
    expect(errors({ currentPassword: 'old', newPassword: STRONG, confirmPassword: STRONG })).toEqual([])
  })

  it.each([
    ['Abcdefgh1!xy', 'auth.validation.passwordMinLength'],
    ['ABCDEFGH1234!XY', 'auth.validation.passwordLowercase'],
    ['abcdefgh1234!xy', 'auth.validation.passwordUppercase'],
    ['Abcdefghijkl!xy', 'auth.validation.passwordDigit'],
    ['Abcdefgh1234wxy', 'auth.validation.passwordSpecial'],
  ])('rejects %s with %s', (password, message) => {
    expect(errors({ currentPassword: 'old', newPassword: password, confirmPassword: password })).toContainEqual([
      'newPassword',
      message,
    ])
  })

  it('rejects a confirmation that does not match', () => {
    expect(errors({ currentPassword: 'old', newPassword: STRONG, confirmPassword: `${STRONG}x` })).toEqual([
      ['confirmPassword', 'auth.validation.passwordMismatch'],
    ])
  })
})
