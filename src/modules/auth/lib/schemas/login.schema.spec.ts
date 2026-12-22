import { describe, expect, it } from 'vitest'

import { forgotPasswordSchema, loginSchema, setPasswordSchema } from './login.schema'

const t = (key: string) => key

describe('loginSchema', () => {
  it('accepts a valid email and a non-empty password', () => {
    expect(loginSchema(t).safeParse({ email: 'lan@shop.vn', password: 'x' }).success).toBe(true)
  })

  it('reports an invalid email and an empty password', () => {
    const result = loginSchema(t).safeParse({ email: 'nope', password: '' })

    expect(result.error?.issues.map((i) => i.message)).toEqual([
      'auth.validation.emailInvalid',
      'auth.validation.required',
    ])
  })
})

describe('forgotPasswordSchema', () => {
  it('only needs an email', () => {
    expect(forgotPasswordSchema(t).safeParse({ email: 'lan@shop.vn' }).success).toBe(true)
    expect(forgotPasswordSchema(t).safeParse({ email: '' }).success).toBe(false)
  })
})

describe('setPasswordSchema', () => {
  const STRONG = 'Abcdefgh1234!xy'
  const parse = (password: string, confirmPassword = password) =>
    setPasswordSchema(t).safeParse({ token: 't', password, confirmPassword })
  const messages = (password: string) => parse(password).error?.issues.map((i) => i.message) ?? []

  it.each([
    ['14 characters', 'Abcdefgh1234!x', false],
    ['15 characters', 'Abcdefgh1234!xy', true],
    ['16 characters', 'Abcdefgh1234!xyz', true],
  ])('applies the BR-AUTH-03 length boundary at %s', (_label, password, ok) => {
    expect(parse(password).success).toBe(ok)
  })

  it.each([
    ['a lowercase letter', 'ABCDEFGH1234!XY', 'auth.validation.passwordLowercase'],
    ['an uppercase letter', 'abcdefgh1234!xy', 'auth.validation.passwordUppercase'],
    ['a number', 'Abcdefghijkl!xy', 'auth.validation.passwordDigit'],
    ['a special character', 'Abcdefgh1234xyz', 'auth.validation.passwordSpecial'],
  ])('reports a password without %s', (_label, password, message) => {
    expect(messages(password)).toEqual([message])
  })

  it('reports a mismatch on confirmPassword', () => {
    expect(parse(STRONG, `${STRONG}x`).error?.issues).toEqual([
      expect.objectContaining({ path: ['confirmPassword'], message: 'auth.validation.passwordMismatch' }),
    ])
  })
})
