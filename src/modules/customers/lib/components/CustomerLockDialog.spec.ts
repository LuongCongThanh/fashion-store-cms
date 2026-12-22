import { flushPromises } from '@vue/test-utils'
import { expect, it } from 'vitest'

import { renderWithPlugins } from '@testing/render'

import CustomerLockDialog from './CustomerLockDialog.vue'

async function openDialog() {
  const { wrapper } = renderWithPlugins(CustomerLockDialog, {
    props: { open: true, name: 'Lan', pending: false },
    mount: { attachTo: document.body },
  })
  await flushPromises()
  return wrapper.getComponent(CustomerLockDialog)
}

it('explains the consequences: signed out at once, can still buy as a guest, no email', async () => {
  const dialog = await openDialog()
  expect(dialog.text()).toContain('Khoá tài khoản của Lan?')
  expect(dialog.text()).toContain('đăng xuất ngay')
  expect(dialog.text()).toContain('Khách vãng lai')
  expect(dialog.text()).toContain('không gửi thư')
})

it.each([[''], ['   ']])('does not submit the reason %j and shows that a reason is required', async (reason) => {
  const dialog = await openDialog()
  const field = dialog.get('textarea[name="reason"]')
  await field.setValue(reason)
  await dialog.get('form[data-customer-lock]').trigger('submit')
  await flushPromises()

  expect(dialog.emitted('submit')).toBeUndefined()
  expect(dialog.text()).toContain('Nhập lý do khoá')
  expect(field.attributes('aria-invalid')).toBe('true')
})

it('submits the trimmed reason', async () => {
  const dialog = await openDialog()
  await dialog.get('textarea[name="reason"]').setValue('  Bom hàng  ')
  await dialog.get('form[data-customer-lock]').trigger('submit')

  expect(dialog.emitted('submit')).toEqual([['Bom hàng']])
})

it('labels the reason field and shows the API error under it', async () => {
  const { wrapper } = renderWithPlugins(CustomerLockDialog, {
    props: { open: true, name: 'Lan', pending: false, apiError: 'Lý do không hợp lệ' },
    mount: { attachTo: document.body },
  })
  await flushPromises()
  const dialog = wrapper.getComponent(CustomerLockDialog)
  const field = dialog.get('textarea[name="reason"]')
  const label = dialog.get(`label[for="${field.attributes('id')}"]`)
  expect(label.text()).toContain('Lý do khoá')
  expect(dialog.text()).toContain('Lý do không hợp lệ')
})
