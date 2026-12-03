import { flushPromises } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'

import CategoryForm from '@modules/categories/lib/components/common/CategoryForm.vue'
import { categoryPage } from '@testing/factories/category.factory'
import { renderFeature } from '@testing/renderFeature'
import { findCombobox } from '@testing/select'

import CategoryEditView from './CategoryEditView.vue'

it('excludes descendants from parent choices and rejects a stale cyclic parent submission', async () => {
  const { wrapper, http } = await renderFeature(CategoryEditView, {
    path: '/categories/a/edit',
    routePath: '/categories/:id/edit',
    permissions: ['CATALOG_CATEGORY_MANAGE'],
    mock(http) {
      http.onGet(/\/categories$/).reply(
        200,
        categoryPage([
          { id: 'a', name: 'Áo', parentId: null },
          { id: 'b', name: 'Linen', parentId: 'a' },
          { id: 'c', name: 'Linen S', parentId: 'b' },
          { id: 'd', name: 'Quần', parentId: null },
        ]),
      )
      http.onGet(/\/categories\/a$/).reply(200, {
        id: 'a',
        name: 'Áo',
        slug: 'ao',
        parentId: null,
        description: null,
        sortOrder: 0,
        isVisible: true,
      })
    },
  })
  await findCombobox(wrapper, 'Danh mục cha').trigger('keydown', { key: 'Enter' })
  await flushPromises()
  const choices = Array.from(document.body.querySelectorAll('[role="option"]'), (option) => option.textContent.trim())
  expect(choices).toEqual(['Không có', 'Quần'])
  await findCombobox(wrapper, 'Danh mục cha').trigger('keydown', { key: 'Escape' })
  // Simulate a choice that became invalid after the form was opened (UI no longer offers it).
  const form = wrapper.findComponent(CategoryForm)
  form.vm.$emit('update:modelValue', { ...form.props('modelValue'), parentId: 'b' })
  await flushPromises()
  await wrapper.find('form').trigger('submit')
  await flushPromises()
  expect(http.history.patch).toHaveLength(0)
  expect(wrapper.find('[data-error="parentId"]').exists()).toBe(true)
})

it('preserves unsaved edits when a background refresh returns changed server data', async () => {
  let name = 'Áo'
  const { wrapper, http } = await renderFeature(CategoryEditView, {
    path: '/categories/a/edit',
    routePath: '/categories/:id/edit',
    permissions: ['CATALOG_CATEGORY_MANAGE'],
    mock(http) {
      http.onGet(/\/categories$/).reply(200, categoryPage([{ id: 'a', name: 'Áo', parentId: null }]))
      http
        .onGet(/\/categories\/a$/)
        .reply(() => [
          200,
          { id: 'a', name, slug: 'ao', parentId: null, description: null, sortOrder: 0, isVisible: true },
        ])
    },
  })
  await wrapper.find('input[name="name"]').setValue('Áo đang sửa')
  name = 'Tên mới trên server'
  vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 31000)
  window.dispatchEvent(new Event('visibilitychange'))
  await flushPromises()
  expect(http.history.get.filter((request) => request.url === '/admin/categories/a')).toHaveLength(2)
  expect(wrapper.find('input[name="name"]').element).toHaveProperty('value', 'Áo đang sửa')
})
