<script setup lang="ts">
import { useResizeObserver } from '@vueuse/core'
import { onMounted, shallowRef, useTemplateRef, watch } from 'vue'

import type { RouteLocationRaw } from 'vue-router'

/**
 * Tab bộ lọc đã lưu (DESIGN.md): mỗi tab là link đổi URL, không phải `role="tab"`.
 * View dựng `to` bằng `useListState().filterLocation()`.
 */
const props = defineProps<{
  /** Accessible name của nhóm tab. */
  label: string
  items: { key: string; label: string; to: RouteLocationRaw; current: boolean }[]
}>()

const nav = useTemplateRef<HTMLElement>('nav')
/** Đưa tab đang chọn vào khung khi nhóm tab phải cuộn (DESIGN.md). Chỉ cuộn khung này, không dùng `scrollIntoView` vì nó cuộn cả trang. */
function revealCurrent() {
  const tab = nav.value?.querySelector('[aria-current="page"]')?.getBoundingClientRect()
  if (!nav.value || !tab) return
  const frame = nav.value.getBoundingClientRect()
  if (tab.left < frame.left) nav.value.scrollLeft += tab.left - frame.left
  else if (tab.right > frame.right) nav.value.scrollLeft += tab.right - frame.right
}
watch(() => props.items.find((item) => item.current)?.key, revealCurrent, { flush: 'post' })
// Font tải xong, đổi ngôn ngữ hay xoay màn hình làm khung và tab đổi độ rộng sau khi đã cuộn.
const resizing = shallowRef<HTMLElement[]>([])
onMounted(() => {
  if (nav.value) resizing.value = [nav.value, ...nav.value.querySelectorAll('a')]
})
useResizeObserver(resizing, revealCurrent)
</script>

<template>
  <nav ref="nav" :aria-label="label" class="flex overflow-x-auto overflow-y-hidden border-b border-default">
    <!-- RouterLink bỏ qua query khi so route hiện tại, nên tự nó gắn aria-current cho mọi tab: luôn truyền giá trị, kể cả undefined.
         Focus ring vẽ ở span bên trong vì khung cuộn cắt phần ring nằm ngoài link. -->
    <RouterLink
      v-for="item in items"
      :key="item.key"
      :to="item.to"
      :aria-current="item.current ? 'page' : undefined"
      class="group shrink-0 border-b-2 p-1 text-sm whitespace-nowrap transition-colors duration-150 focus-visible:outline-none motion-reduce:transition-none"
      :class="
        item.current
          ? 'border-primary font-medium text-highlighted'
          : 'border-transparent text-muted hover:text-highlighted'
      "
    >
      <span
        class="block rounded-md px-2 py-1.5 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-primary sm:px-3"
        >{{ item.label }}</span
      >
    </RouterLink>
  </nav>
</template>
