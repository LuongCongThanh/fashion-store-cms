import { expect, test } from '@playwright/test'

import type { Page } from '@playwright/test'

import { mockApi } from './MockApi.js'

const toasts = (page: Page, region: string) => page.getByRole('region', { name: region }).getByRole('listitem')

/**
 * Cài đặt cửa hàng là màn hình `pending-api`: route cần `settings:write`, quyền mà Backend thật chưa bao giờ cấp
 * (PendingPermission). Spec này trả `/me` riêng có thêm quyền đó (spec Q4); `MockApi.ts` giữ nguyên.
 */
async function mockFailedSave(page: Page) {
  await mockApi(page, {
    role: 'ADMIN',
    handle: (path) =>
      path.endsWith('/settings/store')
        ? { name: 'Fashion', description: '', contactEmail: 'old@shop.vn', phone: '', address: '' }
        : undefined,
  })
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
          permissions: ['settings:read', 'settings:write'],
        },
      }),
  )
  let submitted: unknown
  await page.route(
    (url) => url.pathname.endsWith('/settings/store'),
    async (route) => {
      if (route.request().method() !== 'PUT') return route.fallback()
      submitted = route.request().postDataJSON()
      return route.fulfill({
        status: 422,
        json: {
          statusCode: 422,
          message: 'Validation failed',
          details: { fields: { contactEmail: ['must be an email'] } },
          requestId: 'e2e-settings-422',
        },
      })
    },
  )
  return () => submitted
}

test('TC-SET-001: a failed Store settings save shows one toast', async ({ page }) => {
  const submitted = await mockFailedSave(page)
  await page.goto('/settings/store')
  await page.getByRole('combobox', { name: 'Ngôn ngữ' }).click()
  await page.getByRole('option', { name: 'English' }).click()
  const email = page.getByLabel('Contact email')
  await email.fill('contact@shop.vn')
  await email.press('Enter')

  await expect(toasts(page, 'Notifications (F8)')).toHaveCount(1)
  await expect(toasts(page, 'Notifications (F8)')).toContainText("Could not save store settings")
  await expect(page.getByText('must be an email')).toHaveCount(0)
  await expect(email).toHaveValue('contact@shop.vn')
  expect(submitted()).toMatchObject({ name: 'Fashion', contactEmail: 'contact@shop.vn' })
})
