import { expect, test } from '@playwright/test'

import { mockApi } from './MockApi.js'

test('TC-CMD-001 opens the command palette from the search button and Ctrl+K', async ({ page }) => {
  await mockApi(page, { role: 'ADMIN' })
  await page.goto('/')

  await page.getByRole('button', { name: 'Tìm kiếm' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()

  await page.keyboard.press('Control+k')
  await expect(page.getByRole('dialog')).toBeVisible()
})

test('TC-CMD-002 shows only permitted route commands', async ({ page }) => {
  await mockApi(page, { role: 'ADMIN' })
  await page.goto('/')
  await page.getByRole('button', { name: 'Tìm kiếm' }).click()

  await expect(page.getByRole('option', { name: 'Sản phẩm' })).toBeVisible()
  await expect(page.getByRole('option', { name: 'Đơn hàng' })).toHaveCount(0)
})

test('TC-CMD-003 uses localized command labels', async ({ page }) => {
  await mockApi(page, { role: 'ADMIN' })
  await page.goto('/')
  await page.getByRole('combobox', { name: 'Ngôn ngữ' }).click()
  await page.getByRole('option', { name: 'English' }).click()
  await page.getByRole('button', { name: 'Search' }).click()

  await expect(page.getByRole('option', { name: 'Products' })).toBeVisible()
  await expect(page.getByRole('dialog').getByRole('textbox', { name: 'Search' })).toBeVisible()
})

test('TC-CMD-004 navigates and closes after command selection', async ({ page }) => {
  await mockApi(page, { role: 'ADMIN' })
  await page.goto('/')
  await page.getByRole('button', { name: 'Tìm kiếm' }).click()
  await page.getByRole('option', { name: 'Sản phẩm' }).click()

  await expect(page).toHaveURL(/\/products$/)
  await expect(page.getByRole('dialog')).toBeHidden()
})
