import { expect, test } from '@playwright/test'

import type { Page, Route } from '@playwright/test'

import { mockApi } from './MockApi.js'

const apiError = (status: number) => ({
  status,
  json: { statusCode: status, message: 'e2e', requestId: 'e2e' },
})

const staffAccount = (status: 'PENDING' | 'ACTIVE' | 'DISABLED' = 'ACTIVE') => ({
  id: 'u1',
  email: 'lan@shop.vn',
  fullName: 'Lan',
  role: 'STAFF',
  status,
  invitationStatus: status === 'ACTIVE' ? 'ACCEPTED' : 'PENDING',
  invitationExpiresAt: null,
  createdAt: '2026-11-13T00:00:00.000Z',
  updatedAt: '2026-11-13T00:00:00.000Z',
})

const toast = (page: Page) => page.getByRole('region', { name: 'Thông báo (F8)' })

async function mockAccountDetail(page: Page, status: 'PENDING' | 'ACTIVE' | 'DISABLED' = 'ACTIVE') {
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

  await expect(page.getByText('Email đã được sử dụng')).toBeVisible()
  await expect(toast(page).getByText('Không tạo được tài khoản nội bộ')).toHaveCount(0)
})

test('TC-ACC-002: a failed save shows the default operation toast', async ({ page }) => {
  await mockAccountDetail(page)
  await page.goto('/internal-accounts/u1/edit')

  await page.getByLabel('Tên', { exact: true }).fill('Lan mới')
  await page.getByRole('button', { name: 'Lưu', exact: true }).click()

  await expect(toast(page).getByText('Không lưu được thông tin tài khoản', { exact: true })).toBeVisible()
})

test('TC-ACC-003: status-change failure shows the default operation toast', async ({ page }) => {
  await mockAccountDetail(page, 'DISABLED')
  await page.route('/api/admin/staff/u1/enable', (route) => route.fulfill(apiError(500)))
  await page.goto('/internal-accounts/u1/edit')

  await page.getByRole('button', { name: 'Kích hoạt lại', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Kích hoạt lại', exact: true }).click()

  await expect(toast(page).getByText('Không đổi được trạng thái tài khoản', { exact: true })).toBeVisible()
})

test('TC-ACC-004: the list shows the account status and the invitation status', async ({ page }) => {
  const row = (id: string, fullName: string | null, status: string, invitationStatus: string | null) => ({
    ...staffAccount(),
    id,
    email: `${id}@shop.vn`,
    fullName,
    status,
    invitationStatus,
  })
  await mockApi(page, {
    role: 'ADMIN',
    handle: (path) =>
      path.endsWith('/admin/staff')
        ? {
            data: [
              row('moi', null, 'PENDING', 'PENDING'),
              row('lan', 'Lan', 'ACTIVE', 'ACCEPTED'),
              row('tat', 'Tắt', 'DISABLED', 'EXPIRED'),
            ],
            meta: { page: 1, limit: 20, total: 3, totalPages: 1 },
          }
        : undefined,
  })
  await page.goto('/internal-accounts')

  await expect(page.getByRole('columnheader', { name: 'Lời mời' })).toBeVisible()
  await expect(page.getByRole('row', { name: /moi@shop\.vn.*Chờ kích hoạt.*Đang chờ/ })).toBeVisible()
  await expect(page.getByRole('row', { name: /Lan.*Hoạt động.*Đã chấp nhận/ })).toBeVisible()
  await expect(page.getByRole('row', { name: /Tắt.*Vô hiệu hoá.*Hết hạn/ })).toBeVisible()
})

test('TC-ACC-008: a shop manager has no internal accounts link and the route is forbidden', async ({ page }) => {
  await mockApi(page, { role: 'STAFF' })
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Menu tài khoản' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Tài khoản nội bộ' })).toHaveCount(0)

  await page.goto('/internal-accounts')

  await expect(page.getByText('Bạn không có quyền thực hiện thao tác này.')).toBeVisible()
  await expect(page.getByRole('table')).toHaveCount(0)
})

test('TC-ACC-005: a pending account offers to resend its invitation', async ({ page }) => {
  let resent = 0
  await mockAccountDetail(page, 'PENDING')
  await page.route('/api/admin/staff/u1/invitations', (route) => {
    resent += 1
    if (resent === 1) return route.fulfill(apiError(409))
    return route.fulfill({ status: 201, json: staffAccount('PENDING') })
  })
  await page.goto('/internal-accounts/u1/edit')
  const resend = page.getByRole('button', { name: 'Gửi lại Lời mời', exact: true })

  // Nhánh phụ: Backend từ chối (409) -> toast mặc định của thao tác.
  await resend.click()
  await expect(toast(page).getByText('Không gửi lại được Lời mời', { exact: true })).toBeVisible()

  await resend.click()

  await expect(toast(page).getByText('Đã gửi lại Lời mời', { exact: true })).toBeVisible()
  expect(resent).toBe(2)
})

test('TC-ACC-006: a new email is saved only after the confirmation names its consequences', async ({ page }) => {
  const bodies: unknown[] = []
  await mockApi(page, { role: 'ADMIN' })
  await page.route('/api/admin/staff/u1', async (route: Route) => {
    if (route.request().method() === 'GET') return route.fulfill({ json: staffAccount() })
    if (route.request().method() === 'PATCH') {
      bodies.push(route.request().postDataJSON())
      return route.fulfill({ json: { ...staffAccount('PENDING'), email: 'lan.moi@shop.vn' } })
    }
    return route.fallback()
  })
  await page.goto('/internal-accounts/u1/edit')

  await page.getByLabel('Email', { exact: true }).fill('lan.moi@shop.vn')
  await page.getByRole('button', { name: 'Lưu', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('đăng xuất khỏi mọi thiết bị')
  await expect(dialog).toContainText('mật khẩu cũ bị xoá')
  await expect(dialog).toContainText('Lời mời mới được gửi tới email mới')
  expect(bodies).toHaveLength(0)
  await dialog.getByRole('button', { name: 'Đổi email', exact: true }).click()

  await expect(toast(page).getByText('Đã đổi email và gửi Lời mời mới', { exact: true })).toBeVisible()
  expect(bodies).toEqual([{ email: 'lan.moi@shop.vn' }])
})

test('TC-ACC-007: re-enabling an account without a password says the invitation must be resent', async ({ page }) => {
  let status: 'PENDING' | 'DISABLED' = 'DISABLED'
  await mockApi(page, { role: 'ADMIN' })
  await page.route('/api/admin/staff/u1', (route) => route.fulfill({ json: staffAccount(status) }))
  await page.route('/api/admin/staff/u1/enable', (route) => {
    // Backend: chưa có mật khẩu thì bật lại về Chờ kích hoạt và không tự gửi Lời mời.
    status = 'PENDING'
    return route.fulfill({ json: staffAccount(status) })
  })
  await page.goto('/internal-accounts/u1/edit')

  await page.getByRole('button', { name: 'Kích hoạt lại', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Kích hoạt lại', exact: true }).click()

  await expect(toast(page).getByText(/Tài khoản chưa có mật khẩu: gửi lại Lời mời/)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Gửi lại Lời mời', exact: true })).toBeVisible()
})
