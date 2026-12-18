import { describe, expect, it } from 'vitest'

import { plainSpaces } from '@testing/intl'
import { renderWithPlugins } from '@testing/render'

import StatCard from './StatCard.vue'

it('uses the secondary KPI scale by default and the hero scale when requested', () => {
  const secondary = renderWithPlugins(StatCard, { props: { value: 42, format: 'number' } })
  const hero = renderWithPlugins(StatCard, { props: { value: 42, format: 'number', size: 'hero' } })
  expect(secondary.wrapper.find('[data-value]').classes()).toEqual(
    expect.arrayContaining(['text-2xl', 'font-semibold']),
  )
  expect(hero.wrapper.find('[data-value]').classes()).toEqual(
    expect.arrayContaining(['text-3xl', 'sm:text-4xl', 'font-bold']),
  )
  expect(hero.wrapper.text()).toContain('42')
})

it.each([
  ['money', 1_890_000, '1.890.000 ₫'],
  ['number', 1_284, '1.284'],
] as const)('shows a %s value through the shared formatter', (format, value, shown) => {
  const { wrapper } = renderWithPlugins(StatCard, { props: { value, format } })
  expect(wrapper.text().replace(/\s/g, ' ')).toBe(shown)
})

describe('delta', () => {
  const render = (delta?: number) =>
    renderWithPlugins(StatCard, { props: { value: 1_842, format: 'number', delta } }).wrapper

  it('shows a rise as a success badge with an up arrow and says it in words', () => {
    const badge = render(12.4).find('[data-delta]')
    expect(badge.classes()).toContain('text-success')
    expect(badge.find('[data-arrow]').attributes('data-arrow')).toBe('up')
    expect(plainSpaces(badge.text())).toContain('12,4%')
    expect(badge.find('.sr-only').text()).toBe('Tăng 12,4% so với kỳ trước')
  })

  it('shows a fall as an error badge with a down arrow and the absolute value', () => {
    const badge = render(-3.1).find('[data-delta]')
    expect(badge.classes()).toContain('text-error')
    expect(badge.find('[data-arrow]').attributes('data-arrow')).toBe('down')
    expect(badge.find('.sr-only').text()).toBe('Giảm 3,1% so với kỳ trước')
  })

  it('shows no change as a neutral badge without a status colour', () => {
    const badge = render(0).find('[data-delta]')
    expect(badge.find('[data-arrow]').attributes('data-arrow')).toBe('flat')
    expect(badge.classes().some((name) => /text-(success|error)/.test(name))).toBe(false)
  })

  it('shows no badge when the API sends no delta', () => {
    expect(render().find('[data-delta]').exists()).toBe(false)
  })

  it('never colours the value itself with a status colour', () => {
    const value = render(12.4).find('[data-value]')
    expect(value.classes().some((name) => /text-(success|error|warning)/.test(name))).toBe(false)
  })
})
