import { flushPromises } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'

import { renderFeature } from '@testing/renderFeature'
import { findCombobox } from '@testing/select'

import type { toVoucher } from '@modules/vouchers/lib/api/voucher.mapper'

import VoucherListView from './VoucherListView.vue'

/** JSON một dòng `GET /admin/vouchers` (dữ liệu trên dây). */
type VoucherRow = Parameters<typeof toVoucher>[0]

const LONG_CODE = 'SUMMER-SALE-2026-LIMITED-EDITION'
const VOUCHER: VoucherRow = {
  id: 'v1',
  code: LONG_CODE,
  type: 'FIXED',
  value: 50000,
  maxDiscount: null,
  minSubtotal: 0,
  totalLimit: 100,
  perBuyerLimit: null,
  usedCount: 3,
  startsAt: '2026-12-01T00:00:00.000Z',
  endsAt: '2026-12-31T00:00:00.000Z',
  isActive: true,
  status: 'ACTIVE',
  createdAt: '2026-11-01T00:00:00.000Z',
  updatedAt: '2026-11-01T00:00:00.000Z',
}

function renderVouchers(path: string) {
  return renderFeature(VoucherListView, {
    path,
    permissions: ['PRICING_VOUCHER_VIEW'],
    mock(http) {
      http.onGet(/\/admin\/vouchers$/).reply(200, {
        data: [VOUCHER],
        meta: { page: 1, limit: 20, total: 1, totalPages: 1 },
      })
    },
  })
}

type Rendered = Awaited<ReturnType<typeof renderVouchers>>
const statusTabs = ({ wrapper }: Rendered) => wrapper.get('nav[aria-label="Lọc theo trạng thái"]').findAll('a')
const currentTabs = (list: Rendered) =>
  statusTabs(list)
    .filter((tab) => tab.attributes('aria-current') === 'page')
    .map((tab) => tab.text())

it('a voucher status tab sends that status, returns to page 1 and keeps the search', async () => {
  const list = await renderVouchers('/vouchers?search=SALE&page=3')
  expect(statusTabs(list).map((tab) => tab.text())).toEqual([
    'Tất cả',
    'Đang chạy',
    'Sắp diễn ra',
    'Đã kết thúc',
    'Hết lượt',
    'Đã tắt',
  ])
  expect(currentTabs(list)).toEqual(['Tất cả'])

  await statusTabs(list)[4]?.trigger('click')
  await flushPromises()

  expect(list.router.currentRoute.value.query).toEqual({ search: 'SALE', status: 'EXHAUSTED', page: '1' })
  expect(currentTabs(list)).toEqual(['Hết lượt'])
  expect(list.http.history.get.at(-1)?.params).toEqual({ page: 1, limit: 20, q: 'SALE', status: 'EXHAUSTED' })
})

it('offers the status filter only as tabs, and keeps the All tab current when the status in the URL is unknown', async () => {
  const list = await renderVouchers('/vouchers?status=WRONG')
  expect(currentTabs(list)).toEqual(['Tất cả'])
  expect(() => findCombobox(list.wrapper, 'Trạng thái')).toThrow()
})

it.each([
  { chip: 'Tìm kiếm', value: 'SALE', left: { status: 'UPCOMING', page: '1' } },
  { chip: 'Trạng thái', value: 'Sắp diễn ra', left: { search: 'SALE', page: '1' } },
])('shows and removes one active filter without dropping the other: $chip', async ({ chip, value, left }) => {
  const { wrapper, router } = await renderVouchers('/vouchers?search=SALE&status=UPCOMING&page=2')
  const remove = wrapper.get(`button[aria-label="Bỏ lọc ${chip}"]`)
  expect(remove.element.parentElement?.textContent.trim()).toBe(`${chip}: ${value}`)
  await remove.trigger('click')
  // Bỏ chip tìm kiếm đi qua cùng debounce với ô tìm.
  await vi.waitFor(() => {
    expect(router.currentRoute.value.query).toEqual(left)
  })
})

it('clears every filter from the bar', async () => {
  const { wrapper, router } = await renderVouchers('/vouchers?search=SALE&status=UPCOMING&page=2')
  await wrapper
    .findAll('button')
    .find((button) => button.text() === 'Xóa bộ lọc')
    ?.trigger('click')
  await flushPromises()
  expect(router.currentRoute.value.query).toEqual({})
})

it('opens a voucher from its code and keeps the full long code as a title', async () => {
  const { wrapper } = await renderVouchers('/vouchers')
  const link = wrapper.get('a[href="/vouchers/v1/edit"]')
  expect(link.text()).toBe(LONG_CODE)
  expect(link.attributes('title')).toBe(LONG_CODE)
})
