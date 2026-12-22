import { flushPromises } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'

import CategoryForm from '@modules/categories/lib/components/common/CategoryForm.vue'
import { categoryPage } from '@testing/factories/category.factory'
import { renderFeature } from '@testing/renderFeature'
import { findCombobox } from '@testing/select'

import type { CategoryResponseDto } from '@modules/categories/lib/api/category.mapper'

import CategoryEditView from './CategoryEditView.vue'

const categoryResponse = (overrides: Partial<CategoryResponseDto> = {}): CategoryResponseDto => ({
  bannerStorageKey: null,
  bannerUrl: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  description: null,
  id: 'a',
  isVisible: true,
  name: 'Áo',
  nameEn: null,
  nameVi: 'Áo',
  parentId: null,
  slug: 'ao',
  sortOrder: 0,
  thumbnailStorageKey: null,
  thumbnailUrl: null,
  translationStatus: 'MANUAL',
  updatedAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
})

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
      http.onGet(/\/categories\/a$/).reply(200, categoryResponse())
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

it('PATCH 409 displays the default toast once and does not mark the name field invalid', async () => {
  const { wrapper, notifier, http } = await renderFeature(CategoryEditView, {
    path: '/categories/a/edit',
    routePath: '/categories/:id/edit',
    permissions: ['CATALOG_CATEGORY_MANAGE'],
    mock(http) {
      http.onGet(/\/categories$/).reply(200, categoryPage([{ id: 'a', name: 'Áo', parentId: null }]))
      http.onGet(/\/categories\/a$/).reply(200, categoryResponse())
      http.onPatch(/\/admin\/categories\/a$/).reply(409, {
        statusCode: 409,
        message: 'Conflict',
        requestId: 'category-edit',
      })
    },
  })

  await wrapper.find('input[name="name"]').setValue('Áo mới')
  await wrapper.find('form').trigger('submit')
  await flushPromises()

  expect(http.history.patch).toHaveLength(1)
  expect(notifier.error).toHaveBeenCalledTimes(1)
  expect(wrapper.find('[data-error="name"]').text()).toBe('')
  expect(wrapper.get('input[name="name"]').attributes('aria-invalid')).not.toBe('true')
})

it('DELETE 409 with remaining child categories or products shows deleteBlocked using categories.notEmpty', async () => {
  const { wrapper, http, notifier } = await renderFeature(CategoryEditView, {
    path: '/categories/a/edit',
    routePath: '/categories/:id/edit',
    permissions: ['CATALOG_CATEGORY_MANAGE'],
    mock(http) {
      http.onGet(/\/categories$/).reply(
        200,
        categoryPage([
          { id: 'a', name: 'Áo', parentId: null },
          { id: 'b', name: 'Linen', parentId: 'a' },
        ]),
      )
      http.onGet(/\/categories\/a$/).reply(200, categoryResponse())
      http.onDelete(/\/admin\/categories\/a$/).reply(409, {
        statusCode: 409,
        message: 'Conflict',
        requestId: 'category-delete',
      })
    },
  })

  const deleteButton = wrapper.findAll('button').find((button) => button.text().trim() === 'Xóa')
  if (!deleteButton) throw new Error('Delete action was not rendered')
  await deleteButton.trigger('click')

  const dialog = await vi.waitFor(() => {
    const found = document.body.querySelector('[role="dialog"]')
    if (!found) throw new Error('Delete confirmation dialog was not rendered')
    return found
  })
  const confirmButton = Array.from(dialog.querySelectorAll('button')).find(
    (button) => button.textContent.trim() === 'Xóa',
  )
  if (!confirmButton) throw new Error('Delete confirmation action was not rendered')
  confirmButton.click()
  await flushPromises()

  expect(http.history.delete).toHaveLength(1)
  expect(wrapper.get('[role="alert"]').text()).toContain('Không xoá được')
  expect(notifier.error).not.toHaveBeenCalled()
})

it('A generic 500 while saving is reported once through the default toast', async () => {
  const { wrapper, http, notifier } = await renderFeature(CategoryEditView, {
    path: '/categories/a/edit',
    routePath: '/categories/:id/edit',
    permissions: ['CATALOG_CATEGORY_MANAGE'],
    mock(http) {
      http.onGet(/\/categories$/).reply(200, categoryPage([{ id: 'a', name: 'Áo', parentId: null }]))
      http.onGet(/\/categories\/a$/).reply(200, {
        id: 'a',
        name: 'Áo',
        slug: 'ao',
        parentId: null,
        description: null,
        sortOrder: 0,
        isVisible: true,
      })
      http.onPatch(/\/admin\/categories\/a$/).reply(500, {
        statusCode: 500,
        message: 'Server error',
        requestId: 'category-save',
      })
    },
  })

  const nameInput = wrapper.get('input[name="name"]')
  await nameInput.setValue('Áo mới')
  await wrapper.find('form').trigger('submit')
  await flushPromises()

  expect(http.history.patch).toHaveLength(1)
  expect(notifier.error).toHaveBeenCalledTimes(1)
  expect(wrapper.get('[data-error="name"]').text()).toBe('')
  expect(nameInput.attributes('aria-invalid')).not.toBe('true')
})
