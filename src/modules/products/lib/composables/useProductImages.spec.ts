import { flushPromises } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'

import { renderWithPlugins } from '@testing/render'

import type { ProductImage } from '@modules/products/lib/api/products.api'

import { useProductImages } from './useProductImages'

const IMAGE = { id: 'img-1' } as ProductImage

function renderImages() {
  let images!: ReturnType<typeof useProductImages>
  const Host = defineComponent({
    setup() {
      images = useProductImages('p-1', undefined)
      return () => h('span')
    },
  })
  const result = renderWithPlugins(Host)
  return { ...result, images: () => images }
}

// Đặt ảnh chính là mutation global: MutationCache đã toast, composable không toast thêm (§O.4).
describe('useProductImages', () => {
  it('reports a failed "make primary" once, through the global mutation toast', async () => {
    const { http, notifier, images } = renderImages()
    http.onPatch(/\/admin\/products\/p-1\/images\/img-1$/).reply(500, {})

    images().makePrimary(IMAGE)
    await flushPromises()

    expect(notifier.error).toHaveBeenCalledTimes(1)
  })
})
