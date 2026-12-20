import { expect, test } from '@playwright/test'

import type { Page } from '@playwright/test'

import { mockApi } from './MockApi.js'

const toasts = (page: Page, region: string) => page.getByRole('region', { name: region }).getByRole('listitem')

async function mockDuplicateCode(page: Page, resource: 'colors' | 'sizes') {
  await mockApi(page, { role: 'ADMIN' })
  let submitted: unknown
  await page.route(
    (url) => url.pathname.endsWith(`/admin/${resource}`),
    async (route) => {
      if (route.request().method() !== 'POST') return route.fallback()
      submitted = route.request().postDataJSON()
      return route.fulfill({
        status: 409,
        json: { statusCode: 409, message: 'Conflict', requestId: `e2e-${resource}-409` },
      })
    },
  )
  return () => submitted
}

test('TC-COL-001: duplicate Color code appears on the code field', async ({ page }) => {
  const submitted = await mockDuplicateCode(page, 'colors')
  await page.goto('/colors/new')
  await page.getByRole('combobox', { name: 'Ngôn ngữ' }).click()
  await page.getByRole('option', { name: 'English' }).click()
  await page.getByLabel('Color code').fill('BLK')
  await page.getByLabel('Name', { exact: true }).fill('Black')
  await page.getByRole('button', { name: 'Save', exact: true }).click()

  const code = page.getByLabel('Color code')
  await expect(page.getByText('Color code already exists', { exact: true })).toBeVisible()
  await expect(code).toHaveAccessibleDescription(/Color code already exists/)
  await expect(toasts(page, 'Notifications (F8)')).toHaveCount(0)
  expect(submitted()).toEqual({ code: 'BLK', name: 'Black', hex: '#000000', isHidden: false })
})

test('TC-SIZ-001: duplicate Size code appears on the code field', async ({ page }) => {
  const submitted = await mockDuplicateCode(page, 'sizes')
  await page.goto('/sizes/new')
  await page.getByLabel('Mã size').fill('M')
  await page.getByLabel('Tên', { exact: true }).fill('Medium')
  await page.getByRole('button', { name: 'Lưu', exact: true }).click()

  const code = page.getByLabel('Mã size')
  await expect(page.getByText('Mã size đã tồn tại', { exact: true })).toBeVisible()
  await expect(code).toHaveAccessibleDescription(/Mã size đã tồn tại/)
  await expect(toasts(page, 'Thông báo (F8)')).toHaveCount(0)
  expect(submitted()).toEqual({ code: 'M', name: 'Medium', sortOrder: 0, isHidden: false })
})
