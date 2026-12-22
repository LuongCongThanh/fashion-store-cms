import { flushPromises } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'

import { renderFeature } from '@testing/renderFeature'

import CustomerDetailView from './CustomerDetailView.vue'

const VIEW = 'ADMINISTRATION_CUSTOMER_ACCOUNT_VIEW'
const MANAGE = 'ADMINISTRATION_CUSTOMER_ACCOUNT_MANAGE'
const ORDERS = 'OPERATIONS_ORDER_VIEW'

type Mock = Parameters<typeof renderFeature>[1]['mock']

/** Link quay lại trỏ tới route đặt tên `customers.list`. */
const routes = [{ path: '/customers', name: 'customers.list', component: { render: () => null } }]

const detail = (overrides: Record<string, unknown> = {}) => ({
  id: 'c1',
  email: 'lan@example.test',
  fullName: 'Lan Nguyễn',
  phone: '0901234567',
  status: 'ACTIVE',
  createdAt: '2026-12-01T03:00:00.000Z',
  hasPassword: true,
  googleLinked: true,
  lastDisablement: null,
  ...overrides,
})
const ordersPage = {
  data: [
    {
      id: 'o1',
      orderNumber: 'FS2612-7K3QZD',
      placedAt: '2026-12-10T02:00:00.000Z',
      contactName: 'Lan',
      contactPhone: '0901234567',
      total: 1_890_000,
      status: 'PLACED',
      paymentMethod: 'COD',
    },
  ],
  meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
}

async function open(customer: Record<string, unknown>, permissions: string[], mock?: Mock) {
  return renderFeature(CustomerDetailView, {
    path: '/customers/c1',
    routePath: '/customers/:id',
    routes,
    permissions,
    mock(http) {
      http.onGet(/\/admin\/customers\/c1$/).reply(200, customer)
      http.onGet(/\/admin\/orders$/).reply(200, ordersPage)
      mock?.(http)
    },
  })
}

const button = (wrapper: Awaited<ReturnType<typeof open>>['wrapper'], label: string) =>
  wrapper.findAll('button').find((item) => item.text().trim() === label)

describe('CustomerDetailView', () => {
  it('shows the profile, sign-in methods, latest lock and this customer orders, without addresses or an edit form', async () => {
    const { wrapper, http } = await open(
      detail({
        status: 'DISABLED',
        lastDisablement: {
          reason: 'Bom hàng nhiều lần',
          disabledAt: '2026-12-20T03:00:00.000Z',
          disabledBy: { id: 'a1', email: 'admin@example.test' },
        },
      }),
      [VIEW, ORDERS],
    )
    const text = wrapper.text()
    expect(wrapper.get('h1').text()).toBe('Lan Nguyễn')
    expect(text).toContain('Vô hiệu hoá')
    const profile = wrapper.get('[data-customer-profile]').text()
    expect(profile).toContain('lan@example.test')
    expect(profile).toContain('0901234567')
    expect(profile).toContain('Mật khẩu, Google')
    expect(profile).toMatch(/2026/)
    const disablement = wrapper.get('[data-last-disablement]').text()
    expect(disablement).toContain('Bom hàng nhiều lần')
    expect(disablement).toContain('admin@example.test')
    expect(text).toContain('FS2612-7K3QZD')
    expect(text).toContain('1.890.000')
    expect(http.history.get.find((request) => request.url === '/admin/orders')?.params).toEqual({
      customerId: 'c1',
      page: 1,
      limit: 10,
    })
    expect(text).not.toContain('Địa chỉ')
    expect(wrapper.find('form').exists()).toBe(false)
    expect(wrapper.find('input').exists()).toBe(false)
  })

  it('sends no order request and shows no order table without OPERATIONS_ORDER_VIEW', async () => {
    const { wrapper, http } = await open(detail({ hasPassword: false, googleLinked: false }), [VIEW])
    expect(http.history.get.some((request) => request.url === '/admin/orders')).toBe(false)
    expect(wrapper.text()).not.toContain('Đơn hàng')
    expect(wrapper.get('[data-customer-profile]').text()).toContain('Chưa có')
  })

  it.each([
    ['PENDING', 'Khoá tài khoản', 'Mở khoá'],
    ['ACTIVE', 'Khoá tài khoản', 'Mở khoá'],
    ['DISABLED', 'Mở khoá', 'Khoá tài khoản'],
  ])('a %s account offers %s and not %s', async (status, offered, hidden) => {
    const { wrapper } = await open(detail({ status }), [VIEW, MANAGE])
    expect(button(wrapper, offered)).toBeDefined()
    expect(button(wrapper, hidden)).toBeUndefined()
  })

  it('offers no lock or unlock button for a status Backend may add later, such as anonymized', async () => {
    const { wrapper } = await open(detail({ status: 'ANONYMIZED' }), [VIEW, MANAGE])
    expect(button(wrapper, 'Khoá tài khoản')).toBeUndefined()
    expect(button(wrapper, 'Mở khoá')).toBeUndefined()
    expect(wrapper.get('[data-detail-header]').text()).toContain('ANONYMIZED')
  })

  it('offers no lock or unlock button without ADMINISTRATION_CUSTOMER_ACCOUNT_MANAGE', async () => {
    const { wrapper } = await open(detail(), [VIEW])
    expect(button(wrapper, 'Khoá tài khoản')).toBeUndefined()
  })

  it('locks with the trimmed reason, then shows the account as disabled with that reason', async () => {
    const { wrapper, http, notifier } = await open(detail(), [VIEW, MANAGE], (http) => {
      http.onPost(/\/admin\/customers\/c1\/disable$/).reply(200, {
        ...detail({ status: 'DISABLED' }),
        lastDisablement: {
          reason: 'Bom hàng',
          disabledAt: '2026-12-22T03:00:00.000Z',
          disabledBy: { id: 'a1', email: 'admin@example.test' },
        },
      })
    })
    await button(wrapper, 'Khoá tài khoản')?.trigger('click')
    await flushPromises()
    await wrapper.get('textarea[name="reason"]').setValue('  Bom hàng  ')
    await wrapper.get('form[data-customer-lock]').trigger('submit')
    await flushPromises()

    expect(JSON.parse(String(http.history.post[0]?.data))).toEqual({ reason: 'Bom hàng' })
    expect(notifier.success).toHaveBeenCalledWith('customers.locked')
    expect(wrapper.find('form[data-customer-lock]').exists()).toBe(false)
    expect(wrapper.text()).toContain('Vô hiệu hoá')
    expect(wrapper.get('[data-last-disablement]').text()).toContain('Bom hàng')
    expect(button(wrapper, 'Mở khoá')).toBeDefined()
  })

  it('a 400 on lock shows the message under the reason field, keeps the dialog open and does not reload', async () => {
    let detailCalls = 0
    const { wrapper, notifier } = await renderFeature(CustomerDetailView, {
      path: '/customers/c1',
      routePath: '/customers/:id',
      routes,
      permissions: [VIEW, MANAGE],
      mock(http) {
        http.onGet(/\/admin\/customers\/c1$/).reply(() => {
          detailCalls += 1
          return [200, detail()]
        })
        http
          .onPost(/\/admin\/customers\/c1\/disable$/)
          .reply(400, { statusCode: 400, message: ['reason must be shorter'], requestId: 'r2' })
      },
    })
    await button(wrapper, 'Khoá tài khoản')?.trigger('click')
    await flushPromises()
    await wrapper.get('textarea[name="reason"]').setValue('Bom hàng')
    await wrapper.get('form[data-customer-lock]').trigger('submit')
    await flushPromises()

    expect(wrapper.get('form[data-customer-lock]').text()).toContain('Lý do không hợp lệ')
    expect(notifier.error).not.toHaveBeenCalled()
    expect(detailCalls).toBe(1)
  })

  it('a 409 on lock shows the operation toast once and reloads the detail', async () => {
    let detailCalls = 0
    const { wrapper, notifier } = await renderFeature(CustomerDetailView, {
      path: '/customers/c1',
      routePath: '/customers/:id',
      routes,
      permissions: [VIEW, MANAGE],
      mock(http) {
        http.onGet(/\/admin\/customers\/c1$/).reply(() => {
          detailCalls += 1
          return [200, detail({ status: detailCalls === 1 ? 'ACTIVE' : 'DISABLED' })]
        })
        http
          .onPost(/\/admin\/customers\/c1\/disable$/)
          .reply(409, { statusCode: 409, message: 'Customer account is already disabled', requestId: 'r1' })
      },
    })
    await button(wrapper, 'Khoá tài khoản')?.trigger('click')
    await flushPromises()
    await wrapper.get('textarea[name="reason"]').setValue('Bom hàng')
    await wrapper.get('form[data-customer-lock]').trigger('submit')
    await flushPromises()

    expect(notifier.error).toHaveBeenCalledTimes(1)
    expect(notifier.error.mock.calls[0]?.[0]).toMatchObject({ status: 409 })
    expect(detailCalls).toBe(2)
    expect(wrapper.find('form[data-customer-lock]').exists()).toBe(false)
    expect(button(wrapper, 'Mở khoá')).toBeDefined()
  })

  it('unlocks after confirmation', async () => {
    const { wrapper, http, notifier } = await open(detail({ status: 'DISABLED' }), [VIEW, MANAGE], (http) => {
      http.onPost(/\/admin\/customers\/c1\/enable$/).reply(200, detail({ status: 'ACTIVE' }))
    })
    await button(wrapper, 'Mở khoá')?.trigger('click')
    const dialog = await vi.waitFor(() => {
      const found = document.body.querySelector('[role="dialog"]')
      if (!found) throw new Error('Unlock confirmation was not rendered')
      return found
    })
    expect(dialog.textContent).toContain('Mở khoá tài khoản của Lan Nguyễn?')
    Array.from(dialog.querySelectorAll('button'))
      .find((item) => item.textContent.trim() === 'Mở khoá')
      ?.click()
    await flushPromises()

    expect(http.history.post.map((request) => request.url)).toEqual(['/admin/customers/c1/enable'])
    expect(notifier.success).toHaveBeenCalledWith('customers.unlocked')
    expect(button(wrapper, 'Khoá tài khoản')).toBeDefined()
  })
})
