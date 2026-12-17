import { flushPromises } from '@vue/test-utils'
import { expect, it } from 'vitest'

import { categoryPage } from '@testing/factories/category.factory'
import { renderFeature } from '@testing/renderFeature'

import CategoryListView from './CategoryListView.vue'

it('shows the category tree and rolls back a failed drag move', async () => {
  let finishMove: ((response: [number, object]) => void) | undefined
  const { wrapper, http } = await renderFeature(CategoryListView, {
    path: '/categories',
    permissions: ['CATALOG_CATEGORY_MANAGE'],
    mock(http) {
      http.onGet(/\/categories$/).replyOnce(
        200,
        categoryPage([
          { id: 'a', name: 'Áo', parentId: null },
          { id: 'b', name: 'Linen', parentId: null },
        ]),
      )
      http.onGet(/\/categories$/).reply(() => new Promise(() => {}))
      http.onPatch(/\/admin\/categories\/b$/).reply(
        () =>
          new Promise((resolve) => {
            finishMove = resolve
          }),
      )
    },
  })
  expect(wrapper.text()).toContain('Linen')
  const transfer = { getData: () => 'b', setData: () => {} }
  await wrapper.find('[data-category="b"]').trigger('dragstart', { dataTransfer: transfer })
  await wrapper.find('[data-category="a"]').trigger('drop', { dataTransfer: transfer })
  await flushPromises()
  expect(wrapper.find('[data-category="b"]').attributes('data-parent')).toBe('a')
  finishMove?.([500, {}])
  await flushPromises()
  expect(JSON.parse(http.history.patch[0]?.data as string)).toEqual({ parentId: 'a' })
  expect(wrapper.find('[data-category="b"]').attributes('data-parent')).toBe('')
})

it('keeps ancestors in search results and restores collapsed branches', async () => {
  const { wrapper } = await renderFeature(CategoryListView, {
    path: '/categories',
    mock(http) {
      http.onGet(/categories$/).reply(
        200,
        categoryPage([
          { id: 'a', name: 'Áo', parentId: null },
          { id: 'b', name: 'Linen', parentId: 'a' },
          { id: 'c', name: 'Quần', parentId: null },
        ]),
      )
    },
  })
  await wrapper.get('button[aria-label="Áo"]').trigger('click')
  expect(wrapper.find('[data-category="b"]').exists()).toBe(false)
  await wrapper.get('input[type="search"]').setValue('LINEN')
  expect(wrapper.findAll('[data-category]').map((row) => row.attributes('data-category'))).toEqual(['a', 'b'])
  await wrapper.get('input[type="search"]').setValue('')
  expect(wrapper.find('[data-category="b"]').exists()).toBe(false)
})
