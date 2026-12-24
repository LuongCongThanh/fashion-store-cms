<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'
import { computed } from 'vue'

import { useT } from '@i18n/i18n'
import ProductStatusBadge from '@modules/products/lib/components/common/ProductStatusBadge.vue'
import ErrorState from '@shared/components/feedback/ErrorState.vue'
import TableLink from '@shared/components/table/TableLink.vue'
import { useFormat } from '@shared/formatting/format'

import type { ProductDetail, ProductListItem } from '@modules/products/lib/api/products.api'

const props = defineProps<{
  category?: string
  item: ProductListItem
  open: boolean
  detail?: ProductDetail
  error?: unknown
  loading: boolean
}>()
const emit = defineEmits<{ toggle: []; retry: [] }>()
const { t } = useT()
const format = useFormat()

/** Chữ viết tắt cho ảnh giả: chữ đầu của hai từ đầu trong tên Sản phẩm. */
const initials = computed(() =>
  props.item.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => Array.from(word)[0] ?? '')
    .join('')
    .toLocaleUpperCase('vi'),
)
const images = computed(() => {
  const byColor = new Map<string | null, string>()
  for (const image of props.detail?.images ?? []) {
    if (image.url && (image.isPrimary || !byColor.has(image.colorId))) byColor.set(image.colorId, image.url)
  }
  return byColor
})
</script>

<template>
  <div class="max-sm:w-[calc(100vw-10rem)]">
    <div class="flex items-center gap-2">
      <UButton
        :icon="open ? 'i-lucide-chevron-down' : 'i-lucide-chevron-right'"
        :loading="open && loading"
        :aria-expanded="open"
        :aria-label="t('catalog.details') + ' · ' + item.name"
        :title="t('catalog.details')"
        color="neutral"
        variant="ghost"
        size="xs"
        @click="emit('toggle')"
      />
      <TableLink :to="'/products/' + encodeURIComponent(item.id) + '/edit'" :label="item.name" />
    </div>
    <div class="mt-1 flex items-center gap-2 pl-8 sm:hidden">
      <ProductStatusBadge :status="item.status" /><span class="truncate text-xs text-muted" :title="category">{{
        category
      }}</span>
    </div>
    <div v-if="open" class="mt-2 max-h-64 overflow-auto rounded-md bg-muted px-3 text-xs">
      <ErrorState v-if="error" :error="error" @retry="emit('retry')" />
      <template v-else-if="detail">
        <p v-if="!detail.variants.length" class="py-2 text-muted">{{ t('products.noVariants') }}</p>
        <div v-for="variant in detail.variants" :key="variant.id" class="flex flex-wrap items-center gap-3 py-2">
          <img
            v-if="images.has(variant.color.id)"
            :src="images.get(variant.color.id)"
            :alt="variant.color.name"
            loading="lazy"
            class="size-10 rounded object-cover"
          />
          <span
            v-else
            aria-hidden="true"
            class="flex size-10 shrink-0 items-center justify-center rounded border border-dashed border-accented bg-elevated font-medium text-dimmed"
            >{{ initials }}</span
          >
          <div class="min-w-0 grow wrap-anywhere whitespace-normal">
            <div class="font-mono">{{ variant.sku }}</div>
            <div class="text-muted">
              {{ variant.color.name }} · {{ variant.size.code }} · {{ t(`products.status.${variant.status}`) }}
            </div>
          </div>
          <span class="font-medium tabular-nums">{{ format.money(variant.price) }}</span>
        </div>
      </template>
    </div>
  </div>
</template>
