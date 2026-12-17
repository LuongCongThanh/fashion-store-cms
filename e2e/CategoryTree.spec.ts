import { expect, test } from '@playwright/test'

import type { Page } from '@playwright/test'

import { mockApi } from './MockApi.js'

/** Cây hai Category gốc; PATCH được lưu như Backend, hoặc trả 500 khi `fail`. */
async function openTree(page: Page, options: { fail?: boolean } = {}) {
  const base = { description: null, parentId: null, isVisible: true }
  const stored = [
    { ...base, id: 'ao', name: 'Áo', slug: 'ao', sortOrder: 0 },
    { ...base, id: 'quan', name: 'Quần', slug: 'quan', sortOrder: 0 },
  ]
  const patches: unknown[] = []
  await mockApi(page, {
    role: 'ADMIN',
    handle: (path) =>
      path.endsWith('/categories')
        ? { data: stored, meta: { page: 1, limit: 100, total: stored.length, totalPages: 1 } }
        : undefined,
  })
  await page.route('/api/**/admin/categories/*', (route) => {
    if (route.request().method() !== 'PATCH') return route.fallback()
    const id = new URL(route.request().url()).pathname.split('/').pop()
    const body = route.request().postDataJSON() as Record<string, unknown>
    patches.push({ id, ...body })
    if (options.fail) return route.fulfill({ status: 500, json: { statusCode: 500, message: 'x', requestId: 'e2e' } })
    Object.assign(stored.find((category) => category.id === id) ?? {}, body)
    return route.fulfill({ json: {} })
  })
  await page.goto('/categories')
  await expect(page.getByRole('treeitem')).toHaveCount(2)
  return { patches }
}

const names = (page: Page) => page.getByRole('treeitem').evaluateAll((rows) => rows.map((r) => r.dataset.category))

/** Tab tới nút menu của Quần rồi chọn "Di chuyển lên" chỉ bằng phím. */
async function moveUpFromKeyboard(page: Page) {
  const menu = page.getByRole('button', { name: 'Thao tác · Quần' })
  await page.getByRole('link', { name: 'Chỉnh sửa Quần' }).focus()
  await page.keyboard.press('Tab')
  await expect(menu).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('menuitem', { name: 'Di chuyển lên' })).toBeFocused()
  await page.keyboard.press('Enter')
  return menu
}

test('TC-TREE-001 moves a category up with the keyboard and keeps focus on it', async ({ page }) => {
  const { patches } = await openTree(page)
  const menu = await moveUpFromKeyboard(page)
  await expect.poll(() => names(page)).toEqual(['quan', 'ao'])
  await expect(menu).toBeFocused()
  await expect(page.getByText('Quần: vị trí 1/2, cấp 1')).toBeAttached()
  expect(patches).toEqual([{ id: 'ao', sortOrder: 1 }])
  await page.reload()
  await expect.poll(() => names(page)).toEqual(['quan', 'ao'])
})

test('TC-TREE-002 restores the order and shows the error when the move fails', async ({ page }) => {
  await openTree(page, { fail: true })
  await moveUpFromKeyboard(page)
  await expect(page.getByText('Không di chuyển được danh mục', { exact: true })).toBeVisible()
  await expect.poll(() => names(page)).toEqual(['ao', 'quan'])
})

for (const width of [375, 1280]) {
  test(`the move menu fits the row at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await openTree(page)
    await expect(page.getByRole('button', { name: 'Thao tác · Quần' })).toBeInViewport({ ratio: 1 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  })
}
