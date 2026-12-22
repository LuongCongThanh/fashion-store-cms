<script setup lang="ts">
import { useT } from '@i18n/i18n'
import StatusBadge from '@shared/components/feedback/StatusBadge.vue'

import type { InvitationStatus } from '@modules/accounts/lib/api/accounts.api'

/** Trạng thái Lời mời mới nhất; Tài khoản chưa từng được mời (`null`) hiện "—". */
defineProps<{ status: InvitationStatus | null }>()
const { t } = useT()

const COLOR = { PENDING: 'warning', ACCEPTED: 'success', EXPIRED: 'neutral' } as const
</script>

<template>
  <StatusBadge v-if="status" :label="t(`internalAccounts.invitationStatus.${status}`)" :color="COLOR[status]" />
  <span v-else class="text-muted">—</span>
</template>
