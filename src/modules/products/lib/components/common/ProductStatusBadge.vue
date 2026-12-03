<script setup lang="ts">
import { useT } from '@i18n/i18n'
import StatusBadge from '@shared/components/feedback/StatusBadge.vue'

import type { ProductStatus } from '@integrations/backend/endpoints/products.api'
defineProps<{ status: ProductStatus }>()
const { t } = useT()
const colors = { DRAFT: 'neutral', ACTIVE: 'success', ARCHIVED: 'warning' } as const
</script>

<template>
  <StatusBadge :color="colors[status]" :label="t(`products.status.${status}`)" />
</template>
