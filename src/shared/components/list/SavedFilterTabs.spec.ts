import { flushPromises } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'

import { renderWithPlugins } from '@testing/render'

import SavedFilterTabs from './SavedFilterTabs.vue'

async function renderTabs() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/orders', component: { render: () => null } }],
  })
  await router.push('/orders?status=paid')
  const { wrapper } = renderWithPlugins(SavedFilterTabs, {
    router,
    props: {
      label: 'Filter by status',
      items: [
        { key: 'all', label: 'All', to: { query: {} }, current: false },
        { key: 'paid', label: 'Paid', to: { query: { status: 'paid' } }, current: true },
        { key: 'unpaid', label: 'Unpaid', to: { query: { status: 'unpaid' } }, current: false },
      ],
    },
  })
  return { router, nav: wrapper.get('nav[aria-label="Filter by status"]') }
}

it('marks only the current tab with aria-current although every link shares the path', async () => {
  const { nav } = await renderTabs()

  expect(nav.findAll('a').map((link) => [link.text(), link.attributes('aria-current')])).toEqual([
    ['All', undefined],
    ['Paid', 'page'],
    ['Unpaid', undefined],
  ])
})

it('navigates through the router to the location of the tab', async () => {
  const { nav, router } = await renderTabs()

  await nav.get('a[href="/orders?status=unpaid"]').trigger('click')
  await flushPromises()

  expect(router.currentRoute.value.fullPath).toBe('/orders?status=unpaid')
})
