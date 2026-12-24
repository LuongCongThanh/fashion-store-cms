import { expect, test } from '@playwright/test'

import type { Page, Route } from '@playwright/test'

import { mockApi } from './MockApi.js'

// Các test mở cùng một màn; chạy lần lượt trong một worker vì nhiều trang cùng tải khi dev server vừa khởi động thì quá hạn chờ.
test.describe.configure({ mode: 'default' })

const LONG_CATEGORY = 'Trang phục dạ hội và phụ kiện cao cấp dành cho mùa lễ hội cuối năm'
const LONG_NAME = 'Đầm midi lụa xếp ly cổ yếm phối nơ lưng tay bồng dáng dài — phiên bản giới hạn Thu Đông 2026'
const UNBROKEN_NAME = 'DamLuaKhongKhoangTrang'.repeat(6)

/** JSON một dòng `GET /admin/products` (dữ liệu trên dây). */
const productRow = (id: string, name: string, status = 'ACTIVE') => ({
  id,
  name,
  status,
  categoryId: 'evening',
  slug: id,
  description: null,
  weightGrams: 200,
  gender: 'WOMEN',
  garmentType: null,
  fit: null,
  publishedAt: null,
  readyToWear: { enabled: true, inStock: true, minPrice: 1890000, maxPrice: 1890000 },
  bespoke: { enabled: false, priceFrom: null },
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
})
const rows = [
  productRow('w1', LONG_NAME, 'DRAFT'),
  productRow('w2', UNBROKEN_NAME, 'ARCHIVED'),
  ...Array.from({ length: 18 }, (_, i) => productRow(`p${i}`, `Áo linen ${i}`)),
]
const categories = {
  data: [{ id: 'evening', name: LONG_CATEGORY, slug: 'evening', parentId: null, sortOrder: 0, isVisible: true }],
  meta: { page: 1, limit: 100, total: 1, totalPages: 1 },
}

/** Mở danh sách Sản phẩm với dữ liệu dài nhất; trả query của từng lần gọi `GET /admin/products`. */
async function openProducts(page: Page, search = '') {
  const listQueries: URLSearchParams[] = []
  await mockApi(page, {
    role: 'ADMIN',
    handle: (path) => (path.endsWith('/categories') ? categories : undefined),
  })
  await page.route(/\/api\/admin\/products(\?.*)?$/, (route: Route) => {
    listQueries.push(new URL(route.request().url()).searchParams)
    return route.fulfill({ json: { data: rows, meta: { page: 1, limit: 20, total: 60, totalPages: 3 } } })
  })
  await page.goto(`/products${search}`)
  await expect(page.getByRole('link', { name: LONG_NAME })).toBeVisible()
  return listQueries
}

const statusTabs = (page: Page) => page.getByRole('navigation', { name: 'Lọc theo trạng thái' })
const currentTab = (page: Page) => statusTabs(page).locator('[aria-current="page"]')

/** Thân trang (panel) không cuộn ngang: chỉ bảng và thanh lọc được cuộn trong khung của mình. */
async function expectNoPageOverflow(page: Page) {
  const overflow = await page.getByRole('table').evaluate((table) => {
    const wider: string[] = []
    for (let el = table.parentElement?.parentElement; el; el = el.parentElement)
      if (el.scrollWidth > el.clientWidth) wider.push(el.className)
    return wider
  })
  expect(overflow).toEqual([])
}

test('TC-PRL-001: a status tab changes the URL and the product request, by click and by Enter, and Back restores the previous tab', async ({
  page,
}) => {
  const listQueries = await openProducts(page, '?search=lua&page=2')
  await expect(currentTab(page)).toHaveText(['Tất cả'])

  await statusTabs(page).getByRole('link', { name: 'Bản nháp' }).click()
  await expect(page).toHaveURL(/\/products\?search=lua&page=1&status=DRAFT$/)
  await expect(currentTab(page)).toHaveText(['Bản nháp'])
  await expect.poll(() => listQueries.at(-1)?.get('status')).toBe('DRAFT')
  expect(listQueries.at(-1)?.get('page')).toBe('1')

  await page.keyboard.press('Tab')
  await expect(statusTabs(page).getByRole('link', { name: 'Đang bán' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(currentTab(page)).toHaveText(['Đang bán'])
  await expect.poll(() => listQueries.at(-1)?.get('status')).toBe('ACTIVE')

  await page.goBack()
  await expect(page).toHaveURL(/status=DRAFT/)
  await expect(currentTab(page)).toHaveText(['Bản nháp'])
})

const filterBar = (page: Page) => ({
  search: page.getByRole('textbox', { name: 'Tìm kiếm' }),
  category: page.getByRole('combobox', { name: 'Danh mục' }),
  removeSearch: page.getByRole('button', { name: 'Bỏ lọc Tìm kiếm' }),
  removeStatus: page.getByRole('button', { name: 'Bỏ lọc Trạng thái' }),
  removeCategory: page.getByRole('button', { name: 'Bỏ lọc Danh mục' }),
  clearAll: page.getByRole('button', { name: 'Xóa bộ lọc' }),
})

for (const width of [1280, 640]) {
  test(`TC-PRL-002: the filter bar stays on one line without page overflow at ${width}px, and each chip removes its filter`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 })
    await openProducts(page, '?search=lua&status=DRAFT&categoryId=evening')

    const bar = filterBar(page)
    const searchBox = await bar.search.boundingBox()
    for (const control of Object.values(bar)) {
      const box = await control.boundingBox()
      // Cùng một dòng: tâm của control nằm trong chiều cao ô tìm kiếm.
      const middle = (box?.y ?? 0) + (box?.height ?? 0) / 2
      expect(middle).toBeGreaterThan(searchBox?.y ?? Infinity)
      expect(middle).toBeLessThan((searchBox?.y ?? 0) + (searchBox?.height ?? 0))
    }
    await expectNoPageOverflow(page)

    await bar.removeStatus.click()
    await expect(page).toHaveURL(/\/products\?search=lua&categoryId=evening&page=1$/)
    await bar.removeSearch.click()
    await expect(page).toHaveURL(/\/products\?categoryId=evening&page=1$/)
    await bar.removeCategory.click()
    await expect(page).toHaveURL(/\/products\?page=1$/)
    await expect(bar.clearAll).toHaveCount(0)
  })
}

test('TC-PRL-002: the filter controls stack at full width and stay fully visible at 375px, and a chip removes its filter', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await openProducts(page, '?search=lua&status=DRAFT&categoryId=evening')

  const bar = filterBar(page)
  // ratio 1: không phần nào bị viewport hay khung cuộn che.
  for (const control of Object.values(bar)) await expect(control).toBeInViewport({ ratio: 1 })
  const search = await bar.search.boundingBox()
  const category = await bar.category.boundingBox()
  expect(category?.y ?? 0).toBeGreaterThanOrEqual((search?.y ?? Infinity) + (search?.height ?? 0))
  expect(category?.width).toBe(search?.width)
  await expectNoPageOverflow(page)

  await bar.removeStatus.click()
  await expect(page).toHaveURL(/\/products\?search=lua&categoryId=evening&page=1$/)
  await bar.clearAll.click()
  await expect(page).toHaveURL(/\/products$/)
})

for (const width of [1280, 768, 375]) {
  test(`TC-PRL-003: the row menu stays inside the table frame and opens at ${width}px with worst-case data`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 })
    await openProducts(page)

    const frame = await page.getByRole('table').evaluate((table) => {
      const box = table.parentElement?.getBoundingClientRect()
      return { left: box?.left ?? 0, right: box?.right ?? 0 }
    })
    for (const name of [LONG_NAME, UNBROKEN_NAME]) {
      const menu = page.getByRole('button', { name: `Thao tác · ${name}` })
      const box = await menu.boundingBox()
      expect(box?.x ?? 0).toBeGreaterThanOrEqual(frame.left)
      expect((box?.x ?? Infinity) + (box?.width ?? 0)).toBeLessThanOrEqual(frame.right)
    }
    await expectNoPageOverflow(page)

    await page.getByRole('button', { name: `Thao tác · ${UNBROKEN_NAME}` }).click()
    await page.getByRole('menuitem', { name: 'Biến thể' }).click()
    await expect(page).toHaveURL(/\/products\/w2\/edit\?tab=variants$/)
  })
}
