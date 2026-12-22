import { expect, test } from '@playwright/test'

import type { Page } from '@playwright/test'

import { mockApi } from './MockApi.js'

const toasts = (page: Page) => page.getByRole('region', { name: 'Thông báo (F8)' }).getByRole('listitem')

/**
 * Route tạo Voucher cần `PRICING_VOUCHER_MANAGE`, quyền mà `MockApi.ts` chưa cấp cho ADMIN.
 * Spec này trả `/me` riêng có thêm quyền đó (spec Q4); `MockApi.ts` giữ nguyên.
 */
async function mockDuplicateCode(page: Page) {
  await mockApi(page, { role: 'ADMIN' })
  await page.route(
    (url) => url.pathname.startsWith('/api/') && url.pathname.endsWith('/me'),
    (route) =>
      route.fulfill({
        json: {
          id: 'e2e-user',
          email: 'e2e@example.com',
          fullName: 'E2E User',
          accountType: 'ADMIN',
          role: 'ADMIN',
          permissions: ['PRICING_VOUCHER_VIEW', 'PRICING_VOUCHER_MANAGE'],
        },
      }),
  )
  let submitted: unknown
  await page.route(
    (url) => url.pathname.endsWith('/admin/vouchers'),
    async (route) => {
      if (route.request().method() !== 'POST') return route.fallback()
      submitted = route.request().postDataJSON()
      return route.fulfill({
        status: 409,
        json: { statusCode: 409, message: 'Code already exists', requestId: 'e2e-vouchers-409' },
      })
    },
  )
  return () => submitted
}

test('TC-VOU-001: duplicate Voucher code appears on the code field', async ({ page }) => {
  const submitted = await mockDuplicateCode(page)
  await page.goto('/vouchers/new')
  await page.getByLabel('Mã', { exact: true }).fill('sale10')
  await page.getByLabel('Bắt đầu').fill('2026-12-01T00:00')
  await page.getByLabel('Kết thúc').fill('2026-12-31T00:00')
  await page.getByLabel('Kết thúc').press('Enter')

  const code = page.getByLabel('Mã', { exact: true })
  await expect(page.getByText('Mã Voucher đã tồn tại', { exact: true })).toBeVisible()
  await expect(code).toHaveAccessibleDescription(/Mã Voucher đã tồn tại/)
  await expect(toasts(page)).toHaveCount(0)
  expect(submitted()).toMatchObject({ code: 'SALE10', type: 'PERCENT', value: 10 })
})
