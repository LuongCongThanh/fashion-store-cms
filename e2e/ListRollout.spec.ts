import { expect, test } from '@playwright/test'

import type { Page, Route } from '@playwright/test'

import {
  expectInsideFrame,
  expectNoPageOverflow,
  expectNotCovered,
  expectOneLine,
  expectStacked,
  tableFrame,
} from './ListLayout.js'
import { mockApi } from './MockApi.js'

// Các test mở nhiều trang khi dev server vừa khởi động: chạy lần lượt trong một worker để không quá hạn chờ.
test.describe.configure({ mode: 'default' })

const LONG_NAME = 'Nguyễn Thị Minh Khai Phương Thảo Công Tôn Nữ Hoàng Anh Vũ Trần Đặng Lê Phạm Bùi Đỗ'
const LONG_EMAIL = 'nguyen.thi.minh.khai.phuong.thao.1998.cskh@congtythoitrangvietnam.example.com'
const CREATED_AT = '2026-12-01T03:00:00.000Z'

const statusTabs = (page: Page) => page.getByRole('navigation', { name: 'Lọc theo trạng thái' })
const currentTab = (page: Page) => statusTabs(page).locator('[aria-current="page"]')

/**
 * Mở một list với `rows` cho `GET {api}`; trả query của từng lần gọi list đó.
 * Đơn hàng, Tồn kho và Voucher cần quyền pending mà Backend thật chưa cấp, nên spec này trả `/me` riêng; `MockApi.ts` giữ nguyên.
 */
async function openList(page: Page, options: { url: string; api: string; rows: unknown[] }) {
  const queries: URLSearchParams[] = []
  await mockApi(page, { role: 'ADMIN' })
  await page.route(
    (url) => url.pathname.startsWith('/api/') && url.pathname.endsWith('/me'),
    (route: Route) =>
      route.fulfill({
        json: {
          id: 'e2e-user',
          email: 'e2e@example.com',
          fullName: 'E2E User',
          accountType: 'ADMIN',
          role: 'ADMIN',
          permissions: [
            'order:read',
            'inventory:read',
            'inventory:write',
            'PRICING_VOUCHER_VIEW',
            'PRICING_VOUCHER_MANAGE',
            'ADMINISTRATION_CUSTOMER_ACCOUNT_VIEW',
            'ADMINISTRATION_INTERNAL_ACCOUNT_VIEW',
          ],
        },
      }),
  )
  await page.route(
    (url) => url.pathname.startsWith('/api/') && url.pathname.endsWith(options.api),
    (route: Route) => {
      queries.push(new URL(route.request().url()).searchParams)
      return route.fulfill({
        json: { data: options.rows, meta: { page: 1, limit: 20, pageSize: 20, total: 60, totalPages: 3 } },
      })
    },
  )
  await page.goto(options.url)
  await expect(page.locator('tbody tr')).toHaveCount(options.rows.length)
  return queries
}

const order = (id: string, name: string, status: string) => ({
  id,
  number: `ORD-2026-${id}`,
  status,
  paymentStatus: 'unpaid',
  total: 1_534_530_000,
  customer: { name, email: LONG_EMAIL },
  shipping: { address: '1 Lê Lợi', carrier: 'GHN', trackingNumber: 'GHN1' },
  payment: { method: 'COD', reference: 'COD-1' },
  items: [],
  timeline: [],
  createdAt: CREATED_AT,
})
const openOrders = (page: Page, search = '') =>
  openList(page, {
    url: `/orders${search}`,
    api: '/orders',
    rows: [order('1', LONG_NAME, 'RETURNED_TO_SENDER'), order('2', 'Lan', 'PENDING_PAYMENT')],
  })
const orderBar = (page: Page) => ({
  search: page.getByRole('textbox', { name: 'Tìm kiếm' }),
  payment: page.getByRole('combobox', { name: 'Thanh toán' }),
  more: page.getByRole('button', { name: 'Bộ lọc khác' }),
})
const moreFields = (page: Page) => [
  page.getByLabel('Từ ngày'),
  page.getByLabel('Đến ngày'),
  page.getByRole('textbox', { name: 'Khách hàng' }),
  page.getByRole('spinbutton', { name: 'Tổng tối thiểu' }),
  page.getByRole('spinbutton', { name: 'Tổng tối đa' }),
]

for (const width of [1280, 375]) {
  test(`TC-LST-001: opening the order list on its last status shows that tab inside the frame at ${width}px, and a tab changes the URL and the request`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 })
    const queries = await openOrders(page, '?status=RETURNED_TO_SENDER&page=2')

    await expect(currentTab(page)).toHaveText(['Hoàn hàng'])
    await expectInsideFrame(statusTabs(page), [currentTab(page)])
    await expectNoPageOverflow(page)

    await statusTabs(page).getByRole('link', { name: 'Tất cả' }).click()
    await expect(page).toHaveURL(/\/orders\?page=1$/)
    await expect(currentTab(page)).toHaveText(['Tất cả'])
    await expectInsideFrame(statusTabs(page), [currentTab(page)])
    await expect.poll(() => queries.at(-1)?.has('status')).toBe(false)

    await statusTabs(page).getByRole('link', { name: 'Đang giao', exact: true }).click()
    await expect(page).toHaveURL(/\/orders\?page=1&status=SHIPPING$/)
    await expect.poll(() => queries.at(-1)?.get('status')).toBe('SHIPPING')
  })
}

for (const width of [1280, 640]) {
  test(`TC-LST-002: the order filter controls stay on one line at ${width}px, and every chip and the clear button are fully visible without page overflow`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 })
    await openOrders(page)
    const bar = orderBar(page)
    const chips = page.getByRole('button', { name: /^Bỏ lọc / })
    const clearAll = page.getByRole('button', { name: 'Xóa bộ lọc' })
    // Mọi control và chip thấy đủ, không phải cuộn trong thanh.
    const expectAllVisible = async (count: number) => {
      await expect(chips).toHaveCount(count)
      await expectOneLine(Object.values(bar))
      const controls = [...Object.values(bar), ...(await chips.all()), ...(count ? [clearAll] : [])]
      for (const control of controls) await expect(control).toBeInViewport({ ratio: 1 })
      await expectNoPageOverflow(page)
    }
    await expectAllVisible(0)
    // Nút cùng cỡ `sm` với ô chọn bên cạnh (DESIGN.md).
    expect((await bar.more.boundingBox())?.height).toBe((await bar.payment.boundingBox())?.height)
    await bar.more.click()
    for (const field of moreFields(page)) await expect(field).toBeInViewport({ ratio: 1 })

    await page.goto('/orders?status=RETURNED_TO_SENDER')
    await expectAllVisible(1)

    await page.goto(
      '/orders?search=lan&status=RETURNED_TO_SENDER&paymentStatus=unpaid&from=2026-01-05&to=2026-12-31&customerId=c1&minAmount=500000&maxAmount=2000000',
    )
    await expectAllVisible(8)
    await page.getByRole('button', { name: 'Bỏ lọc Tổng tối đa' }).click()
    await expect(page).toHaveURL((url) => !url.searchParams.has('maxAmount') && url.searchParams.has('from'))
  })
}

test('TC-LST-003: at 375px the order filters stack, more filters opens from the keyboard and every control is fully visible', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await openOrders(page)
  const bar = orderBar(page)
  await expectStacked(Object.values(bar))
  await expect(bar.more).toHaveAttribute('aria-expanded', 'false')
  for (const field of moreFields(page)) await expect(field).toBeHidden()

  await bar.payment.focus()
  await page.keyboard.press('Tab')
  await expect(bar.more).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(bar.more).toHaveAttribute('aria-expanded', 'true')
  await expectStacked([...Object.values(bar), ...moreFields(page)])
  await expectNoPageOverflow(page)

  await page.keyboard.press('Tab')
  await expect(page.getByLabel('Từ ngày')).toBeFocused()

  await page.getByRole('spinbutton', { name: 'Tổng tối thiểu' }).fill('500000')
  await page.keyboard.press('Tab')
  await expect(page).toHaveURL(/minAmount=500000/)
  await expect(page.getByRole('button', { name: 'Bộ lọc khác (1)' })).toBeVisible()
  await expectInsideFrame(tableFrame(page), [
    page.getByRole('link', { name: 'ORD-2026-1' }),
    page.locator('tbody').getByText('Hoàn hàng'),
  ])
})

for (const width of [1280, 768, 640]) {
  test(`TC-LST-010: the order number and status stay inside the table frame at ${width}px with a long customer name`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 })
    await openOrders(page)
    await expectInsideFrame(tableFrame(page), [
      page.getByRole('link', { name: 'ORD-2026-1' }),
      page.locator('tbody').getByText('Hoàn hàng'),
    ])
  })
}

test('TC-LST-012: changing the language keeps the current order status tab inside the frame', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await openOrders(page, '?status=RETURNED_TO_SENDER')
  await expectInsideFrame(statusTabs(page), [currentTab(page)])

  await page.getByRole('combobox', { name: 'Ngôn ngữ' }).click()
  await page.getByRole('option', { name: 'English' }).click()
  const tabs = page.getByRole('navigation', { name: 'Filter by status' })
  const current = tabs.locator('[aria-current="page"]')
  await expect(current).toHaveText(['Returned to sender'])
  await expectInsideFrame(tabs, [current])
})

const LONG_SKU = 'BLZ-LINEN-IVORY-XXL-LIMITED-EDITION-2026-AUTUMN-WINTER'
const stock = (id: string, sku: string, status: string) => ({
  id,
  sku,
  name: LONG_NAME,
  current: 1_250_000,
  reserved: 120_000,
  available: 1_130_000,
  status,
})
const openInventory = (page: Page, search = '') =>
  openList(page, {
    url: `/inventory${search}`,
    api: '/inventory',
    rows: [stock('v1', LONG_SKU, 'out-of-stock'), stock('v2', 'TEE-S', 'in-stock')],
  })

/** Tab và thanh lọc chỉ có ô tìm (cộng chip) của một list: một dòng từ `sm`, xếp dòng ở 375px. */
async function expectTabsAndBar(page: Page, width: number, searchName: string) {
  const search = page.getByRole('textbox', { name: searchName })
  const removeSearch = page.getByRole('button', { name: 'Bỏ lọc Tìm kiếm' })
  const removeStatus = page.getByRole('button', { name: 'Bỏ lọc Trạng thái' })
  const clearAll = page.getByRole('button', { name: 'Xóa bộ lọc' })
  await expectInsideFrame(statusTabs(page), [currentTab(page)])
  const controls = [search, removeSearch, removeStatus, clearAll]
  for (const control of controls) await expect(control).toBeInViewport({ ratio: 1 })
  if (width >= 640) await expectOneLine(controls)
  else {
    const box = await search.boundingBox()
    const chip = await removeStatus.boundingBox()
    expect(chip?.y ?? 0).toBeGreaterThanOrEqual((box?.y ?? Infinity) + (box?.height ?? 0))
  }
  await expectNoPageOverflow(page)
}

for (const width of [1280, 640, 375]) {
  test(`TC-LST-004: the inventory tabs and filter bar fit without page overflow at ${width}px, and a tab changes the URL and the request`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 })
    const queries = await openInventory(page, '?search=TEE&status=out-of-stock')
    await expect(currentTab(page)).toHaveText(['Hết hàng'])
    await expectTabsAndBar(page, width, 'Tìm kiếm')

    await statusTabs(page).getByRole('link', { name: 'Sắp hết' }).click()
    await expect(page).toHaveURL(/\/inventory\?search=TEE&status=low-stock&page=1$/)
    await expect.poll(() => queries.at(-1)?.get('status')).toBe('low-stock')
  })
}

for (const width of [1280, 768, 640, 375]) {
  test(`TC-LST-005: the adjust button and the stock status stay inside the table frame and the button opens the dialog at ${width}px with a long SKU`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 })
    await openInventory(page)
    const adjust = page.getByRole('button', { name: `Điều chỉnh · ${LONG_SKU}` })
    const status = page.locator('tbody').getByText('Hết hàng')
    await expectInsideFrame(tableFrame(page), [adjust, status])
    await expectNotCovered(status, page.locator('tbody td').filter({ has: adjust }))
    await expectNoPageOverflow(page)

    await adjust.focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('dialog', { name: `Điều chỉnh: ${LONG_SKU}` })).toBeVisible()
  })
}

test('TC-LST-013: the inventory list shows the available quantity under the SKU only below 640px', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await openInventory(page)
  const available = page.locator('tbody').getByText('Khả dụng: 1.130.000').first()
  for (const width of [375, 639]) {
    await page.setViewportSize({ width, height: 800 })
    await expectInsideFrame(tableFrame(page), [available])
    await expectNotCovered(available, page.locator('tbody').getByText('Hết hàng'))
  }
  await page.setViewportSize({ width: 640, height: 800 })
  await expect(available).toBeHidden()
})

const customer = (id: string, fullName: string, email: string) => ({
  id,
  email,
  fullName,
  phone: '0901234567',
  status: 'PENDING',
  createdAt: CREATED_AT,
})
const LONG_CODE = 'SUMMER-SALE-2026-LIMITED-EDITION'
const voucher = (id: string, code: string) => ({
  id,
  code,
  type: 'FIXED',
  value: 1_500_000,
  maxDiscount: null,
  minSubtotal: 0,
  totalLimit: 100_000,
  perBuyerLimit: null,
  usedCount: 99_999,
  startsAt: CREATED_AT,
  endsAt: '2026-12-31T00:00:00.000Z',
  isActive: true,
  status: 'UPCOMING',
  createdAt: CREATED_AT,
  updatedAt: CREATED_AT,
})

for (const width of [1280, 640, 375]) {
  test(`TC-LST-006: the customer tabs and filter bar fit without page overflow at ${width}px, and name and status stay inside the table frame`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 })
    const queries = await openList(page, {
      url: '/customers?search=0901&status=PENDING',
      api: '/admin/customers',
      rows: [customer('c1', LONG_NAME, LONG_EMAIL), customer('c2', 'Lan', 'lan@example.test')],
    })
    await expect(currentTab(page)).toHaveText(['Chờ kích hoạt'])
    await expectTabsAndBar(page, width, 'Tìm theo email hoặc số điện thoại')
    await expectInsideFrame(tableFrame(page), [
      page.getByRole('link', { name: LONG_NAME }),
      page.locator('tbody').getByText('Chờ kích hoạt').first(),
    ])

    await statusTabs(page).getByRole('link', { name: 'Hoạt động' }).click()
    await expect(page).toHaveURL(/\/customers\?search=0901&status=ACTIVE&page=1$/)
    await expect.poll(() => queries.at(-1)?.get('status')).toBe('ACTIVE')
  })

  test(`TC-LST-007: the voucher tabs and filter bar fit without page overflow at ${width}px, and code and status stay inside the table frame`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 })
    const queries = await openList(page, {
      url: '/vouchers?search=SALE&status=UPCOMING',
      api: '/admin/vouchers',
      rows: [voucher('v1', LONG_CODE), voucher('v2', 'SALE10')],
    })
    await expect(currentTab(page)).toHaveText(['Sắp diễn ra'])
    await expectTabsAndBar(page, width, 'Tìm kiếm')
    await expectInsideFrame(tableFrame(page), [
      page.getByRole('link', { name: LONG_CODE }),
      page.locator('tbody').getByText('Sắp diễn ra').first(),
    ])

    await statusTabs(page).getByRole('link', { name: 'Đã tắt' }).click()
    await expect(page).toHaveURL(/\/vouchers\?search=SALE&status=DISABLED&page=1$/)
    await expect.poll(() => queries.at(-1)?.get('status')).toBe('DISABLED')
  })
}

// Chip của từ tìm kiếm dài không cùng dòng với ô tìm được nữa: phải xuống dòng, không bị cắt ở mép thanh.
for (const { list, ...options } of [
  { list: 'inventory', url: '/inventory', api: '/inventory', rows: [stock('v1', LONG_SKU, 'out-of-stock')], status: 'out-of-stock' },
  { list: 'customer', url: '/customers', api: '/admin/customers', rows: [customer('c1', LONG_NAME, LONG_EMAIL)], status: 'PENDING' },
  { list: 'voucher', url: '/vouchers', api: '/admin/vouchers', rows: [voucher('v1', LONG_CODE)], status: 'UPCOMING' },
]) {
  test(`TC-LST-014: at 640px every ${list} filter control is fully visible with a long search term`, async ({ page }) => {
    await page.setViewportSize({ width: 640, height: 800 })
    await openList(page, { ...options, url: `${options.url}?search=${LONG_EMAIL}&status=${options.status}` })
    for (const control of [
      page.getByRole('textbox', { name: /^Tìm / }),
      page.getByRole('button', { name: 'Bỏ lọc Tìm kiếm' }),
      page.getByRole('button', { name: 'Bỏ lọc Trạng thái' }),
      page.getByRole('button', { name: 'Xóa bộ lọc' }),
    ])
      await expect(control).toBeInViewport({ ratio: 1 })
    await expectNoPageOverflow(page)
  })
}

const staff = (id: string, fullName: string | null, email: string) => ({
  id,
  fullName,
  email,
  role: 'STAFF',
  status: 'PENDING',
  invitationStatus: 'PENDING',
  invitationExpiresAt: null,
  createdAt: CREATED_AT,
  updatedAt: CREATED_AT,
})

test('TC-LST-008: the internal account name and status stay inside the table frame at 375px and the page does not scroll sideways', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await openList(page, {
    url: '/internal-accounts',
    api: '/admin/staff',
    rows: [staff('u1', LONG_NAME, 'khai@example.test'), staff('u2', null, LONG_EMAIL)],
  })
  await expectInsideFrame(tableFrame(page), [
    page.getByRole('link', { name: LONG_NAME }),
    page.getByRole('link', { name: LONG_EMAIL }),
    page.locator('tbody').getByText('Chờ kích hoạt').first(),
  ])
  await expect(statusTabs(page)).toHaveCount(0)
  await expectNoPageOverflow(page)
})

// Cột nhìn thấy của mỗi list: `mobile` dưới 640px, `all` từ 640px.
const COLUMNS = [
  {
    list: 'order',
    url: '/orders',
    api: '/orders',
    rows: [order('1', LONG_NAME, 'PLACED')],
    mobile: ['Đơn hàng', 'Trạng thái'],
    all: ['Đơn hàng', 'Trạng thái', 'Khách hàng', 'Tổng cộng', 'Thanh toán', 'Ngày tạo'],
  },
  {
    list: 'customer',
    url: '/customers',
    api: '/admin/customers',
    rows: [customer('c1', LONG_NAME, LONG_EMAIL)],
    mobile: ['Tên', 'Trạng thái'],
    all: ['Tên', 'Trạng thái', 'Email', 'Điện thoại', 'Ngày tạo'],
  },
  {
    list: 'inventory',
    url: '/inventory',
    api: '/inventory',
    rows: [stock('v1', LONG_SKU, 'out-of-stock')],
    mobile: ['SKU', 'Trạng thái', 'Thao tác'],
    all: ['SKU', 'Trạng thái', 'Hiện có', 'Đã giữ', 'Khả dụng', 'Thao tác'],
  },
  {
    list: 'voucher',
    url: '/vouchers',
    api: '/admin/vouchers',
    rows: [voucher('v1', LONG_CODE)],
    mobile: ['Mã', 'Trạng thái'],
    all: ['Mã', 'Trạng thái', 'Mức giảm', 'Đã dùng', 'Thời gian'],
  },
  {
    list: 'internal account',
    url: '/internal-accounts',
    api: '/admin/staff',
    rows: [staff('u1', LONG_NAME, LONG_EMAIL)],
    mobile: ['Tên', 'Trạng thái'],
    all: ['Tên', 'Trạng thái', 'Email', 'Vai trò', 'Lời mời'],
  },
]
for (const { list, mobile, all, ...options } of COLUMNS) {
  test(`TC-LST-011: below 640px the ${list} list shows only its name, status and action columns`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 })
    await openList(page, options)
    // Role `columnheader` bỏ qua cột có `display: none`.
    const headers = page.getByRole('columnheader')
    for (const width of [375, 639]) {
      await page.setViewportSize({ width, height: 800 })
      await expect(headers).toHaveText(mobile)
      await expect(page.locator('tbody tr').getByRole('cell')).toHaveCount(mobile.length)
    }
    await page.setViewportSize({ width: 640, height: 800 })
    await expect(headers).toHaveText(all)
  })
}

for (const width of [1280, 768, 640]) {
  test(`TC-LST-010: the internal account name and status stay inside the table frame at ${width}px with a long name and email`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 })
    await openList(page, {
      url: '/internal-accounts',
      api: '/admin/staff',
      rows: [staff('u1', LONG_NAME, LONG_EMAIL)],
    })
    await expectInsideFrame(tableFrame(page), [
      page.getByRole('link', { name: LONG_NAME }),
      page.locator('tbody').getByText('Chờ kích hoạt').first(),
    ])
  })
}

// Nhãn trạng thái tiếng Anh dài nhất của mỗi list: dài hơn tiếng Việt nên cần khung hẹp hơn.
const ENGLISH_LISTS = [
  {
    list: 'order',
    url: '/orders',
    api: '/orders',
    rows: [order('000001', LONG_NAME, 'PLACED')],
    status: 'Awaiting confirmation',
  },
  {
    list: 'customer',
    url: '/customers',
    api: '/admin/customers',
    rows: [customer('c1', LONG_NAME, LONG_EMAIL)],
    status: 'Pending activation',
  },
  {
    list: 'inventory',
    url: '/inventory',
    api: '/inventory',
    rows: [stock('v1', LONG_SKU, 'out-of-stock')],
    status: 'Out of stock',
  },
  {
    list: 'voucher',
    url: '/vouchers',
    api: '/admin/vouchers',
    rows: [{ ...voucher('v1', LONG_CODE), status: 'EXHAUSTED' }],
    status: 'Exhausted',
  },
  {
    list: 'internal account',
    url: '/internal-accounts',
    api: '/admin/staff',
    rows: [staff('u1', LONG_NAME, LONG_EMAIL)],
    status: 'Awaiting activation',
  },
]
for (const { list, status, ...options } of ENGLISH_LISTS) {
  test(`TC-LST-009: in English at 375px the longest ${list} status is fully visible next to a long name`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 800 })
    await page.addInitScript(() => {
      localStorage.setItem('cms.locale', 'en')
    })
    await openList(page, options)
    const badge = page.locator('tbody').getByText(status, { exact: true })
    await expectInsideFrame(tableFrame(page), [badge])
    const adjust = page.getByRole('button', { name: /^Adjust stock · / })
    // Cột ghim không che badge trạng thái.
    if (list === 'inventory') await expectNotCovered(badge, page.locator('tbody td').filter({ has: adjust }))
    await expectNoPageOverflow(page)
  })
}
