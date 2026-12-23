// Widget Order, tồn kho, doanh thu: path chưa có trong API Contract (pending-api, gap G1–G3); chỉ Sản phẩm là endpoint thật.
import { flushPromises } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h, onMounted } from 'vue'

import type MockAdapter from 'axios-mock-adapter'

import { useAuth } from '@modules/auth/lib/composables/useAuth'
import { buildUser, buildUserDto } from '@testing/factories/user.factory'
import { plainSpaces } from '@testing/intl'
import { renderWithPlugins } from '@testing/render'

import DashboardView from './DashboardView.vue'

const ALL = ['order:read', 'inventory:read', 'customer:read', 'CATALOG_PRODUCT_VIEW']

function page(total: number) {
  return { data: [], meta: { page: 1, pageSize: 1, total, totalPages: total } }
}

/** Đếm hàng đợi: `/orders?status=`, `/inventory?status=low-stock|out-of-stock`, `/admin/products?status=DRAFT` (meta.total). */
function stubQueue(
  http: MockAdapter,
  counts: { placed?: number; packing?: number; lowStock?: number; outOfStock?: number; draft?: number },
) {
  http.onGet(/(?<!dashboard)\/orders$/).reply((config) => {
    const status = (config.params as { status?: string } | undefined)?.status
    return [200, page(status === 'PACKING' ? (counts.packing ?? 0) : (counts.placed ?? 0))]
  })
  http.onGet(/\/inventory$/).reply((config) => {
    const status = (config.params as { status?: string } | undefined)?.status
    return [200, page(status === 'out-of-stock' ? (counts.outOfStock ?? 0) : (counts.lowStock ?? 0))]
  })
  http.onGet(/\/admin\/products$/).reply((config) => {
    const status = (config.params as { status?: string } | undefined)?.status
    return [
      200,
      { data: [], meta: { page: 1, limit: 1, total: status === 'DRAFT' ? (counts.draft ?? 0) : 12, totalPages: 1 } },
    ]
  })
}

async function renderDashboard(permissions: string[], setup?: (http: MockAdapter) => void) {
  const result = renderWithPlugins(DashboardView, { user: buildUser({ permissions }) })
  // Cùng regex thì handler sau thay handler trước: mặc định trước, `setup` của từng test sau.
  stubQueue(result.http, {})
  setup?.(result.http)
  result.http.onGet(/\/dashboard\//).reply(200, { value: 42, points: [], items: [] })
  await flushPromises()
  return result
}

const requested = (http: MockAdapter, part: string) => http.history.get.some((request) => request.url?.includes(part))

describe('DashboardView', () => {
  it('shows a labelled skeleton, not loading text, while the user and widgets load', () => {
    const Host = defineComponent({
      setup() {
        const { ensureUser } = useAuth()
        onMounted(() => void ensureUser())
        return () => h(DashboardView)
      },
    })
    const { wrapper, http } = renderWithPlugins(Host)
    http.onGet(/\/me$/).reply(200, buildUserDto())
    expect(wrapper.find('[role="status"][aria-label="Đang tải…"]').exists()).toBe(true)
    expect(wrapper.text()).not.toContain('Đang tải…')
  })

  it('sums the visible queue counts into one summary sentence under the title', async () => {
    const { wrapper } = await renderDashboard(ALL, (http) => {
      stubQueue(http, { placed: 3, packing: 2, lowStock: 1, outOfStock: 2, draft: 4 })
    })
    const summary = wrapper.find('[data-summary]')
    expect(summary.text()).toBe('Có 12 việc cần xử lý.')
    expect(summary.classes()).toEqual(expect.arrayContaining(['text-base', 'text-muted']))
    const counts = wrapper.findAll('a[data-queue] [data-count]').map((badge) => badge.text())
    expect(counts).toEqual(['3', '2', '3', '4'])
  })

  it('counts low and out-of-stock SKUs in one stock tile', async () => {
    const { wrapper } = await renderDashboard(['inventory:read'], (http) => {
      stubQueue(http, { lowStock: 5, outOfStock: 2 })
    })
    const tile = wrapper.find('a[data-queue="low-stock"]')
    expect(tile.text()).toContain('SKU sắp hết hoặc đã hết')
    expect(tile.find('[data-count]').text()).toBe('7')
  })

  it('leaves out the summary sentence while a queue count has failed, instead of counting it as zero', async () => {
    const { wrapper } = await renderDashboard(ALL, (http) => {
      stubQueue(http, { packing: 2 })
      http.onGet(/\/inventory$/).reply(500, {})
    })
    expect(wrapper.find('[data-queue="low-stock"] button[data-action="retry"]').exists()).toBe(true)
    expect(wrapper.find('[data-summary]').exists()).toBe(false)
  })

  it('says nothing needs attention when every queue count is zero', async () => {
    const { wrapper } = await renderDashboard(ALL)
    expect(wrapper.find('[data-summary]').text()).toBe('Không có việc nào cần xử lý.')
  })

  it('links each order and draft tile to the list filtered by that status, and the stock tile to stock sorted lowest first', async () => {
    const { wrapper } = await renderDashboard(ALL)
    const href = (key: string) => wrapper.find(`a[data-queue="${key}"]`).attributes('href')
    expect(href('placed')).toBe('/orders?status=PLACED')
    expect(href('packing')).toBe('/orders?status=PACKING')
    expect(href('low-stock')).toBe('/inventory?sort=current')
    expect(href('draft')).toBe('/products?status=DRAFT')
  })

  it('colours each order tile like the order status badge and low stock as a warning', async () => {
    const { wrapper } = await renderDashboard(ALL)
    const badge = (key: string) => wrapper.find(`a[data-queue="${key}"] [data-count]`).classes()
    expect(badge('placed')).toContain('bg-warning/10')
    expect(badge('packing')).toContain('bg-primary/10')
    expect(badge('low-stock')).toContain('bg-warning/10')
  })

  it('shows a catalog-only user the draft tile and the product KPI and never requests orders or inventory', async () => {
    const { wrapper, http } = await renderDashboard(['CATALOG_PRODUCT_VIEW'], (http) => {
      stubQueue(http, { draft: 5 })
    })
    expect(wrapper.findAll('[data-queue]').map((tile) => tile.attributes('data-queue'))).toEqual(['draft'])
    expect(wrapper.find('a[data-queue="draft"] [data-count]').text()).toBe('5')
    expect(wrapper.find('[data-widget="products"]').text()).toContain('12')
    expect(wrapper.find('[data-summary]').text()).toBe('Có 5 việc cần xử lý.')
    expect(requested(http, '/orders')).toBe(false)
    expect(requested(http, '/inventory')).toBe(false)
    expect(requested(http, '/dashboard/')).toBe(false)
  })

  it('lays out the queue, then the hero over two columns beside the secondary KPIs, then the lists', async () => {
    const { wrapper } = await renderDashboard(ALL)
    const hero = wrapper.find('[data-widget="revenue"]')
    expect(hero.classes()).toContain('lg:col-span-2')
    expect(hero.element.parentElement?.classList).toContain('lg:grid-cols-3')
    const secondary = ['orders', 'customers', 'products'].map((key) => wrapper.find(`[data-widget="${key}"]`))
    expect(secondary.every((widget) => widget.exists())).toBe(true)
    expect(wrapper.find('[data-widget="top-products"]').exists()).toBe(false)
    expect(wrapper.find('[data-widget="order-chart"]').exists()).toBe(false)
    const recent = wrapper.find('[data-widget="recent-orders"]')
    expect(recent.classes()).toContain('lg:col-span-2')
    expect(recent.element.parentElement?.classList).toContain('lg:grid-cols-3')
    expect(recent.element.nextElementSibling?.getAttribute('data-widget')).toBe('low-stock')
    const order = wrapper.findAll('section, [data-widget]').map((node) => node.attributes('data-widget') ?? 'queue')
    expect(order.indexOf('queue')).toBeLessThan(order.indexOf('revenue'))
    expect(order.indexOf('revenue')).toBeLessThan(order.indexOf('recent-orders'))
  })

  it('keeps other widgets visible when one fails and can retry it', async () => {
    const { wrapper } = await renderDashboard(['order:read'], (http) => {
      // Lần đầu lỗi, lần thử lại trả số (handler `/dashboard/` chung đăng ký sau nên không chen vào).
      http.onGet(/\/dashboard\/revenue$/).replyOnce(500, {})
      http.onGet(/\/dashboard\/revenue$/).reply(200, { value: 120000 })
    })
    expect(wrapper.find('[data-widget="revenue"]').text()).toContain('Không tải được số liệu tổng quan')
    expect(wrapper.find('[data-widget="orders"]').text()).toContain('42')
    await wrapper.find('[data-widget="revenue"] button[data-action="retry"]').trigger('click')
    await flushPromises()
    expect(wrapper.find('[data-widget="revenue"]').text()).toContain('120')
  })

  it('hides restricted widgets and tiles and never requests their data', async () => {
    const { wrapper, http } = await renderDashboard(['order:read'])
    expect(wrapper.find('[data-widget="recent-orders"]').exists()).toBe(true)
    expect(wrapper.find('[data-widget="low-stock"]').exists()).toBe(false)
    expect(wrapper.find('[data-queue="low-stock"]').exists()).toBe(false)
    expect(wrapper.find('[data-queue="draft"]').exists()).toBe(false)
    expect(requested(http, '/inventory')).toBe(false)
    expect(requested(http, 'low-stock')).toBe(false)
  })

  it('formats revenue as money and counts with the locale separator', async () => {
    const { wrapper } = await renderDashboard(['order:read'], (http) => {
      http.onGet(/\/dashboard\/revenue$/).reply(200, { value: 1_284_560_000 })
      http.onGet(/\/dashboard\/orders$/).reply(200, { value: 1_842 })
    })
    const shown = (key: string) => plainSpaces(wrapper.find(`[data-widget="${key}"]`).text())
    expect(shown('revenue')).toContain('1.284.560.000 ₫')
    expect(shown('orders')).toContain('1.842')
  })

  it('shows only the empty state when the user cannot access any widget or tile', async () => {
    const { wrapper, http } = await renderDashboard([])
    expect(wrapper.text()).toContain('Chưa có dữ liệu')
    expect(wrapper.find('[data-widget]').exists()).toBe(false)
    expect(wrapper.find('[data-queue]').exists()).toBe(false)
    expect(wrapper.find('[data-summary]').exists()).toBe(false)
    expect(requested(http, '/dashboard/')).toBe(false)
    expect(requested(http, '/orders')).toBe(false)
    expect(requested(http, '/admin/products')).toBe(false)
  })
})

it('loads the current user when opening the dashboard directly after a reload', async () => {
  const { wrapper, http } = renderWithPlugins(DashboardView)
  http.onGet(/\/me$/).reply(200, buildUserDto({ role: 'STAFF', permissions: ['CATALOG_PRODUCT_VIEW'] }))
  stubQueue(http, {})
  await flushPromises()
  expect(wrapper.find('[data-widget="products"]').text()).toContain('12')
})

it('shows a failed account load once and stops loading when the dashboard opens before the account is loaded', async () => {
  // View không bắt lỗi: error handler của app ghi console rồi báo notifier (§O.4).
  const logged = vi.spyOn(console, 'error').mockImplementation(() => undefined)
  const { wrapper, http, notifier } = renderWithPlugins(DashboardView)
  http.onGet(/\/me$/).reply(500, { statusCode: 500, message: 'Unavailable' })
  await flushPromises()
  // Mutation cache toast lỗi `GET /me`; error handler của app nhận lại đúng object đó, notifier thật chỉ hiện mỗi
  // object một lần (useNotify.spec), nên chỉ được có một lỗi.
  const reported = new Set(notifier.error.mock.calls.map(([error]) => error))
  expect(reported.size).toBe(1)
  const [error] = reported
  expect(error).toMatchObject({ status: 500 })
  expect(logged.mock.calls).toEqual([[error]])
  expect(wrapper.find('[role="status"][aria-label="Đang tải…"]').exists()).toBe(false)
  expect(wrapper.text()).toContain('Chưa có dữ liệu')
})

describe('DashboardView widgets (AC05, AC06)', () => {
  const recentOrder = {
    id: 'o1',
    number: 'ORD-001',
    status: 'PLACED',
    total: 200_000,
    customer: { name: 'Lan', email: 'lan@shop.vn' },
    items: [],
  }
  const stock = (available: number) => ({
    id: `v${available}`,
    sku: `SKU-${available}`,
    name: `Áo ${available}`,
    current: available,
    reserved: 0,
    available,
    status: available === 0 ? 'out-of-stock' : 'low-stock',
  })

  it('lists recent orders from the order list linked to their detail page', async () => {
    const { wrapper, http } = await renderDashboard(['order:read'], (http) =>
      http.onGet(/(?<!dashboard)\/orders$/).reply((config) => {
        const params = config.params as { status?: string; pageSize?: number }
        return [
          200,
          { data: params.status ? [] : [recentOrder], meta: { page: 1, pageSize: 5, total: 1, totalPages: 1 } },
        ]
      }),
    )
    const widget = wrapper.find('[data-widget="recent-orders"]')
    expect(widget.find('a[href="/orders/o1"]').text()).toBe('ORD-001')
    expect(plainSpaces(widget.text())).toContain('200.000 ₫')
    expect(http.history.get.some((request) => request.url?.endsWith('/orders') && request.params?.pageSize === 5)).toBe(
      true,
    )
  })

  it('lists out-of-stock items first with an Out badge, then low-stock items', async () => {
    const { wrapper } = await renderDashboard(['inventory:read'], (http) =>
      http.onGet(/\/inventory$/).reply((config) => {
        const status = (config.params as { status?: string }).status
        const data = config.params?.pageSize === 1 ? [] : status === 'out-of-stock' ? [stock(0)] : [stock(3)]
        return [200, { data, meta: { page: 1, pageSize: 5, total: data.length, totalPages: 1 } }]
      }),
    )
    const badges = wrapper.findAll('[data-widget="low-stock"] [data-stock]').map((badge) => badge.text())
    expect(badges).toEqual(['Hết', 'Còn 3'])
  })

  it('keeps the low-stock list when recent orders fail, and retrying reloads only recent orders', async () => {
    let recentCalls = 0
    const { wrapper, http } = await renderDashboard(['order:read', 'inventory:read'], (http) => {
      http.onGet(/(?<!dashboard)\/orders$/).reply((config) => {
        if ((config.params as { status?: string }).status) return [200, page(0)]
        recentCalls += 1
        return recentCalls === 1 ? [500, {}] : [200, { data: [recentOrder], meta: { page: 1, pageSize: 5, total: 1 } }]
      })
      http.onGet(/\/inventory$/).reply((config) => {
        const status = (config.params as { status?: string }).status
        const data = config.params?.pageSize === 1 || status !== 'out-of-stock' ? [] : [stock(0)]
        return [200, { data, meta: { page: 1, pageSize: 5, total: data.length, totalPages: 1 } }]
      })
    })
    const inventoryCalls = () => http.history.get.filter((request) => request.url?.endsWith('/inventory')).length
    const before = inventoryCalls()
    expect(wrapper.find('[data-widget="low-stock"] [data-stock]').text()).toBe('Hết')
    await wrapper.find('[data-widget="recent-orders"] button[data-action="retry"]').trigger('click')
    await flushPromises()
    expect(wrapper.find('[data-widget="recent-orders"] a[href="/orders/o1"]').text()).toBe('ORD-001')
    expect(wrapper.find('[data-widget="recent-orders"] tbody').text()).toContain('Chờ xác nhận')
    expect(inventoryCalls()).toBe(before)
  })

  it('shows the hero KPI with the empty message in place of a chart without points', async () => {
    const { wrapper } = await renderDashboard(['order:read'])
    const hero = wrapper.find('[data-widget="revenue"]')
    expect(plainSpaces(hero.find('[data-value]').text())).toBe('42 ₫')
    expect(hero.find('figure').exists()).toBe(false)
    expect(hero.text()).toContain('Chưa có dữ liệu')
  })

  it('turns the whole hero into an error with retry when its chart fails', async () => {
    const { wrapper } = await renderDashboard(['order:read'], (http) => {
      http.onGet(/\/dashboard\/revenue-chart$/).replyOnce(500, {})
      http.onGet(/\/dashboard\/revenue-chart$/).reply(200, { points: [{ label: 'T2', value: 5 }] })
    })
    const hero = () => wrapper.find('[data-widget="revenue"]')
    expect(hero().find('[data-value]').exists()).toBe(false)
    await hero().find('button[data-action="retry"]').trigger('click')
    await flushPromises()
    expect(hero().find('figcaption').text()).toContain('T2')
    expect(wrapper.find('[data-widget="orders"]').text()).toContain('42')
  })

  it('shows a labelled skeleton inside a widget whose data is still loading', async () => {
    const { wrapper } = await renderDashboard(['customer:read'], (http) =>
      http.onGet(/\/dashboard\/customers$/).reply(() => new Promise(() => undefined)),
    )
    expect(wrapper.find('[data-widget="customers"] [role="status"][aria-label="Đang tải…"]').exists()).toBe(true)
  })

  it('shows the empty state inside a widget without data', async () => {
    const { wrapper } = await renderDashboard(['order:read'])
    expect(wrapper.find('[data-widget="recent-orders"]').text()).toContain('Chưa có dữ liệu')
  })

  it('shows the KPI delta the API sends as a badge', async () => {
    const { wrapper } = await renderDashboard(['order:read'], (http) =>
      http.onGet(/\/dashboard\/orders$/).reply(200, { value: 1_842, delta: -3.1 }),
    )
    expect(wrapper.find('[data-widget="orders"] [data-delta] .sr-only').text()).toBe('Giảm 3,1% so với kỳ trước')
  })
})
