import { flushPromises } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import type { VueWrapper } from '@vue/test-utils'

import { categoryPage } from '@testing/factories/category.factory'
import { renderFeature } from '@testing/renderFeature'
import { chooseOption, findCombobox, findField } from '@testing/select'

import ProductCreateView from './ProductCreateView.vue'

async function renderCreate(mock: Parameters<typeof renderFeature>[1]['mock'] = () => undefined) {
  return renderFeature(ProductCreateView, {
    path: '/products/new',
    routePath: '/products/new',
    permissions: ['CATALOG_PRODUCT_MANAGE'],
    mock(http) {
      http.onGet(/\/categories$/).reply(200, categoryPage([{ id: 'linen', name: 'Áo linen', parentId: null }]))
      mock(http)
    },
  })
}

async function submit(wrapper: VueWrapper) {
  await wrapper.find('form').trigger('submit')
  await flushPromises()
}

function summary() {
  return document.querySelector<HTMLElement>('[role="alert"]')
}

function summaryItem(text: string) {
  const button = [...(summary()?.querySelectorAll('button') ?? [])].find((item) => item.textContent.includes(text))
  if (!button) throw new Error(`Không thấy mục "${text}" trong summary`)
  return button
}

describe('ProductCreateView form', () => {
  it('lists every error in a summary and focuses the first invalid field after an empty submit', async () => {
    const { wrapper, http } = await renderCreate()

    await submit(wrapper)

    expect(summary()?.textContent).toContain('2 lỗi')
    expect(summary()?.textContent).toContain('Tên')
    expect(summary()?.textContent).toContain('Danh mục')
    expect(document.activeElement).toBe(findField(wrapper, 'Tên').element)
    expect(http.history.post).toHaveLength(0)
  })

  it('focuses the field named by a summary item', async () => {
    const { wrapper } = await renderCreate()
    await submit(wrapper)

    summaryItem('Danh mục').click()

    expect(document.activeElement).toBe(findCombobox(wrapper, 'Danh mục').element)
  })

  it('hides the summary once the errors are fixed', async () => {
    const { wrapper } = await renderCreate((http) => {
      http.onPost(/\/admin\/products$/).reply(422, {
        statusCode: 422,
        code: 'VALIDATION_ERROR',
        message: 'Invalid',
        details: { fields: {} },
        requestId: 'r1',
      })
    })
    await submit(wrapper)
    expect(summary()).not.toBeNull()

    await findField(wrapper, 'Tên').setValue('Áo linen trắng')
    await chooseOption(wrapper, 'Danh mục', 'Áo linen')
    await submit(wrapper)

    expect(summary()).toBeNull()
  })

  it('shows a Backend field error from a later 422 in the summary and focuses that field', async () => {
    const { wrapper } = await renderCreate((http) => {
      http.onPost(/\/admin\/products$/).reply(422, {
        statusCode: 422,
        code: 'VALIDATION_ERROR',
        message: 'Invalid',
        details: { fields: { weightGrams: ['Cân nặng vượt giới hạn'] } },
        requestId: 'r1',
      })
    })
    await findField(wrapper, 'Tên').setValue('Áo linen trắng')
    await chooseOption(wrapper, 'Danh mục', 'Áo linen')

    await submit(wrapper)

    expect(summary()?.textContent).toContain('Cân nặng vượt giới hạn')
    expect(document.activeElement).toBe(wrapper.find('input[data-field="weightGrams"]').element)
  })

  it('focuses the summary when a 422 error names no field on the form', async () => {
    const { wrapper } = await renderCreate((http) => {
      http.onPost(/\/admin\/products$/).reply(422, {
        statusCode: 422,
        code: 'VALIDATION_ERROR',
        message: 'Invalid',
        details: { fields: { slug: ['Slug đã tồn tại'] } },
        requestId: 'r1',
      })
    })
    await findField(wrapper, 'Tên').setValue('Áo linen trắng')
    await chooseOption(wrapper, 'Danh mục', 'Áo linen')

    await submit(wrapper)

    expect(summary()?.textContent).toContain('Slug đã tồn tại')
    expect(document.activeElement).toBe(summary())

    ;(document.activeElement as HTMLElement).blur()
    summaryItem('Slug đã tồn tại').click()

    expect(document.activeElement).toBe(summary())
  })

  it('labels every field, links each error to its input and explains the weight unit', async () => {
    const { wrapper } = await renderCreate()

    expect(findField(wrapper, 'Tên').exists()).toBe(true)
    expect(findField(wrapper, 'Cân nặng (gram)').exists()).toBe(true)
    expect(findCombobox(wrapper, 'Danh mục').exists()).toBe(true)
    expect(findCombobox(wrapper, 'Giới tính').exists()).toBe(true)
    const description = wrapper.findAll('label').find((label) => label.text() === 'Mô tả')
    expect(wrapper.find(`textarea#${description?.attributes('for') ?? 'missing'}`).exists()).toBe(true)
    expect(wrapper.text()).toContain('Tính bằng gam')

    await submit(wrapper)

    const describedBy = findField(wrapper, 'Tên').attributes('aria-describedby') ?? ''
    expect(document.getElementById(describedBy)?.textContent).toContain('Không được để trống')
  })

  it('keeps the Save button inside the form action bar', async () => {
    const { wrapper } = await renderCreate()

    const save = wrapper.findAll('button').find((button) => button.text() === 'Lưu')

    expect(save?.attributes('type')).toBe('submit')
    expect(save?.element.closest('form footer')).not.toBeNull()
  })
})
