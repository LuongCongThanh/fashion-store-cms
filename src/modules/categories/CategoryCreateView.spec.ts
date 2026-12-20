import { flushPromises } from '@vue/test-utils'
import { expect, it } from 'vitest'

import { categoryPage } from '@testing/factories/category.factory'
import { renderFeature } from '@testing/renderFeature'

import CategoryCreateView from './CategoryCreateView.vue'

it('POST 409 displays categories.nameTaken on the name field and associates the message with the input', async () => {
  const { wrapper, http, notifier } = await renderFeature(CategoryCreateView, {
    path: '/categories/new',
    permissions: ['CATALOG_CATEGORY_MANAGE'],
    mock(http) {
      http.onGet(/\/categories$/).reply(200, categoryPage([]))
      http.onPost(/\/admin\/categories$/).reply(409, {
        statusCode: 409,
        message: 'Conflict',
        requestId: 'category-create',
      })
    },
  })

  const nameInput = wrapper.get('input[name="name"]')
  await nameInput.setValue('Giày')
  await wrapper.find('form').trigger('submit')
  await flushPromises()

  expect(http.history.post).toHaveLength(1)
  expect(notifier.error).not.toHaveBeenCalled()
  expect(wrapper.get('[data-error="name"]').text()).toBe('Tên danh mục đã tồn tại')
  expect(nameInput.attributes('aria-invalid')).toBe('true')

  const describedBy = nameInput.attributes('aria-describedby')?.split(/\s+/) ?? []
  expect(describedBy.some((id) => document.getElementById(id)?.textContent.includes('Tên danh mục đã tồn tại'))).toBe(
    true,
  )
})
