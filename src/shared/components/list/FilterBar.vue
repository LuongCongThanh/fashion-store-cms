<template>
  <!-- DESIGN.md mục Thanh lọc: dưới `sm` mỗi control một dòng, từ `sm` một dòng và cuộn trong thanh. -->
  <div
    class="flex items-end gap-3 overflow-x-auto rounded-lg border border-default p-3 max-sm:flex-wrap max-sm:*:w-full"
  >
    <slot />
  </div>
</template>
