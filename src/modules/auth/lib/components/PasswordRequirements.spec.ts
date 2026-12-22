import { describe, expect, it } from 'vitest'

import { renderWithPlugins } from '@testing/render'

import PasswordRequirements from './PasswordRequirements.vue'

function items(password: string) {
  const { wrapper } = renderWithPlugins(PasswordRequirements, { props: { password } })
  return wrapper.findAll('li').map((li) => ({ text: li.text(), met: li.attributes('data-met') === 'true' }))
}

describe('PasswordRequirements', () => {
  it('lists every BR-AUTH-03 condition as unmet for an empty password', () => {
    const list = items('')

    expect(list).toHaveLength(5)
    expect(list.every((item) => !item.met)).toBe(true)
    expect(list.map((item) => item.text).join(' ')).toContain('Ít nhất 15 ký tự')
  })

  it.each([
    ['ABCDEFGH1234!XY', 'chữ thường'],
    ['abcdefgh1234!xy', 'chữ hoa'],
    ['Abcdefghijkl!xy', 'chữ số'],
    ['Abcdefgh1234xyz', 'ký tự đặc biệt'],
    ['Abcdefgh1234!x', '15 ký tự'],
  ])('marks only the missing condition of %s as unmet', (password, missing) => {
    const unmet = items(password).filter((item) => !item.met)

    expect(unmet).toHaveLength(1)
    expect(unmet[0]?.text).toContain(missing)
  })

  it('marks every condition as met for a strong password and says so to screen readers', () => {
    const list = items('Abcdefgh1234!xy')

    expect(list.every((item) => item.met)).toBe(true)
    expect(list[0]?.text).toContain('Đã đạt')
  })
})
