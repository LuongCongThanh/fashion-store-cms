<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

/**
 * Tab bộ lọc đã lưu (DESIGN.md): mỗi tab là link đổi URL, không phải `role="tab"`.
 * View dựng `to` bằng `useListState().filterLocation()`.
 */
defineProps<{
  /** Accessible name của nhóm tab. */
  label: string
  items: { key: string; label: string; to: RouteLocationRaw; current: boolean }[]
}>()
</script>

<template>
  <nav :aria-label="label" class="flex overflow-x-auto overflow-y-hidden border-b border-default">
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
