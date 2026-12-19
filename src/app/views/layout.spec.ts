import { flushPromises } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, onMounted } from 'vue'
import { createMemoryHistory, createRouter, RouterView } from 'vue-router'

import type { DOMWrapper, VueWrapper } from '@vue/test-utils'

import AppShell from '@layouts/components/AppShell.vue'
import { useAuth } from '@modules/auth/lib/composables/useAuth'
import { buildUser } from '@testing/factories/user.factory'
import { renderWithPlugins } from '@testing/render'
import { chooseOption } from '@testing/select'

const mounted: VueWrapper[] = []
afterEach(() => {
  mounted.splice(0).forEach((wrapper) => {
    wrapper.unmount()
  })
})

// Slideover của UDashboardSidebar được tải lazy nên phải chờ nó xuất hiện/biến mất.
async function openedDrawer(): Promise<HTMLElement> {
  return vi.waitFor(() => {
    const dialog = document.body.querySelector<HTMLElement>('[role="dialog"]')
    if (!dialog) throw new Error('drawer chưa mở')
    return dialog
  })
}

async function drawerClosed(): Promise<void> {
  await vi.waitFor(() => {
    expect(document.body.querySelector('[role="dialog"]')).toBeNull()
  })
}

async function renderLayout(permissions: string[] = []) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      {
        path: '/',
        component: defineComponent({
          setup: () => {
            const { ensureUser } = useAuth()
            onMounted(() => void ensureUser())
            return () => h(AppShell, null, { default: () => h(RouterView) })
          },
        }),
        meta: { titleKey: 'nav.dashboard' },
        children: [
          {
            path: 'products',
            component: { render: () => null },
            meta: { titleKey: 'common.store' },
          },
        ],
      },
      {
        path: '/orders',
        name: 'orders',
        component: { render: () => null },
        meta: {
          permission: 'order:read',
          titleKey: 'nav.orders',
          sidebarGroup: 'operations',
          command: { icon: 'i-lucide-receipt', group: 'navigate' },
        },
      },
    ],
  })
  await router.push('/products?status=draft')
  const result = renderWithPlugins(RouterView, {
    router,
    user: buildUser({ permissions }),
    mount: { attachTo: document.body },
  })
  mounted.push(result.wrapper)
  return { ...result, router }
}

function findSearchButton(wrapper: VueWrapper, label: string): DOMWrapper<HTMLElement> {
  const button = wrapper.findAll('button').find((item) => item.attributes('aria-label') === label)
  if (!button) throw new Error(`Không thấy nút tìm kiếm "${label}"`)
  return button
}

function findCommand(dialog: HTMLElement, label: string): HTMLElement {
  const command = [...dialog.querySelectorAll<HTMLElement>('[role="option"]')].find((item) =>
    item.textContent.includes(label),
  )
  if (!command) throw new Error(`Không thấy command "${label}"`)
  return command
}

describe('Layout navigation', () => {
  it('shows translated ancestor breadcrumbs and switches language without changing the URL', async () => {
    const { wrapper, router } = await renderLayout()
    expect(wrapper.find('nav[aria-label="Breadcrumb"]').text()).toContain('Tổng quan')
    await chooseOption(wrapper, 'Ngôn ngữ', 'English')
    await flushPromises()
    expect(wrapper.find('nav[aria-label="Breadcrumb"]').text()).toContain('Dashboard')
    expect(router.currentRoute.value.fullPath).toBe('/products?status=draft')
    expect(localStorage.getItem('cms.locale')).toBe('en')
  })
  it('keeps system as a selectable persisted theme', async () => {
    const { wrapper } = await renderLayout()
    await chooseOption(wrapper, 'Giao diện', 'Tối')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(localStorage.getItem('cms.colorMode')).toBe('dark')
    await chooseOption(wrapper, 'Giao diện', 'Theo hệ thống')
    expect(localStorage.getItem('cms.colorMode')).toBe('auto')
  })
  it('groups permitted links under their domain', async () => {
    const { wrapper } = await renderLayout(['order:read'])
    await flushPromises()
    expect(wrapper.find('nav[aria-label="Menu điều hướng"]').text()).toContain('Vận hành')
    expect(wrapper.find('nav[aria-label="Menu điều hướng"] a[href="/orders"]').exists()).toBe(true)
  })
  it('opens a navigation drawer from the header menu button', async () => {
    const { wrapper } = await renderLayout(['order:read'])
    await flushPromises()
    await wrapper.find('button[aria-label="Mở thanh bên"]').trigger('click')
    const dialog = await openedDrawer()
    expect(dialog.querySelector('a[href="/orders"]')).not.toBeNull()
  })
  it('closes the drawer on Escape and returns focus to the menu button', async () => {
    const { wrapper } = await renderLayout()
    const trigger = wrapper.find('button[aria-label="Mở thanh bên"]')
    ;(trigger.element as HTMLElement).focus()
    await trigger.trigger('click')
    const dialog = await openedDrawer()
    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await drawerClosed()
    expect(document.activeElement).toBe(trigger.element)
  })
  it('closes the drawer when the route changes', async () => {
    const { wrapper, router } = await renderLayout()
    await wrapper.find('button[aria-label="Mở thanh bên"]').trigger('click')
    await openedDrawer()
    await router.push('/')
    await drawerClosed()
  })
  it('hides sidebar links when the current user lacks permission', async () => {
    const { wrapper } = await renderLayout()
    expect(wrapper.find('nav[aria-label="Menu điều hướng"] a[href="/orders"]').exists()).toBe(false)
  })
  it('opens the command palette from the search button', async () => {
    const { wrapper } = await renderLayout()
    await flushPromises()
    await findSearchButton(wrapper, 'Tìm kiếm').trigger('click')
    await vi.waitFor(() => {
      expect(document.body.querySelector('[role="dialog"]')).not.toBeNull()
    })
  })
  it('opens the command palette with Cmd/Ctrl+K', async () => {
    await renderLayout()
    await flushPromises()
    for (const modifier of ['metaKey', 'ctrlKey'] as const) {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', [modifier]: true, bubbles: true }))
      await vi.waitFor(() => {
        expect(document.body.querySelector('[role="dialog"]')).not.toBeNull()
      })
      document.body
        .querySelector('[role="dialog"]')
        ?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
      await vi.waitFor(() => {
        expect(document.body.querySelector('[role="dialog"]')).toBeNull()
      })
    }
  })
  it('shows only route commands the current user can access', async () => {
    const { wrapper } = await renderLayout(['order:read'])
    await flushPromises()
    await findSearchButton(wrapper, 'Tìm kiếm').trigger('click')
    const dialog = await vi.waitFor(() => {
      const element = document.body.querySelector<HTMLElement>('[role="dialog"]')
      if (!element) throw new Error('palette chưa mở')
      return element
    })
    await vi.waitFor(() => {
      expect(findCommand(dialog, 'Đơn hàng')).toBeDefined()
    })
  })
  it('hides route commands the current user cannot access', async () => {
    const { wrapper } = await renderLayout()
    await flushPromises()
    await findSearchButton(wrapper, 'Tìm kiếm').trigger('click')
    const dialog = await vi.waitFor(() => {
      const element = document.body.querySelector<HTMLElement>('[role="dialog"]')
      if (!element) throw new Error('palette chưa mở')
      return element
    })
    await vi.waitFor(() => {
      expect(dialog.querySelector('[role="listbox"]')).not.toBeNull()
    })
    expect(
      [...dialog.querySelectorAll<HTMLElement>('[role="option"]')].some((item) =>
        item.textContent.includes('Đơn hàng'),
      ),
    ).toBe(false)
  })
  it('uses localized command labels', async () => {
    const { wrapper } = await renderLayout(['order:read'])
    await chooseOption(wrapper, 'Ngôn ngữ', 'English')
    await flushPromises()
    await findSearchButton(wrapper, 'Search').trigger('click')
    const dialog = await vi.waitFor(() => {
      const element = document.body.querySelector<HTMLElement>('[role="dialog"]')
      if (!element) throw new Error('palette chưa mở')
      return element
    })
    await vi.waitFor(() => {
      expect(findCommand(dialog, 'Orders')).toBeDefined()
    })
  })
  it('navigates and closes the palette after command selection', async () => {
    const { wrapper, router } = await renderLayout(['order:read'])
    await flushPromises()
    await findSearchButton(wrapper, 'Tìm kiếm').trigger('click')
    const dialog = await vi.waitFor(() => {
      const element = document.body.querySelector<HTMLElement>('[role="dialog"]')
      if (!element) throw new Error('palette chưa mở')
      return element
    })
    const command = await vi.waitFor(() => findCommand(dialog, 'Đơn hàng'))
    command.click()
    await vi.waitFor(() => {
      expect(router.currentRoute.value.fullPath).toBe('/orders')
      expect(document.body.querySelector('[role="dialog"]')).toBeNull()
    })
  })
})
