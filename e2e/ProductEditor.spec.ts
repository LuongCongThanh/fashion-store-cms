import { expect, test } from '@playwright/test'

import type { Locator, Page } from '@playwright/test'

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

const sizes = [
  { id: 'size-m', code: 'M', name: 'M', sortOrder: 1, isHidden: false, createdAt: 'x', updatedAt: 'y' },
  { id: 'size-l', code: 'L', name: 'L', sortOrder: 2, isHidden: false, createdAt: 'x', updatedAt: 'y' },
]
const colors = [{ id: 'color-white', code: 'WHT', name: 'White', hex: '#FFFFFF', isHidden: false, createdAt: 'x', updatedAt: 'y' }]
const SALE_PERMISSIONS = ['PRICING_SALE_PRICE_VIEW', 'PRICING_SALE_PRICE_MANAGE']

/**
 * Trang sửa với các lỗi Backend do test chọn (ADR 0006: lỗi khai báo hiện tại chỗ, còn lại một toast).
 * `failures`: "METHOD đuôi-path" → status. `extraPermissions`: thêm vào /me của ADMIN (spec Q7).
 */
async function openEditorWithFailures(page: Page, failures: Record<string, number>, extraPermissions: string[] = [], query = '') {
  await mockApi(page, {
    role: 'ADMIN',
    handle: (path) => {
      if (path.endsWith(`/products/${product.id}`)) return product
      if (path.endsWith('/categories')) return categories
      if (path.endsWith('/admin/sizes')) return sizes
      if (path.endsWith('/admin/colors')) return colors
      if (path.endsWith('/images/presign')) return { uploadUrl: 'http://localhost:3001/e2e-storage', fields: {}, storageKey: 'products/k' }
      return undefined
    },
  })
  if (extraPermissions.length)
    await page.route((url) => url.pathname.startsWith('/api/') && url.pathname.endsWith('/me'), (route) =>
      route.fulfill({
        json: {
          id: 'e2e-user',
          email: 'e2e@example.com',
          fullName: 'E2E User',
          accountType: 'ADMIN',
          role: 'ADMIN',
          permissions: [
            'CATALOG_PRODUCT_VIEW',
            'CATALOG_PRODUCT_MANAGE',
            'CATALOG_CATEGORY_VIEW',
            'CATALOG_PRODUCT_OPTION_VIEW',
            ...extraPermissions,
          ],
        },
      }),
    )
  await page.route('**/e2e-storage', (route) => route.fulfill({ status: 204 }))
  const requests: string[] = []
  await page.route((url) => url.pathname.startsWith('/api/'), async (route) => {
    const request = route.request()
    const key = Object.keys(failures).find((entry) => {
      const [method, suffix = ''] = entry.split(' ')
      return request.method() === method && new URL(request.url()).pathname.endsWith(suffix)
    })
    if (!key) return route.fallback()
    requests.push(key)
    return route.fulfill({
      status: failures[key],
      json: { statusCode: failures[key], message: 'E2E failure', requestId: 'e2e' },
    })
  })
  await page.goto(`${EDIT_PATH}${query}`)
  await expect(page.getByRole('heading', { name: product.name })).toBeVisible()
  return requests
}

test('TC-PEF-005: a failed product save shows one toast and keeps the edits', async ({ page }) => {
  const requests = await openEditorWithFailures(page, { [`PATCH /products/${product.id}`]: 409 })
  const name = page.getByLabel('Tên', { exact: true })
  await name.fill('Áo linen mới')
  await page.getByRole('button', { name: 'Lưu', exact: true }).click()

  const toast = page.getByText('Không lưu được sản phẩm', { exact: true })
  await expect(toast).toHaveCount(1)
  await expect(toast).toBeVisible()
  await expect(name).toHaveValue('Áo linen mới')
  await expect(name).not.toHaveAttribute('aria-invalid', 'true')
  expect(requests).toHaveLength(1)
})

test('TC-PEF-006: duplicate SKU appears on the SKU field', async ({ page }) => {
  const requests = await openEditorWithFailures(page, { 'POST /variants': 409 }, [], '?tab=variants')
  await page.getByRole('combobox', { name: 'Màu' }).click()
  await page.getByRole('option', { name: 'WHT · White' }).click()
  await page.getByRole('combobox', { name: 'Size' }).click()
  await page.getByRole('option', { name: 'L · L' }).click()
  const sku = page.getByLabel('SKU', { exact: true })
  await expect(sku).toHaveValue('AO-LINEN-WHT-L')
  await page.getByLabel('Giá', { exact: true }).fill('300000')
  // Submit bằng bàn phím: Enter trong ô của form thêm Biến thể.
  await sku.press('Enter')

  await expect(page.getByText('SKU đã tồn tại', { exact: true })).toBeVisible()
  await expect(sku).toHaveAttribute('aria-invalid', 'true')
  await expect(page.getByText('Không thêm được biến thể', { exact: true })).toHaveCount(0)
  expect(requests).toEqual(['POST /variants'])
})

test('TC-PEF-007: an overlapping sale price shows the form alert', async ({ page }) => {
  const requests = await openEditorWithFailures(page, { 'POST /sale-prices': 409 }, SALE_PERMISSIONS, '?tab=sale')
  await page.getByLabel('Kết thúc', { exact: true }).first().fill('2030-01-01T10:00')
  await page.getByRole('button', { name: 'Đặt giá khuyến mãi' }).click()

  const alert = page.locator('[data-error="sale-form"]')
  await expect(alert).toBeVisible()
  await expect(alert).toContainText('Trùng thời gian với một Giá khuyến mãi khác của cùng Biến thể.')
  await expect(page.getByText('Không tạo được giá khuyến mãi', { exact: true })).toHaveCount(0)
  expect(requests).toEqual(['POST /sale-prices'])
})

test('TC-PEF-008: a rejected image shows the rejected message without retry', async ({ page }) => {
  const requests = await openEditorWithFailures(page, { [`POST /products/${product.id}/images`]: 422 }, [], '?tab=images')
  await page.locator('input[type="file"]').setInputFiles({ name: 'a.png', mimeType: 'image/png', buffer: Buffer.from('png') })

  const message = page.getByText('Ảnh bị từ chối: chỉ nhận JPEG, PNG, WebP tối đa 5 MB', { exact: true })
  await expect(message).toBeVisible()
  await expect(page.locator('input[type="file"]')).toHaveAttribute('aria-invalid', 'true')
  await expect(page.getByRole('button', { name: 'Thử lại' })).toHaveCount(0)
  await expect(page.getByText('Không tải lên được ảnh', { exact: true })).toHaveCount(0)
  expect(requests).toEqual([`POST /products/${product.id}/images`])
})

/** Tên dài nhất mà form Danh mục (150 ký tự) và form Màu, Size (mã 30, tên 50 ký tự) cho phép. */
const LONG_TEXT = 'Áo blazer linen dáng rộng hai hàng khuy phối ve lụa phiên bản giới hạn mùa hè 2026 '.repeat(2)
const longCategory = { ...category, name: LONG_TEXT.slice(0, 150) }
const longColor = { ...colors[0], code: 'C'.repeat(30), name: LONG_TEXT.slice(0, 50) }
const longSize = { ...sizes[0], code: 'S'.repeat(30), name: LONG_TEXT.slice(0, 50) }

async function openEditorWithLongNames(page: Page, width: number, query = '') {
  await page.setViewportSize({ width, height: 900 })
  await mockApi(page, {
    role: 'ADMIN',
    handle: (path) => {
      if (path.endsWith(`/products/${product.id}`)) return product
      if (path.endsWith('/categories')) return { ...categories, data: [longCategory] }
      if (path.endsWith('/admin/sizes')) return [longSize]
      if (path.endsWith('/admin/colors')) return [longColor]
      return undefined
    },
  })
  await page.goto(`${EDIT_PATH}${query}`)
  await expect(page.getByRole('heading', { name: product.name })).toBeVisible()
}

/** Ô chọn hiện đúng `text` nhưng cắt bằng "…", nằm trọn trong form, và trang không cuộn ngang. */
async function expectTruncatedInsideForm(select: Locator, text: string) {
  await expect(select).toHaveText(text)
  await expect(async () => {
    const layout = await select.evaluate((element) => {
      const form = element.closest('form')
      if (!form) throw new Error('Ô chọn không nằm trong form')
      const label = Array.from(element.querySelectorAll('*')).find((child) => child.textContent === element.textContent)
      let pageOverflow = 0
      for (let el: Element | null = form; el; el = el.parentElement)
        pageOverflow = Math.max(pageOverflow, el.scrollWidth - el.clientWidth)
      return {
        pageOverflow,
        beyondForm: Math.max(0, element.getBoundingClientRect().right - form.getBoundingClientRect().right),
        isCut: !!label && label.scrollWidth > label.clientWidth && getComputedStyle(label).textOverflow === 'ellipsis',
      }
    })
    expect(layout).toEqual({ pageOverflow: 0, beyondForm: 0, isCut: true })
  }).toPass({ timeout: 3000 })
}

for (const width of [375, 768, 1280]) {
  test(`TC-PEF-009: the longest category name is cut inside the product form at ${width}px`, async ({ page }) => {
    await openEditorWithLongNames(page, width)
    await expectTruncatedInsideForm(page.getByRole('combobox', { name: 'Danh mục' }), longCategory.name.trim())
  })
}

for (const width of [375, 640, 768, 1280]) {
  test(`TC-PEF-010: the longest color and size are cut inside the add variant form at ${width}px`, async ({ page }) => {
    await openEditorWithLongNames(page, width, '?tab=variants')
    for (const [name, item] of [['Màu', longColor], ['Size', longSize]] as const) {
      const text = `${item.code} · ${item.name.trim()}`
      const select = page.getByRole('combobox', { name })
      await select.click()
      await page.getByRole('option', { name: text }).click()
      await expectTruncatedInsideForm(select, text)
    }
  })
}
