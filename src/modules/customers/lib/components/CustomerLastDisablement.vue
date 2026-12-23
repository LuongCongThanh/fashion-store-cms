<script setup lang="ts">
import { useT } from '@i18n/i18n'
import { useFormat } from '@shared/formatting/format'

import type { CustomerDisablement } from '@modules/customers/lib/api/customers.api'

/** Lần khoá gần nhất (US-1302 AC5): lý do, thời điểm, người khoá. Lý do có thể `null` với bản ghi cũ. */
defineProps<{ disablement: CustomerDisablement }>()
const { t } = useT()
const format = useFormat()
</script>

<template>
  <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
    <dt class="text-muted">{{ t('customers.reason') }}</dt>
    <dd class="break-words">{{ disablement.reason ?? t('customers.noReason') }}</dd>
    <dt class="text-muted">{{ t('customers.disabledAt') }}</dt>
    <dd class="tabular-nums">{{ format.dateTime(disablement.disabledAt) }}</dd>
    <dt class="text-muted">{{ t('customers.disabledBy') }}</dt>
    <dd class="break-all">{{ disablement.disabledBy }}</dd>
  </dl>
</template>
