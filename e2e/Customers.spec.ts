import { expect, test } from '@playwright/test'

import type { Page, Route } from '@playwright/test'

import { mockApi } from './MockApi.js'

const customer = (status: 'PENDING' | 'ACTIVE' | 'DISABLED' = 'ACTIVE', reason: string | null = null) => ({
  id: 'c1',
  email: 'lan@example.test',
  fullName: 'Lan Nguyễn',
  phone: '0901234567',
  status,
  createdAt: '2026-12-01T03:00:00.000Z',
  hasPassword: true,
  googleLinked: false,
  lastDisablement:
    status === 'DISABLED'
      ? { reason, disabledAt: '2026-12-22T03:00:00.000Z', disabledBy: { id: 'a1', email: 'admin@example.test' } }
      : null,
})

async function mockCustomers(page: Page, role: 'ADMIN' | 'STAFF' = 'ADMIN') {
  const listQueries: URLSearchParams[] = []
  await mockApi(page, { role })
  await page.route(/\/api\/admin\/customers(\?.*)?$/, (route: Route) => {
    listQueries.push(new URL(route.request().url()).searchParams)
    return route.fulfill({
      json: { data: [customer()], meta: { page: 1, limit: 20, total: 1, totalPages: 1 } },
    })
  })
  return listQueries
}

test('TC-CUS-001: search and status filter update the URL and the query sent to /admin/customers', async ({ page }) => {
  const listQueries = await mockCustomers(page)
  await page.goto('/customers')

  await expect(page.getByRole('link', { name: 'Lan Nguyễn' })).toBeVisible()
  await page.getByRole('textbox', { name: 'Tìm theo email hoặc số điện thoại' }).fill('0901')

  await expect(page).toHaveURL(/search=0901/)
  await expect.poll(() => listQueries.at(-1)?.get('q')).toBe('0901')
  expect(listQueries.at(-1)?.get('limit')).toBe('20')

  await page.goto('/customers?status=DISABLED')
  await expect.poll(() => listQueries.at(-1)?.get('status')).toBe('DISABLED')
})

test('TC-CUS-002: a shop manager opens a customer from the list and sees the profile and orders', async ({ page }) => {
  await mockCustomers(page, 'STAFF')
  await page.route('/api/admin/customers/c1', (route) => route.fulfill({ json: customer() }))
  await page.route(/\/api\/admin\/orders\?/, (route) =>
    route.fulfill({
      json: {
        data: [
          {
            id: 'o1',
            orderNumber: 'FS2612-7K3QZD',
            placedAt: '2026-12-10T02:00:00.000Z',
            contactName: 'Lan',
            contactPhone: '0901234567',
            total: 1890000,
            status: 'PLACED',
            paymentMethod: 'COD',
          },
        ],
        meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
      },
    }),
  )
  await page.goto('/customers')

  await page.getByRole('link', { name: 'Lan Nguyễn' }).click()

  await expect(page).toHaveURL(/\/customers\/c1$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Lan Nguyễn' })).toBeVisible()
  await expect(page.getByText('lan@example.test')).toBeVisible()
  await expect(page.getByText('Mật khẩu', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Khoá tài khoản' })).toBeVisible()
  await expect(page.getByRole('cell', { name: 'FS2612-7K3QZD' })).toBeVisible()
  await expect(page.getByText('Địa chỉ')).toHaveCount(0)
})

test('TC-CUS-003: locking requires a reason, then the account shows as disabled with that reason', async ({ page }) => {
  await mockCustomers(page)
  let locked = false
  const bodies: unknown[] = []
  await page.route('/api/admin/customers/c1', (route) =>
    route.fulfill({ json: locked ? customer('DISABLED', 'Bom hàng') : customer() }),
  )
  await page.route('/api/admin/customers/c1/disable', (route) => {
    bodies.push(route.request().postDataJSON())
    locked = true
    return route.fulfill({ json: customer('DISABLED', 'Bom hàng') })
  })
  await page.goto('/customers/c1')

  await page.getByRole('button', { name: 'Khoá tài khoản' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByText('Khách vãng lai', { exact: false })).toBeVisible()
  // Focus vào trong hộp thoại khi mở (a11y).
  await expect.poll(() => dialog.evaluate((element) => element.contains(document.activeElement))).toBe(true)
  await dialog.getByRole('button', { name: 'Khoá tài khoản' }).click()
  await expect(dialog.getByText('Nhập lý do khoá')).toBeVisible()
  expect(bodies).toHaveLength(0)

  await dialog.getByLabel('Lý do khoá').fill('Bom hàng')
  await dialog.getByRole('button', { name: 'Khoá tài khoản' }).click()

  await expect(dialog).toHaveCount(0)
  expect(bodies).toEqual([{ reason: 'Bom hàng' }])
  await expect(page.getByText('Vô hiệu hoá')).toBeVisible()
  await expect(page.getByText('Bom hàng')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Mở khoá' })).toBeVisible()
})
