import { expect, test } from '@playwright/test'

import type { Page } from '@playwright/test'

import { mockApi } from './MockApi.js'

// Auth: mỗi lỗi API hiện đúng một thông báo, ở nơi mutation khai báo (ADR 0006).
// Route đăng ký sau `mockApi` được Playwright tra trước, nên mỗi ca chỉ ghi đè endpoint nó cần.

const STRONG_PASSWORD = 'Abcdefgh1234!xy'
const ADMIN_ME = {
  id: 'e2e-user',
  email: 'e2e@example.com',
  fullName: 'E2E User',
  accountType: 'ADMIN',
  role: 'ADMIN',
  permissions: ['CATALOG_PRODUCT_VIEW'],
}

const apiError = (status: number, code?: string) => ({
  status,
  json: { statusCode: status, ...(code ? { code } : {}), message: 'e2e', requestId: 'e2e' },
})

/** Toast trong vùng thông báo; Nuxt UI còn chép nội dung vào một vùng ẩn cho trình đọc màn hình. */
const toast = (page: Page, text: string) => page.getByRole('region', { name: 'Thông báo (F8)' }).getByText(text)

/** Đếm refresh gửi đi sau khi form đăng nhập được gửi (bỏ qua lần khôi phục phiên lúc tải trang). */
function countRefreshesAfterLogin(page: Page) {
  const counter = { loginSent: false, value: 0 }
  page.on('request', (request) => {
    const path = new URL(request.url()).pathname
    if (path.endsWith('/auth/login')) counter.loginSent = true
    else if (path.endsWith('/auth/refresh') && counter.loginSent) counter.value += 1
  })
  return counter
}

async function submitLogin(page: Page) {
  await page.getByLabel('Email', { exact: true }).fill('e2e@example.com')
  await page.getByLabel('Mật khẩu', { exact: true }).fill('secret')
  await page.getByRole('button', { name: 'Đăng nhập' }).click()
}

test.describe('login', () => {
  test('a wrong password shows one message in the form and no toast', async ({ page }) => {
    await mockApi(page)
    await page.route('**/api/auth/login', (route) => route.fulfill(apiError(401, 'UNAUTHORIZED')))
    await page.goto('/login')

    await submitLogin(page)

    await expect(page.getByText('Email hoặc mật khẩu không đúng')).toHaveCount(1)
    await expect(toast(page, 'Không đăng nhập được')).toHaveCount(0)
    await expect(toast(page, 'Phiên đăng nhập đã hết hạn')).toHaveCount(0)
  })

  for (const status of [401, 403]) {
    test(`GET /me ${status} after a valid login keeps ?redirect= and shows one form message`, async ({ page }) => {
      await mockApi(page)
      await page.route('**/api/auth/login', (route) => route.fulfill({ json: { accessToken: 'e2e-access-token' } }))
      await page.route('**/api/me', (route) => route.fulfill(apiError(status)))
      await page.goto('/login?redirect=/products')
      const refreshes = countRefreshesAfterLogin(page)

      await submitLogin(page)

      await expect(page.getByText('Không thể mở phiên làm việc cho tài khoản này', { exact: false })).toHaveCount(1)
      await expect(page).toHaveURL(/\/login\?redirect=\/products$/)
      await expect(page.getByText('Email hoặc mật khẩu không đúng')).toHaveCount(0)
      await expect(toast(page, 'Phiên đăng nhập đã hết hạn')).toHaveCount(0)
      expect(refreshes.value).toBe(0)
    })
  }

  test('a valid login goes to the page in ?redirect=', async ({ page }) => {
    await mockApi(page)
    await page.route('**/api/auth/login', (route) => route.fulfill({ json: { accessToken: 'e2e-access-token' } }))
    await page.route('**/api/me', (route) => route.fulfill({ json: ADMIN_ME }))
    await page.goto('/login?redirect=/profile')

    await submitLogin(page)

    await expect(page).toHaveURL(/\/profile$/)
    await expect(page.getByRole('heading', { name: 'Hồ sơ của tôi' })).toBeVisible()
  })
})

test.describe('forgot password', () => {
  test('an unknown email still reads as sent, so no email is revealed', async ({ page }) => {
    await mockApi(page)
    await page.route('**/api/auth/forgot-password', (route) => route.fulfill(apiError(404, 'NOT_FOUND')))
    await page.goto('/forgot-password')

    await page.getByLabel('Email', { exact: true }).fill('ghost@example.com')
    await page.getByRole('button', { name: 'Gửi hướng dẫn' }).click()

    await expect(page.getByText('Nếu email tồn tại, chúng tôi đã gửi hướng dẫn')).toBeVisible()
    await expect(toast(page, 'Không gửi được email đặt lại mật khẩu')).toHaveCount(0)
  })

  test('a rate-limited request toasts the reason instead of claiming it was sent', async ({ page }) => {
    await mockApi(page)
    await page.route('**/api/auth/forgot-password', (route) => route.fulfill(apiError(429, 'RATE_LIMITED')))
    await page.goto('/forgot-password')

    await page.getByLabel('Email', { exact: true }).fill('e2e@example.com')
    await page.getByRole('button', { name: 'Gửi hướng dẫn' }).click()

    await expect(toast(page, 'Không gửi được email đặt lại mật khẩu')).toHaveCount(1)
    await expect(toast(page, 'Bạn thao tác quá nhanh')).toHaveCount(1)
    await expect(page.getByText('Nếu email tồn tại, chúng tôi đã gửi hướng dẫn')).toHaveCount(0)
  })
})

test.describe('set password', () => {
  const LINK_INVALID = 'Link không còn hiệu lực'

  test('TC-SETPW-001 a used or expired link shows the invalid-link state with the reset-link button', async ({
    page,
  }) => {
    await mockApi(page)
    await page.route('**/api/auth/set-password', (route) => route.fulfill(apiError(400, 'invalid_link')))
    await page.goto('/set-password?token=used-token')

    await page.getByLabel('Mật khẩu mới', { exact: true }).fill(STRONG_PASSWORD)
    await page.getByLabel('Xác nhận mật khẩu mới', { exact: true }).fill(STRONG_PASSWORD)
    await page.getByRole('button', { name: 'Đặt mật khẩu' }).click()

    const alert = page.getByRole('alert').filter({ hasText: LINK_INVALID })
    await expect(alert).toBeVisible()
    await expect(alert).toContainText('chỉ dành cho Tài khoản đã đặt mật khẩu')
    await expect(alert.getByRole('link', { name: 'Yêu cầu link đặt lại' })).toHaveAttribute('href', '/forgot-password')
    await expect(page.getByRole('button', { name: /Lời mời/ })).toHaveCount(0)
    await expect(toast(page, 'Không đặt được mật khẩu')).toHaveCount(0)
  })

  test('TC-SETPW-002 a link without a token shows the invalid-link state and no form', async ({ page }) => {
    await mockApi(page)
    await page.goto('/set-password')

    await expect(page.getByRole('alert').filter({ hasText: LINK_INVALID })).toBeVisible()
    await expect(page.getByLabel('Mật khẩu mới', { exact: true })).toHaveCount(0)
  })

  test('TC-SETPW-003 setting the password signs in and the header shows the email of an account without a name', async ({
    page,
  }) => {
    await mockApi(page)
    await page.route('**/api/auth/set-password', (route) =>
      route.fulfill({ json: { accessToken: 'e2e-access-token', user: { id: 'e2e-staff' } } }),
    )
    await page.route('**/api/me', (route) =>
      route.fulfill({
        json: {
          id: 'e2e-staff',
          email: 'invited@example.com',
          fullName: null,
          accountType: 'STAFF',
          role: 'STAFF',
          permissions: ['CATALOG_PRODUCT_VIEW'],
        },
      }),
    )
    await page.goto('/set-password?token=invite-token')

    await page.getByLabel('Mật khẩu mới', { exact: true }).fill(STRONG_PASSWORD)
    await page.getByLabel('Xác nhận mật khẩu mới', { exact: true }).fill(STRONG_PASSWORD)
    await page.getByRole('button', { name: 'Đặt mật khẩu' }).click()

    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByRole('button', { name: 'Menu tài khoản' })).toContainText('invited@example.com')
  })

  test('TC-SETPW-004 the token leaves the address bar and the password conditions follow typing', async ({ page }) => {
    await mockApi(page)
    await page.goto('/set-password?token=fresh-token')

    await expect(page.getByRole('heading', { name: 'Đặt mật khẩu' })).toBeVisible()
    await expect(page).toHaveURL(/\/set-password$/)
    const stored = await page.evaluate(() =>
      [localStorage, sessionStorage].flatMap((store) => Object.keys(store).map((key) => store.getItem(key) ?? '')).join('|'),
    )
    expect(stored).not.toContain('fresh-token')
    const requirements = page.getByRole('list', { name: 'Điều kiện mật khẩu' })
    await expect(requirements.getByText('Chưa đạt')).toHaveCount(5)

    await page.getByLabel('Mật khẩu mới', { exact: true }).fill('Abcdefgh1234!x')
    await expect(requirements.getByText('Chưa đạt')).toHaveCount(1)
    await expect(requirements.locator('li', { hasText: 'Chưa đạt' })).toContainText('Ít nhất 15 ký tự')

    await page.getByLabel('Mật khẩu mới', { exact: true }).fill(STRONG_PASSWORD)
    await expect(requirements.getByText('Chưa đạt')).toHaveCount(0)
  })
})

test('a wrong current password shows under that field, not as a toast', async ({ page }) => {
  await mockApi(page, { role: 'ADMIN' })
  await page.route('**/api/me/password', (route) => route.fulfill(apiError(400, 'current_password_incorrect')))
  await page.goto('/profile')

  await page.getByLabel('Mật khẩu hiện tại', { exact: true }).fill('wrong-password')
  await page.getByLabel('Mật khẩu mới', { exact: true }).fill(STRONG_PASSWORD)
  await page.getByLabel('Xác nhận mật khẩu mới', { exact: true }).fill(STRONG_PASSWORD)
  await page.getByRole('button', { name: 'Đổi mật khẩu' }).click()

  await expect(page.getByText('Mật khẩu hiện tại không đúng')).toHaveCount(1)
  await expect(toast(page, 'Không đổi được mật khẩu')).toHaveCount(0)
})

test('an expired session toasts the failed operation and returns to login with ?redirect=', async ({ page }) => {
  await mockApi(page, { role: 'ADMIN' })
  // Phiên mở được lúc tải trang; sau đó Backend từ chối mọi request và refresh (VD đã đăng xuất ở tab khác).
  // Đếm lại mỗi lần tải trang: dev server có thể tải lại trang khi tối ưu dependency lần đầu.
  let refreshes = 0
  page.on('request', (request) => {
    if (request.resourceType() === 'document') refreshes = 0
  })
  await page.route('**/api/auth/refresh', (route) => {
    refreshes += 1
    return refreshes === 1
      ? route.fulfill({ json: { accessToken: 'e2e-access-token' } })
      : route.fulfill(apiError(401, 'UNAUTHORIZED'))
  })
  await page.route('**/api/admin/products**', (route) => route.fulfill(apiError(401, 'UNAUTHORIZED')))
  await page.goto('/products')

  await expect(page).toHaveURL(/\/login\?redirect=\/products$/)
  await expect(toast(page, 'Không tải được danh sách sản phẩm')).toHaveCount(1)
})
