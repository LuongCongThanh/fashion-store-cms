import { expect, test } from '@playwright/test'

import type { Page, Route } from '@playwright/test'

import { mockApi } from './MockApi.js'

const apiError = (status: number) => ({
  status,
  json: { statusCode: status, message: 'e2e', requestId: 'e2e' },
})

const staffAccount = (status: 'ACTIVE' | 'DISABLED' = 'ACTIVE') => ({
  id: 'u1',
  email: 'lan@shop.vn',
  fullName: 'Lan',
  role: 'STAFF',
  status,
  createdAt: '2026-11-13T00:00:00.000Z',
  updatedAt: '2026-11-13T00:00:00.000Z',
})

const toast = (page: Page) => page.getByRole('region', { name: 'Thông báo (F8)' })

async function mockAccountDetail(page: Page, status: 'ACTIVE' | 'DISABLED' = 'ACTIVE') {
  await mockApi(page, { role: 'ADMIN' })
  await page.route('/api/admin/staff/u1', async (route: Route) => {
    if (route.request().method() === 'GET') return route.fulfill({ json: staffAccount(status) })
    if (route.request().method() === 'PATCH') return route.fulfill(apiError(500))
    return route.fallback()
  })
}

test('TC-ACC-001: duplicate email appears under the email field without a toast', async ({ page }) => {
  await mockApi(page, { role: 'ADMIN' })
  await page.route('/api/admin/staff', async (route: Route) => {
    if (route.request().method() === 'POST') return route.fulfill(apiError(409))
    return route.fallback()
  })
  await page.goto('/internal-accounts/new')

  await page.getByLabel('Email', { exact: true }).fill('lan@shop.vn')
  await page.getByRole('button', { name: 'Lưu', exact: true }).click()

  await expect(page.getByText('Email đã được dùng')).toBeVisible()
  await expect(toast(page).getByText('Không tạo được tài khoản nội bộ')).toHaveCount(0)
})

test('TC-ACC-002: rename failure shows the default operation toast', async ({ page }) => {
  await mockAccountDetail(page)
  await page.goto('/internal-accounts/u1/edit')

  await page.getByLabel('Tên', { exact: true }).fill('Lan mới')
  await page.getByRole('button', { name: 'Lưu', exact: true }).click()

  await expect(toast(page).getByText('Không đổi được tên tài khoản', { exact: true })).toBeVisible()
})

test('TC-ACC-003: status-change failure shows the default operation toast', async ({ page }) => {
  await mockAccountDetail(page, 'DISABLED')
  await page.route('/api/admin/staff/u1/enable', (route) => route.fulfill(apiError(500)))
  await page.goto('/internal-accounts/u1/edit')

  await page.getByRole('button', { name: 'Kích hoạt lại', exact: true }).click()

  await expect(toast(page).getByText('Không đổi được trạng thái tài khoản', { exact: true })).toBeVisible()
})
