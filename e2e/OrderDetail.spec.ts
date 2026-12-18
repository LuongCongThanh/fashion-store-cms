import { expect, test } from '@playwright/test'

import type { Page } from '@playwright/test'

import { mockApi } from './MockApi.js'

/** JSON `GET /orders/o1` (pending-api, chưa có trong API Contract). Nhiều dòng để trang đủ dài kiểm sidebar dính. */
function order(status: string) {
  return {
    id: 'o1',
    number: 'ORD-001',
    status,
    paymentStatus: 'paid',
    subtotal: 3_780_000,
    discount: 0,
    shippingCost: 30_000,
    total: 3_810_000,
    customer: { name: 'Lan', email: 'lan@shop.vn' },
    shipping: { address: 'Hà Nội', carrier: 'GHN', trackingNumber: 'GHN-1' },
    payment: { method: 'VNPay', reference: 'VNP-1' },
    items: Array.from({ length: 30 }, (_, i) => ({
      id: `i${i}`,
      name: `Áo blazer ${i}`,
      sku: `BLZ-LINEN-WHITE-XL-${i}`,
      quantity: 2,
      price: 1_890_000,
    })),
    timeline: [{ id: 't1', label: 'Đặt hàng', createdAt: '2026-11-09T01:42:00.000Z' }],
  }
}

/**
 * Route đơn hàng cần `order:read`, quyền mà Backend thật chưa bao giờ cấp (PendingPermission).
 * Spec này trả `/me` riêng có thêm quyền đó (spec Q6); `MockApi.ts` giữ nguyên.
 */
async function openOrder(page: Page, status: string) {
  await mockApi(page, {
    role: 'ADMIN',
    handle: (path) =>
      path.endsWith('/orders/o1')
        ? order(status)
        : path.endsWith('/orders')
          ? { data: [], meta: { page: 1, limit: 20, total: 0, totalPages: 0 } }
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
          permissions: ['CATALOG_PRODUCT_VIEW', 'CATALOG_CATEGORY_VIEW', 'order:read'],
        },
      }),
  )
  await page.goto('/orders/o1')
  await expect(page.getByRole('heading', { level: 1, name: 'ORD-001' })).toBeVisible()
}

test('TC-ODR-001 back link in the order header goes to the order list', async ({ page }) => {
  await openOrder(page, 'PLACED')
  await page.getByRole('link', { name: 'Quay lại danh sách đơn' }).click()
  await expect(page).toHaveURL(/\/orders$/)
})

test('TC-ODR-002 progress marks the current step, a cancelled order shows an alert instead', async ({ page }) => {
  await openOrder(page, 'PACKING')
  const progress = page.getByRole('list', { name: 'Tiến trình đơn hàng' })
  await expect(progress.locator('[aria-current="step"]')).toHaveText(/Đang đóng gói/)

  await page.unrouteAll({ behavior: 'ignoreErrors' })
  await openOrder(page, 'CANCELLED')
  await expect(page.getByRole('status').filter({ hasText: 'Đơn hàng đã bị huỷ' })).toBeVisible()
  await expect(page.getByRole('list', { name: 'Tiến trình đơn hàng' })).toHaveCount(0)
})

test('TC-ODR-003 sidebar sits right of the main column and stays in view at 1280px, one column at 375px', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await openOrder(page, 'PLACED')
  const aside = page.locator('aside')
  const table = page.locator('table')
  const asideBox = await aside.boundingBox()
  const tableBox = await table.boundingBox()
  expect(asideBox && tableBox && asideBox.x > tableBox.x + tableBox.width).toBe(true)
  await page.getByRole('cell', { name: 'BLZ-LINEN-WHITE-XL-29', exact: true }).scrollIntoViewIfNeeded()
  await expect(page.getByRole('cell', { name: 'Áo blazer 0', exact: true })).not.toBeInViewport()
  await expect(aside).toBeInViewport({ ratio: 1 })

  await page.setViewportSize({ width: 375, height: 800 })
  const narrowAside = await aside.boundingBox()
  const narrowTable = await table.boundingBox()
  expect(narrowAside && narrowTable && narrowAside.y > narrowTable.y).toBe(true)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test('TC-ODR-004 SKU is monospace, name and SKU headers are left, money is right aligned with tabular numbers and quantity stays apart from price with the SKU under the name at 375px', async ({
  page,
}) => {
  await openOrder(page, 'PLACED')
  const firstRow = page.locator('tbody tr').first()
  const headers = page.locator('thead th')
  const sku = firstRow.locator('td').nth(1)
  expect(await sku.evaluate((cell) => getComputedStyle(cell).fontFamily)).toMatch(/mono/i)
  for (const header of [headers.nth(0), headers.nth(1)]) {
    expect(await header.evaluate((node) => getComputedStyle(node).textAlign)).toBe('left')
  }
  for (const cell of [firstRow.locator('td').nth(3), headers.nth(3)]) {
    expect(await cell.evaluate((node) => getComputedStyle(node).textAlign)).toBe('right')
  }
  const total = page.locator('dl dd').last()
  expect(await total.evaluate((node) => getComputedStyle(node).textAlign)).toBe('right')
  expect(await total.evaluate((node) => getComputedStyle(node).fontVariantNumeric)).toContain('tabular-nums')

  await page.setViewportSize({ width: 375, height: 800 })
  /** Khoảng trống giữa chữ số lượng và chữ giá, đo trên hộp chữ thật (không phải hộp ô). */
  const gap = await firstRow.evaluate((row) => {
    const textBox = (cell: Element | undefined) => {
      if (!cell) throw new Error('row has fewer than 4 cells')
      const range = document.createRange()
      range.selectNodeContents(cell)
      return range.getBoundingClientRect()
    }
    const cells = row.querySelectorAll('td')
    return textBox(cells[3]).left - textBox(cells[2]).right
  })
  expect(gap).toBeGreaterThanOrEqual(8)
  const narrowSku = firstRow.locator('td').first().getByText('BLZ-LINEN-WHITE-XL-0', { exact: true })
  await expect(narrowSku).toBeVisible()
  expect(await narrowSku.evaluate((node) => getComputedStyle(node).fontFamily)).toMatch(/mono/i)
})
