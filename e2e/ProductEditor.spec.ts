import { expect, test } from '@playwright/test'

import type { Page } from '@playwright/test'

import { mockApi } from './MockApi.js'

/** JSON `GET /admin/products/:id` (dữ liệu trên dây): có Biến thể đang bán nên không hiện alert "cần biến thể". */
const product = {
  id: 'editor-product',
  name: 'Áo linen',
  slug: 'ao-linen',
  description: 'Áo linen mặc hè',
  categoryId: 'linen',
  weightGrams: 200,
  gender: 'UNISEX',
  status: 'DRAFT',
  publishedAt: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  images: [],
  variants: [
    {
      id: 'variant-1',
      productId: 'editor-product',
      sku: 'LINEN-WHT-M',
      price: 250000,
      status: 'ACTIVE',
      size: { id: 'size-m', code: 'M', name: 'M' },
      color: { id: 'color-white', code: 'WHT', name: 'White', hex: '#FFFFFF' },
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
  ],
}
const category = { id: 'linen', name: 'Linen', slug: 'linen', parentId: null, description: null, sortOrder: 0, isVisible: true }
const categories = { data: [category], meta: { page: 1, limit: 100, total: 1, totalPages: 1 } }
const EDIT_PATH = `/products/${product.id}/edit`

async function openEditor(page: Page, query = '') {
  await mockApi(page, {
    role: 'ADMIN',
    handle: (path) =>
      path.endsWith(`/products/${product.id}`) ? product : path.endsWith('/categories') ? categories : undefined,
  })
  await page.goto(`${EDIT_PATH}${query}`)
  await expect(page.getByRole('heading', { name: product.name })).toBeVisible()
}

test('TC-PEF-001: opening the edit route with ?tab=images shows the images panel', async ({ page }) => {
  await openEditor(page, '?tab=images')
  await expect(page.getByRole('tab', { name: 'Ảnh theo màu' })).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByText('Mọi size cùng màu dùng chung bộ ảnh.', { exact: false })).toBeVisible()
  await expect(page.getByLabel('Tên', { exact: true })).toBeHidden()
  // Thanh tab không được hiện thanh cuộn dọc (indicator lấn ra ngoài làm tablist tràn 1px).
  const tablist = page.getByRole('tablist')
  expect(await tablist.evaluate((element) => element.scrollHeight <= element.clientHeight)).toBe(true)
})

test('TC-PEF-002: arrow keys on the tab list change the panel and the URL ?tab= follows', async ({ page }) => {
  await openEditor(page)
  const info = page.getByRole('tab', { name: 'Thông tin chung' })
  await expect(info).toHaveAttribute('aria-selected', 'true')
  await info.focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('tab', { name: 'Biến thể' })).toHaveAttribute('aria-selected', 'true')
  await expect(page).toHaveURL(/[?&]tab=variants/)
  await expect(page.getByRole('columnheader', { name: 'SKU', exact: true })).toBeVisible()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('tab', { name: 'Ảnh theo màu' })).toHaveAttribute('aria-selected', 'true')
  await expect(page).toHaveURL(/[?&]tab=images/)
  // Về tab info thì bỏ `?tab=` khỏi URL.
  await page.keyboard.press('Home')
  await expect(info).toHaveAttribute('aria-selected', 'true')
  await expect(page).not.toHaveURL(/[?&]tab=/)
  await expect(page.getByLabel('Tên', { exact: true })).toBeVisible()
})

test('TC-PEF-003: saving an empty Name shows the validation summary and focuses the Name field', async ({ page }) => {
  await openEditor(page)
  const name = page.getByLabel('Tên', { exact: true })
  await expect(name).toHaveValue(product.name)
  await name.fill('')
  await page.getByRole('button', { name: 'Lưu', exact: true }).click()

  const summary = page.locator('form [role="alert"]')
  await expect(summary).toContainText('Có 1 lỗi cần sửa')
  await expect(name).toBeFocused()
  // Lỗi đọc được qua chính ô Tên (label + aria-describedby của UFormField).
  await expect(name).toHaveAccessibleDescription(/Không được để trống/)

  const item = summary.getByRole('button', { name: /Tên: Không được để trống/ })
  await item.focus()
  await expect(name).not.toBeFocused()
  await page.keyboard.press('Enter')
  await expect(name).toBeFocused()
})

for (const viewport of [
  { width: 375, height: 667 },
  { width: 1280, height: 720 },
]) {
  test(`TC-PEF-004: Save stays in the viewport and reachable with Tab at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await openEditor(page)
    await page.evaluate(() => { window.scrollTo(0, 0); })
    const save = page.getByRole('button', { name: 'Lưu', exact: true })
    await expect(save).toBeInViewport()

    // Tab từ ô Tên (đầu form) tới nút Lưu, không cần cuộn chuột.
    await page.getByLabel('Tên', { exact: true }).focus()
    for (let step = 0; step < 30; step++) {
      if (await save.evaluate((button) => button === document.activeElement)) break
      await page.keyboard.press('Tab')
    }
    await expect(save).toBeFocused()
    await expect(save).toBeInViewport()
  })
}
