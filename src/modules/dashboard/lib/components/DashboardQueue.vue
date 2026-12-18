<script setup lang="ts">
import UBadge from '@nuxt/ui/components/Badge.vue'
import UButton from '@nuxt/ui/components/Button.vue'
import UIcon from '@nuxt/ui/components/Icon.vue'
import USkeleton from '@nuxt/ui/components/Skeleton.vue'
import { useId } from 'vue'

import { useT } from '@i18n/i18n'

import type { QueueTile } from '@modules/dashboard/lib/types/dashboard.types'

/**
 * Hàng "Cần xử lý" (DESIGN.md): mỗi ô là link tới list đã lọc, gồm nhãn, badge `soft` đếm và mũi tên; nhãn xuống dòng, không cắt.
 * Ô đếm lỗi không còn là link: hiện nút thử lại (không lồng button trong link).
 */
defineProps<{ tiles: QueueTile[] }>()
const { t } = useT()
const headingId = useId()
const tileClass = 'flex items-center justify-between gap-3 rounded-lg border border-default bg-default px-4 py-3'
</script>

<template>
  <section :aria-labelledby="headingId">
    <h2 :id="headingId" class="mb-2 text-xs font-semibold tracking-wider text-muted uppercase">
      {{ t('dashboard.queue.title') }}
    </h2>
    <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <template v-for="tile in tiles" :key="tile.key">
        <div v-if="tile.error" :data-queue="tile.key" :class="tileClass">
          <span class="min-w-0 text-sm leading-snug">{{ tile.label }}</span>
          <UButton
            data-action="retry"
            color="neutral"
            variant="ghost"
            size="sm"
            icon="i-lucide-rotate-cw"
            :aria-label="t('dashboard.queue.retry', { label: tile.label })"
            @click="tile.retry()"
          />
        </div>
        <RouterLink
          v-else
          :data-queue="tile.key"
          :to="tile.to"
          :class="[
            tileClass,
            'group hover:border-primary focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
          ]"
        >
          <span class="min-w-0 text-sm leading-snug">{{ tile.label }}</span>
          <span class="flex shrink-0 items-center gap-2">
            <span v-if="tile.pending" role="status" :aria-label="t('common.loading')">
              <USkeleton class="h-6 w-8" />
            </span>
            <UBadge v-else data-count :color="tile.color" variant="soft" size="lg" class="tabular-nums">
              {{ tile.count }}
            </UBadge>
            <UIcon
              data-chevron
              name="i-lucide-chevron-right"
              class="size-4 text-muted group-hover:text-primary"
              aria-hidden="true"
            />
          </span>
        </RouterLink>
      </template>
    </div>
  </section>
</template>
