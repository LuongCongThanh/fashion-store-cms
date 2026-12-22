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

async function openTreeForCategoryErrors(
  page: Page,
  statuses: { create?: number; save?: number; remove?: number },
) {
  const categories = [
    { id: 'ao', name: 'Áo', slug: 'ao', parentId: null, sortOrder: 0, isVisible: true, description: null },
    { id: 'linen', name: 'Linen', slug: 'linen', parentId: 'ao', sortOrder: 0, isVisible: true, description: null },
  ]
  const requests = { create: [] as unknown[], save: [] as unknown[], remove: [] as string[] }

  await mockApi(page, {
    role: 'ADMIN',
    handle: (path) => {
      if (path.endsWith('/admin/categories')) {
        return { data: categories, meta: { page: 1, limit: 100, total: categories.length, totalPages: 1 } }
      }
      if (path.endsWith('/admin/categories/ao')) return categories[0]
      return undefined
    },
  })
  await page.route((url) => url.pathname.includes('/admin/categories'), async (route) => {
    const request = route.request()
    const path = new URL(request.url()).pathname
    const method = request.method()
    const respond = (status: number) =>
      route.fulfill({ status, json: { statusCode: status, message: 'Conflict', requestId: 'category-e2e' } })

    if (method === 'POST' && path.endsWith('/admin/categories') && statuses.create) {
      requests.create.push(request.postDataJSON())
      return respond(statuses.create)
    }
    if (method === 'PATCH' && path.endsWith('/admin/categories/ao') && statuses.save) {
      requests.save.push(request.postDataJSON())
      return respond(statuses.save)
    }
    if (method === 'DELETE' && path.endsWith('/admin/categories/ao') && statuses.remove) {
      requests.remove.push(path.split('/').pop() ?? '')
      return respond(statuses.remove)
    }
    return route.fallback()
  })

  await page.goto('/categories')
  await expect(page.getByRole('treeitem')).toHaveCount(2)
  return requests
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

test('TC-CAT-001: duplicate category name appears on the create field', async ({ page }) => {
  const requests = await openTreeForCategoryErrors(page, { create: 409 })
  await page.getByRole('link', { name: 'Thêm danh mục' }).click()

  const editor = page.getByRole('dialog')
  await expect(editor).toBeVisible()
  await editor.getByLabel('Tên').fill('Giày')
  await editor.getByRole('button', { name: 'Lưu', exact: true }).click()

  await expect(editor.getByText('Tên danh mục đã tồn tại', { exact: true })).toBeVisible()
  await expect(editor.getByLabel('Tên')).toHaveAttribute('aria-invalid', 'true')
  expect(requests.create).toHaveLength(1)
  expect(requests.create[0]).toMatchObject({ name: 'Giày' })
})

test('TC-CAT-002: PATCH conflict stays on the default toast and leaves the name field valid', async ({ page }) => {
  const requests = await openTreeForCategoryErrors(page, { save: 409 })
  await page.getByRole('link', { name: 'Chỉnh sửa Áo' }).click()

  const editor = page.getByRole('dialog')
  await expect(editor).toBeVisible()
  await editor.getByLabel('Tên').fill('Áo mới')
  await editor.getByRole('button', { name: 'Lưu', exact: true }).click()

  await expect(page.getByText('Không lưu được danh mục', { exact: true })).toBeVisible()
  await expect(page.getByText('Dữ liệu đã bị thay đổi hoặc bị trùng.', { exact: true })).toBeVisible()
  await expect(editor.getByLabel('Tên')).not.toHaveAttribute('aria-invalid', 'true')
  expect(requests.save).toHaveLength(1)
  expect(requests.save[0]).toMatchObject({ name: 'Áo mới' })
})

test('TC-CAT-003: DELETE conflict announces the blocked state after keyboard confirmation', async ({ page }) => {
  const requests = await openTreeForCategoryErrors(page, { remove: 409 })
  await page.getByRole('link', { name: 'Chỉnh sửa Áo' }).click()

  const editor = page.getByRole('dialog').first()
  await expect(editor).toBeVisible()
  const deleteButton = editor.getByRole('button', { name: 'Xóa', exact: true })
  await deleteButton.focus()
  await page.keyboard.press('Enter')

  const confirmation = page.getByRole('dialog').last()
  await expect(confirmation).toBeVisible()
  await confirmation.getByRole('button', { name: 'Xóa', exact: true }).focus()
  await page.keyboard.press('Enter')

  await expect(page.getByRole('alert').filter({ hasText: 'Không xoá được:' })).toContainText(
    'Không xoá được: danh mục còn danh mục con hoặc Sản phẩm.',
  )
  expect(requests.remove).toEqual(['ao'])
})

test('TC-CAT-004: generic save failure shows one default toast', async ({ page }) => {
  const requests = await openTreeForCategoryErrors(page, { save: 500 })
  await page.getByRole('link', { name: 'Chỉnh sửa Áo' }).click()

  const editor = page.getByRole('dialog')
  await expect(editor).toBeVisible()
  await editor.getByLabel('Tên').fill('Áo mới')
  await editor.getByRole('button', { name: 'Lưu', exact: true }).click()

  const notificationTitle = page.getByText('Không lưu được danh mục', { exact: true })
  await expect(notificationTitle).toHaveCount(1)
  await expect(notificationTitle).toBeVisible()
  const notification = notificationTitle.locator('xpath=ancestor::li[1]')
  await expect(notification).toBeVisible()
  await expect(notification).toContainText('Máy chủ gặp lỗi. Vui lòng thử lại sau.')
  await expect(editor.getByLabel('Tên')).not.toHaveAttribute('aria-invalid', 'true')
  expect(requests.save).toHaveLength(1)
})

test('TC-CAT-005: create form supports keyboard submit and returns focus after Escape', async ({ page }) => {
  await openTreeForCategoryErrors(page, { create: 409 })
  const opener = page.getByRole('link', { name: 'Thêm danh mục' })
  await opener.focus()
  await page.keyboard.press('Enter')

  const editor = page.getByRole('dialog').filter({ has: page.getByLabel('Tên') })
  await expect(editor).toBeVisible()
  const nameInput = editor.getByLabel('Tên')
  await nameInput.focus()
  await expect(nameInput).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(editor.getByLabel('Mô tả')).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await expect(nameInput).toBeFocused()
  await page.keyboard.type('Giày')
  await page.keyboard.press('Enter')
  await expect(editor.getByText('Tên danh mục đã tồn tại', { exact: true })).toBeVisible()

  await page.keyboard.press('Escape')
  const discardDialog = page.getByRole('dialog', { name: 'Bỏ thay đổi chưa lưu?' })
  await expect(discardDialog).toBeVisible()
  await discardDialog.getByRole('button', { name: 'Xác nhận', exact: true }).focus()
  await page.keyboard.press('Enter')
  await expect(editor).toBeHidden()
  await expect(opener).toBeFocused()
})

for (const width of [375, 1280]) {
  test(`the move menu fits the row at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await openTree(page)
    await expect(page.getByRole('button', { name: 'Thao tác · Quần' })).toBeInViewport({ ratio: 1 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  })
}
