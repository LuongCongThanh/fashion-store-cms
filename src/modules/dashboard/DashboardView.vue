<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'
import { computed, onMounted, ref } from 'vue'

import { useT } from '@i18n/i18n'
import { useAuth } from '@modules/auth/lib/composables/useAuth'
import { useDashboardQuery } from '@modules/dashboard/lib/api/dashboard.pending-api'
import BarChart from '@modules/dashboard/lib/components/BarChart.vue'
import DashboardQueue from '@modules/dashboard/lib/components/DashboardQueue.vue'
import DashboardWidget from '@modules/dashboard/lib/components/DashboardWidget.vue'
import LowStockList from '@modules/dashboard/lib/components/LowStockList.vue'
import RecentOrders from '@modules/dashboard/lib/components/RecentOrders.vue'
import StatCard from '@modules/dashboard/lib/components/StatCard.vue'
import { useDashboardLists } from '@modules/dashboard/lib/composables/useDashboardLists'
import { useDashboardQueue } from '@modules/dashboard/lib/composables/useDashboardQueue'
import OrderStatusBadge from '@modules/orders/lib/components/common/OrderStatusBadge.vue'
import EmptyState from '@shared/components/feedback/EmptyState.vue'
import LoadingState from '@shared/components/feedback/LoadingState.vue'
import PageHeader from '@shared/components/page/PageHeader.vue'
import { useNotify } from '@shared/composables/useNotify'
import { useFormat } from '@shared/formatting/format'

import type { MessageKey } from '@i18n/i18n'
import type { DashboardWidget as Widget } from '@modules/dashboard/lib/types/dashboard.types'

/**
 * Archetype Dashboard (DESIGN.md): header + một câu tóm tắt → hàng "Cần xử lý" → KPI hero + chart (2 cột) cạnh
 * 3 KPI phụ → đơn gần đây (2 cột) + sắp hết hàng. Widget và ô thiếu quyền không hiện, không gửi request.
 */
const { t, tn } = useT()
const { can, ensureUser } = useAuth()
const notify = useNotify()
const formatter = useFormat()
const loadingUser = ref(true)
onMounted(async () => {
  try {
    await ensureUser()
  } catch (error) {
    notify.error(error)
  } finally {
    loadingUser.value = false
  }
})
const definitions: Widget[] = [
  { key: 'revenue', title: 'dashboard.revenue7d', kind: 'stat', permission: 'order:read', format: 'money' },
  { key: 'revenue-chart', title: 'dashboard.revenue7d', kind: 'chart', permission: 'order:read', format: 'money' },
  { key: 'orders', title: 'nav.orders', kind: 'stat', permission: 'order:read' },
  { key: 'customers', title: 'dashboard.customers', kind: 'stat', permission: 'customer:read' },
  { key: 'products', title: 'dashboard.products', kind: 'stat', permission: 'CATALOG_PRODUCT_VIEW' },
]
const widgets = computed(() => definitions.filter((widget) => can(widget.permission)))
const results = useDashboardQuery(widgets)
const cards = computed(() =>
  Object.fromEntries(widgets.value.map((widget, index) => [widget.key, { ...widget, result: results.value[index] }])),
)
const hero = computed(() => cards.value.revenue)
const heroChart = computed(() => cards.value['revenue-chart'])
const secondary = computed(() =>
  ['orders', 'customers', 'products'].flatMap((key) => (cards.value[key] ? [cards.value[key]] : [])),
)
function retryHero() {
  if (hero.value?.result?.isError) void hero.value.result.refetch()
  if (heroChart.value?.result?.isError) void heroChart.value.result.refetch()
}

const { recentOrders, lowStock } = useDashboardLists()

const queue = useDashboardQueue()
const summary = computed(() => {
  const total = queue.settledTotal.value
  if (total === undefined) return ''
  return total === 0 ? t('dashboard.summaryNone') : tn('dashboard.summary', total, { n: formatter.number(total) })
})
const nothingVisible = computed(
  () => !widgets.value.length && !queue.tiles.value.length && !recentOrders.visible.value && !lowStock.visible.value,
)
</script>

<template>
  <div>
    <PageHeader :title="t('nav.dashboard')">
      <template v-if="summary" #description>
        <p data-summary class="mt-1 text-base text-muted">{{ summary }}</p>
      </template>
    </PageHeader>
    <LoadingState v-if="loadingUser" />
    <EmptyState v-else-if="nothingVisible" :title="t('common.empty')" />
    <div v-else class="space-y-6">
      <DashboardQueue v-if="queue.tiles.value.length" :tiles="queue.tiles.value" />

      <div v-if="hero || secondary.length" class="grid gap-4 lg:grid-cols-3">
        <DashboardWidget
          v-if="hero"
          data-widget="revenue"
          class="lg:col-span-2"
          :title="t(hero.title as MessageKey)"
          :pending="hero.result?.isPending || heroChart?.result?.isPending"
          :error="hero.result?.error ?? heroChart?.result?.error"
          :empty="hero.result?.data?.value === undefined"
          @retry="retryHero"
        >
          <StatCard
            :value="hero.result?.data?.value ?? 0"
            :delta="hero.result?.data?.delta"
            format="money"
            size="hero"
          />
          <BarChart
            v-if="heroChart?.result?.data?.points?.length"
            :points="heroChart.result.data.points"
            :title="t(hero.title as MessageKey)"
            format="money"
          />
          <EmptyState v-else :title="t('common.empty')" />
        </DashboardWidget>
        <div v-if="secondary.length" class="grid content-start gap-4">
          <DashboardWidget
            v-for="card in secondary"
            :key="card.key"
            :data-widget="card.key"
            :title="t(card.title as MessageKey)"
            :pending="card.result?.isPending"
            :error="card.result?.error"
            :empty="card.result?.data?.value === undefined"
            @retry="card.result?.refetch()"
          >
            <StatCard
              :value="card.result?.data?.value ?? 0"
              :delta="card.result?.data?.delta"
              :format="card.format ?? 'number'"
            />
          </DashboardWidget>
        </div>
      </div>

      <div v-if="recentOrders.visible.value || lowStock.visible.value" class="grid gap-4 lg:grid-cols-3">
        <DashboardWidget
          v-if="recentOrders.visible.value"
          data-widget="recent-orders"
          class="lg:col-span-2"
          :title="t('dashboard.recentOrders')"
          :pending="recentOrders.pending.value"
          :error="recentOrders.error.value"
          :empty="!recentOrders.items.value.length"
          @retry="recentOrders.retry"
        >
          <template #actions>
            <UButton to="/orders" variant="link" size="sm">{{ t('dashboard.viewAll') }}</UButton>
          </template>
          <RecentOrders :orders="recentOrders.items.value">
            <template #status="{ order }"><OrderStatusBadge :status="order.status" /></template>
          </RecentOrders>
        </DashboardWidget>
        <DashboardWidget
          v-if="lowStock.visible.value"
          data-widget="low-stock"
          :title="t('dashboard.lowStock')"
          :pending="lowStock.pending.value"
          :error="lowStock.error.value"
          :empty="!lowStock.items.value.length"
          @retry="lowStock.retry"
        >
          <LowStockList :items="lowStock.items.value" />
        </DashboardWidget>
      </div>
    </div>
  </div>
</template>
