import { expect, test } from '@playwright/test'

import type { Page, Route } from '@playwright/test'

import { mockApi } from './MockApi.js'

const page1 = (total: number, data: unknown[] = []) => ({
  data,
  meta: { page: 1, pageSize: data.length || 1, limit: data.length || 1, total, totalPages: total },
})

/** JSON của các path dashboard đọc. Order, tồn kho, `/dashboard/*` là pending-api (chưa có trong API Contract, gap G1–G3). */
function payload(url: URL): unknown {
  const path = url.pathname
  const status = url.searchParams.get('status')
  if (path.endsWith('/admin/products')) return page1(status === 'DRAFT' ? 4 : 128)
  if (path.endsWith('/inventory')) {
    if (url.searchParams.get('pageSize') === '1') return page1(status === 'out-of-stock' ? 3 : 7)
    const item = (available: number) => ({
      id: `v${available}`,
      sku: `BLZ-LINEN-IVORY-S-${available}`,
      name: `Áo blazer linen — Ivory / S (${available})`,
      current: available,
      reserved: 0,
      available,
      status: available === 0 ? 'out-of-stock' : 'low-stock',
    })
    return status === 'out-of-stock' ? page1(1, [item(0)]) : page1(1, [item(2)])
  }
  if (path.endsWith('/dashboard/revenue')) return { value: 1_284_560_000, delta: 12.4 }
  if (path.endsWith('/dashboard/revenue-chart'))
    return {
      points: [
        { label: 'T2', value: 142_000_000 },
        { label: 'T3', value: 274_000_000 },
        { label: 'T4', value: 151_000_000 },
      ],
    }
  if (path.endsWith('/dashboard/orders')) return { value: 1_842, delta: -3.1 }
  if (path.endsWith('/dashboard/customers')) return { value: 12_905 }
  if (path.endsWith('/orders')) {
    if (status) return page1(status === 'PACKING' ? 41 : 23)
    return page1(1, [
      {
        id: 'o1',
        number: 'ORD-001',
        status: 'PLACED',
        total: 2_490_000,
        customer: { name: 'Nguyễn Thị Minh Khai Phương', email: 'p@shop.vn' },
        items: [],
      },
    ])
  }
  return []
}

/**
 * Widget Order, tồn kho, Customer cần quyền pending mà Backend thật chưa cấp: spec này trả `/me` riêng có
 * thêm các quyền đó (spec Q9), `MockApi.ts` giữ nguyên.
 */
async function openDashboard(page: Page, failing?: string) {
  await mockApi(page, { role: 'ADMIN' })
  await page.route(
    (url) => url.pathname.startsWith('/api/') && !url.pathname.endsWith('/me') && !url.pathname.endsWith('/auth/refresh'),
    (route: Route) => {
      const url = new URL(route.request().url())
      if (failing && url.pathname.endsWith(failing)) {
        return route.fulfill({ status: 500, json: { statusCode: 500, message: 'Internal error', requestId: 'e2e' } })
      }
      return route.fulfill({ json: payload(url) })
    },
  )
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
          permissions: ['CATALOG_PRODUCT_VIEW', 'order:read', 'inventory:read', 'customer:read'],
        },
      }),
  )
  await page.goto('/')
  await expect(page.getByText('Có 78 việc cần xử lý.')).toBeVisible()
}

test('TC-DASH-001 hero spans two columns beside the secondary KPIs at 1280px, one column at 375px', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await openDashboard(page)
  const hero = page.locator('[data-widget="revenue"]')
  const orders = page.locator('[data-widget="orders"]')
  const products = page.locator('[data-widget="products"]')
  await expect(products).toContainText('128')
  const heroBox = await hero.boundingBox()
  const ordersBox = await orders.boundingBox()
  const productsBox = await products.boundingBox()
  expect(heroBox && ordersBox && ordersBox.x > heroBox.x + heroBox.width).toBe(true)
  expect(heroBox && ordersBox && heroBox.width > ordersBox.width * 1.8).toBe(true)
  expect(ordersBox && productsBox && productsBox.y > ordersBox.y && productsBox.x === ordersBox.x).toBe(true)

  await page.setViewportSize({ width: 375, height: 800 })
  const narrowHero = await hero.boundingBox()
  const narrowOrders = await orders.boundingBox()
  expect(narrowHero && narrowOrders && narrowOrders.y > narrowHero.y + narrowHero.height).toBe(true)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test('TC-DASH-002 the pending orders tile opens the order list filtered by that status', async ({ page }) => {
  await openDashboard(page)
  const queue = page.getByRole('region', { name: 'Cần xử lý' })
  await expect(queue.getByRole('link')).toHaveCount(4)
  const tile = queue.getByRole('link', { name: /Đơn chờ xác nhận/ })
  await expect(tile).toContainText('23')
  await tile.click()
  await expect(page).toHaveURL(/\/orders\?status=PLACED$/)
})

test('TC-DASH-003 the revenue chart names its highest day in words and stock 0 shows Out', async ({ page }) => {
  await openDashboard(page)
  const hero = page.locator('[data-widget="revenue"]')
  await expect(hero.locator('figcaption')).toHaveText(/Cao nhất T3: 274\.000\.000\s₫/)
  await expect(hero.getByRole('img').first()).toBeVisible()
  const stock = page.locator('[data-widget="low-stock"] [data-stock]')
  await expect(stock).toHaveText(['Hết', 'Còn 2'])
})

test('TC-DASH-004 one failing widget shows an error with retry while the others stay visible', async ({ page }) => {
  await openDashboard(page, '/dashboard/customers')
  const customers = page.locator('[data-widget="customers"]')
  await expect(customers.getByRole('button', { name: 'Thử lại' })).toBeVisible()
  await expect(page.locator('[data-widget="orders"]')).toContainText('1.842')
  await expect(page.locator('[data-widget="products"]')).toContainText('128')
})

test('TC-DASH-005: reloading the dashboard loads the account once and shows the widgets without an error toast', async ({
  page,
}) => {
  // Đếm lại mỗi lần tải trang: dev server có thể tải lại trang khi tối ưu dependency lần đầu.
  let accountLoads = 0
  page.on('request', (request) => {
    if (request.resourceType() === 'document') accountLoads = 0
    else if (new URL(request.url()).pathname.endsWith('/me')) accountLoads += 1
  })
  await openDashboard(page)
  await page.reload()
  await expect(page.getByText('Có 78 việc cần xử lý.')).toBeVisible()
  await expect(page.locator('[data-widget="products"]')).toContainText('128')
  await expect(page.getByRole('status', { name: 'Đang tải…' })).toHaveCount(0)
  await expect(page.getByRole('region', { name: 'Thông báo (F8)' }).getByRole('listitem')).toHaveCount(0)
  // Guard nạp Tài khoản trước khi trang mount; trang không nạp lại: lần tải sau F5 chỉ một `GET /me`.
  expect(accountLoads).toBe(1)
})
