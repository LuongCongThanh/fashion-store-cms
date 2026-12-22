<script setup lang="ts">
import UIcon from '@nuxt/ui/components/Icon.vue'
import { computed } from 'vue'

import { useT } from '@i18n/i18n'
import { PASSWORD_RULES } from '@modules/auth/lib/schemas/profile.schema'

/**
 * Danh sách điều kiện BR-AUTH-03 cập nhật khi gõ. Đạt / chưa đạt phân biệt bằng hình icon và chữ ẩn cho
 * screen reader, không chỉ bằng màu (DESIGN.md: không dùng `text-success` cho chữ).
 */
const props = defineProps<{ password: string }>()

const { t } = useT()
const rules = computed(() =>
  PASSWORD_RULES.map((rule) => ({ id: rule.id, label: t(rule.message), met: rule.test(props.password) })),
)
</script>

<template>
  <ul class="space-y-1 text-sm" :aria-label="t('auth.setPassword.requirementsLabel')">
    <li
      v-for="rule in rules"
      :key="rule.id"
      :data-met="rule.met"
      class="flex items-center gap-2"
      :class="rule.met ? 'text-default' : 'text-muted'"
    >
      <UIcon
        :name="rule.met ? 'i-lucide-circle-check' : 'i-lucide-circle'"
        class="size-4 shrink-0"
        aria-hidden="true"
      />
      <span>{{ rule.label }}</span>
      <span class="sr-only">{{
        rule.met ? t('auth.setPassword.requirementMet') : t('auth.setPassword.requirementUnmet')
      }}</span>
    </li>
  </ul>
</template>
