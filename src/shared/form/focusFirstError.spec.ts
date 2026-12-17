import { afterEach, describe, expect, it } from 'vitest'

import { focusFirstError } from './focusFirstError'

function renderForm(html: string): HTMLFormElement {
  const form = document.createElement('form')
  form.innerHTML = html
  document.body.append(form)
  return form
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('focusFirstError', () => {
  it('focuses the first field with an error in declared field order, not in errors order', () => {
    const form = renderForm('<input name="name"><textarea name="description"></textarea><input name="sku">')

    const focused = focusFirstError(form, ['name', 'description', 'sku'], { sku: 'Sai', description: 'Thiếu' })

    expect(focused).toBe(true)
    expect(document.activeElement).toBe(form.querySelector('[name="description"]'))
  })

  it('skips fields whose error is empty', () => {
    const form = renderForm('<input name="name"><input name="sku">')

    focusFirstError(form, ['name', 'sku'], { name: '', sku: 'Sai' })

    expect(document.activeElement).toBe(form.querySelector('[name="sku"]'))
  })

  it('focuses the visible control when the name sits on a hidden input', () => {
    const form = renderForm('<input data-field="weight"><input type="hidden" name="weight">')

    focusFirstError(form, ['weight'], { weight: 'Phải lớn hơn 0' })

    expect(document.activeElement).toBe(form.querySelector('[data-field="weight"]'))
  })

  it('does nothing and does not throw when no field matches', () => {
    const form = renderForm('<input name="name">')

    expect(focusFirstError(form, ['name', 'sku'], { sku: 'Sai' })).toBe(false)
    expect(focusFirstError(null, ['name'], { name: 'Sai' })).toBe(false)
    expect(document.activeElement).toBe(document.body)
  })
})
