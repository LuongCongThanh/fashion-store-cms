import { flushPromises } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'

import { categoryPage } from '@testing/factories/category.factory'
import { renderFeature } from '@testing/renderFeature'
import { chooseMenuItem } from '@testing/select'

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

describe('moving a category from the keyboard', () => {
  const TREE = [
    { id: 'a', name: 'Áo', parentId: null, sortOrder: 0 },
    { id: 'a1', name: 'Linen', parentId: 'a', sortOrder: 0 },
    { id: 'b', name: 'Quần', parentId: null, sortOrder: 1 },
    { id: 'c', name: 'Váy', parentId: null, sortOrder: 2 },
  ]

  /**
   * Danh sách trả theo trạng thái đã PATCH, như Backend; `failOn` là id mà PATCH trả 500, `hang` để PATCH không
   * trả lời, `gate` giữ PATCH tới khi promise xong.
   */
  async function setup(
    options: {
      permissions?: string[]
      failOn?: string
      hang?: boolean
      gate?: Promise<void>
      items?: typeof TREE
    } = {},
  ) {
    const stored = (options.items ?? TREE).map((item) => ({ ...item }))
    const result = await renderFeature(CategoryListView, {
      path: '/categories',
      permissions: options.permissions ?? ['CATALOG_CATEGORY_MANAGE'],
      mock(http) {
        http.onGet(/\/categories$/).reply(() => [200, categoryPage(stored.map((item) => ({ ...item })))])
        http.onPatch(/\/admin\/categories\/\w+$/).reply(async (config) => {
          if (options.hang) return new Promise(() => {})
          await options.gate
          const id = config.url?.split('/').pop()
          if (id === options.failOn) return [500, {}]
          const item = stored.find((category) => category.id === id)
          if (item) Object.assign(item, JSON.parse(config.data as string))
          return [200, {}]
        })
      },
    })
    const { wrapper, http } = result
    return {
      ...result,
      order: () => wrapper.findAll('[data-category]').map((row) => row.attributes('data-category')),
      patches: () => http.history.patch.map((r) => [r.url?.split('/').pop(), JSON.parse(r.data as string) as unknown]),
      status: () => wrapper.get('[role="status"]').text(),
    }
  }

  it('moves a category up, keeps focus on its menu button and announces the new position', async () => {
    const { wrapper, order, patches, status } = await setup()
    await chooseMenuItem(wrapper, 'Thao tác · Váy', 'Di chuyển lên')
    await vi.waitFor(() => {
      expect(order()).toEqual(['a', 'a1', 'c', 'b'])
      expect(document.activeElement?.getAttribute('aria-label')).toBe('Thao tác · Váy')
    })
    expect(patches()).toEqual([
      ['c', { sortOrder: 1 }],
      ['b', { sortOrder: 2 }],
    ])
    expect(status()).toBe('Váy: vị trí 2/3, cấp 1')
  })

  it('moves a category down past the next sibling and its own children', async () => {
    const { wrapper, order, patches } = await setup()
    await chooseMenuItem(wrapper, 'Thao tác · Áo', 'Di chuyển xuống')
    await vi.waitFor(() => {
      expect(order()).toEqual(['b', 'a', 'a1', 'c'])
    })
    expect(patches()).toEqual([
      ['b', { sortOrder: 0 }],
      ['a', { sortOrder: 1 }],
    ])
  })

  it('moves a category into the sibling above and opens that branch', async () => {
    const { wrapper, order, patches, status } = await setup()
    await wrapper.get('button[aria-label="Áo"]').trigger('click')
    expect(order()).toEqual(['a', 'b', 'c'])
    await chooseMenuItem(wrapper, 'Thao tác · Quần', 'Chuyển vào Áo')
    await vi.waitFor(() => {
      expect(order()).toEqual(['a', 'a1', 'b', 'c'])
    })
    expect(patches()).toEqual([['b', { parentId: 'a' }]])
    expect(wrapper.get('[data-category="b"]').attributes('data-parent')).toBe('a')
    expect(status()).toBe('Quần: vị trí 2/2, cấp 2')
  })

  it('moves a category out to right after its former parent', async () => {
    const { wrapper, order, patches, status } = await setup()
    await chooseMenuItem(wrapper, 'Thao tác · Linen', 'Chuyển ra khỏi Áo')
    await vi.waitFor(() => {
      expect(order()).toEqual(['a', 'a1', 'b', 'c'])
      expect(wrapper.get('[data-category="a1"]').attributes('data-parent')).toBe('')
    })
    expect(patches()).toEqual([
      ['a1', { parentId: null, sortOrder: 1 }],
      ['b', { sortOrder: 2 }],
      ['c', { sortOrder: 3 }],
    ])
    expect(status()).toBe('Linen: vị trí 2/4, cấp 1')
  })

  it('announces the new position only after the Backend saved the move', async () => {
    let release = () => {}
    const gate = new Promise<void>((resolve) => (release = resolve))
    const { wrapper, order, status } = await setup({ gate })
    await chooseMenuItem(wrapper, 'Thao tác · Váy', 'Di chuyển lên')
    await vi.waitFor(() => {
      expect(order()).toEqual(['a', 'a1', 'c', 'b'])
    })
    expect(status()).toBe('')
    release()
    await vi.waitFor(() => {
      expect(status()).toBe('Váy: vị trí 2/3, cấp 1')
    })
  })

  it('restores the order and reports the failure once without announcing a move when a PATCH fails', async () => {
    let release = () => {}
    const gate = new Promise<void>((resolve) => (release = resolve))
    const { wrapper, order, notifier, status } = await setup({ failOn: 'c', gate })
    await chooseMenuItem(wrapper, 'Thao tác · Váy', 'Di chuyển lên')
    await vi.waitFor(() => {
      expect(order()).toEqual(['a', 'a1', 'c', 'b'])
    })
    expect(status()).toBe('')
    release()
    await vi.waitFor(() => {
      expect(notifier.error).toHaveBeenCalledTimes(1)
      expect(order()).toEqual(['a', 'a1', 'b', 'c'])
    })
    await flushPromises()
    expect(status()).toBe('')
  })

  it('shows what the Backend kept when a later PATCH fails', async () => {
    // Cardigan đã lưu 1, Quần lỗi nên vẫn 1: trùng số, xếp theo tên.
    const items = TREE.map((item) => (item.id === 'c' ? { ...item, name: 'Cardigan' } : item))
    const { wrapper, order, notifier, http } = await setup({ failOn: 'b', items })
    const reads = http.history.get.length
    await chooseMenuItem(wrapper, 'Thao tác · Cardigan', 'Di chuyển lên')
    await vi.waitFor(() => {
      expect(notifier.error).toHaveBeenCalledTimes(1)
      expect(http.history.get.length).toBeGreaterThan(reads)
      expect(order()).toEqual(['a', 'a1', 'c', 'b'])
    })
  })

  it('disables and ignores another move while one is being saved', async () => {
    const { wrapper, order, patches } = await setup({ hang: true })
    await chooseMenuItem(wrapper, 'Thao tác · Váy', 'Di chuyển lên')
    await vi.waitFor(() => {
      expect(order()).toEqual(['a', 'a1', 'c', 'b'])
    })
    await wrapper.get('button[aria-label="Thao tác · Váy"]').trigger('keydown', { key: 'Enter' })
    const item = await vi.waitFor(() => {
      const found = [...document.body.querySelectorAll('[role="menuitem"]')].find(
        (el) => el.textContent.trim() === 'Di chuyển lên',
      )
      if (!found) throw new Error('Không thấy mục "Di chuyển lên"')
      return found
    })
    expect(item.getAttribute('aria-disabled')).toBe('true')
    document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await vi.waitFor(() => {
      expect(document.body.querySelector('[role="menuitem"]')).toBeNull()
    })
    await chooseMenuItem(wrapper, 'Thao tác · Váy', 'Di chuyển lên')
    expect(order()).toEqual(['a', 'a1', 'c', 'b'])
    expect(patches()).toHaveLength(1)
  })

  it('offers only the moves that apply to the row', async () => {
    const { wrapper } = await setup()
    const labels = async (name: string) => {
      const button = wrapper.get(`button[aria-label="Thao tác · ${name}"]`)
      await button.trigger('keydown', { key: 'Enter' })
      const items = await vi.waitFor(() => {
        const found = [...document.body.querySelectorAll('[role="menuitem"]')].map((el) => el.textContent.trim())
        expect(found.length).toBeGreaterThan(0)
        return found
      })
      document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
      await vi.waitFor(() => {
        expect(document.body.querySelector('[role="menuitem"]')).toBeNull()
      })
      return items
    }
    expect(await labels('Áo')).toEqual(['Di chuyển xuống'])
    expect(await labels('Linen')).toEqual(['Chuyển ra khỏi Áo'])
    expect(await labels('Váy')).toEqual(['Di chuyển lên', 'Chuyển vào Quần'])
  })

  it('hides the menu without the manage permission and while searching', async () => {
    const readOnly = await setup({ permissions: [] })
    expect(readOnly.wrapper.find('[data-action="row-actions"]').exists()).toBe(false)
    const { wrapper } = await setup()
    expect(wrapper.find('[data-action="row-actions"]').exists()).toBe(true)
    await wrapper.get('input[type="search"]').setValue('lin')
    expect(wrapper.find('[data-action="row-actions"]').exists()).toBe(false)
  })
})
