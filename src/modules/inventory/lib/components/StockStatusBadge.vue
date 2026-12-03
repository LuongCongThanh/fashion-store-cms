<script setup lang="ts">
import { useT } from '@i18n/i18n'
import StatusBadge from '@shared/components/feedback/StatusBadge.vue'

import type { InventoryItem } from '@modules/inventory/lib/types/inventory.types'
defineProps<{ status: InventoryItem['status'] }>()
const { t } = useT()
const colors = { 'in-stock': 'success', 'low-stock': 'warning', 'out-of-stock': 'error' } as const
</script>

<template>
  <StatusBadge :label="t(`inventory.status.${status}`)" :color="colors[status]" />
</template>
