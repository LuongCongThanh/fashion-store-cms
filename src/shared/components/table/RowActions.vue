<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'
import UDropdownMenu from '@nuxt/ui/components/DropdownMenu.vue'
import { computed } from 'vue'

import { useT } from '@i18n/i18n'
const props = defineProps<{
  actions: { id: string; label: string; allowed: boolean }[]
  label?: string
  /** Khoá các mục trong menu, ví dụ khi thao tác trước đang lưu. Nút vẫn bật để không mất focus. */
  disabled?: boolean
}>()
const emit = defineEmits<{ action: [id: string] }>()
const { t } = useT()
const items = computed(() =>
  props.actions
    .filter((action) => action.allowed)
    .map((action) => ({
      label: action.label,
      disabled: props.disabled,
      onSelect: () => {
        emit('action', action.id)
      },
    })),
)
</script>

<template>
  <UDropdownMenu v-if="items.length" :items="items" :content="{ align: 'end' }"
    ><UButton
      data-action="row-actions"
      icon="i-lucide-ellipsis"
      :aria-label="label ?? t('common.actions')"
      variant="ghost"
      color="neutral"
      size="sm"
      class="cursor-pointer"
  /></UDropdownMenu>
</template>
