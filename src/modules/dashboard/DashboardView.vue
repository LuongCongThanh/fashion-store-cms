<script setup lang="ts">
import { computed, defineAsyncComponent, onMounted, ref } from 'vue'

import { useT } from '@i18n/i18n'
import { useAuth } from '@modules/auth/lib/composables/useAuth'
import { useDashboardQuery } from '@modules/dashboard/lib/api/dashboard.pending-api'
import DashboardList from '@modules/dashboard/lib/components/DashboardList.vue'
import StatCard from '@modules/dashboard/lib/components/StatCard.vue'
import EmptyState from '@shared/components/feedback/EmptyState.vue'
import ErrorState from '@shared/components/feedback/ErrorState.vue'
import LoadingState from '@shared/components/feedback/LoadingState.vue'
import PageHeader from '@shared/components/page/PageHeader.vue'
import { useNotify } from '@shared/composables/useNotify'

import type { MessageKey } from '@i18n/i18n'
import type { DashboardWidget } from '@modules/dashboard/lib/types/dashboard.types'
const { t } = useT()
const { can, ensureUser } = useAuth()
const notify = useNotify()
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
const RevenueChart = defineAsyncComponent(() => import('@modules/dashboard/lib/components/RevenueChart.vue'))
const OrderChart = defineAsyncComponent(() => import('@modules/dashboard/lib/components/OrderChart.vue'))
const definitions: DashboardWidget[] = [
  { key: 'revenue', title: 'dashboard.revenue', kind: 'stat', permission: 'order:read', format: 'money' },
  { key: 'orders', title: 'nav.orders', kind: 'stat', permission: 'order:read' },
  { key: 'customers', title: 'dashboard.customers', kind: 'stat', permission: 'customer:read' },
  { key: 'products', title: 'dashboard.products', kind: 'stat', permission: 'CATALOG_PRODUCT_VIEW' },
  {
    key: 'revenue-chart',
    title: 'dashboard.revenueChart',
    kind: 'chart',
    permission: 'order:read',
  },
  { key: 'order-chart', title: 'dashboard.orderChart', kind: 'chart', permission: 'order:read' },
  {
    key: 'recent-orders',
    title: 'dashboard.recentOrders',
    kind: 'list',
    permission: 'order:read',
    format: 'money',
    link: (item) => `/orders/${encodeURIComponent(item.id)}`,
  },
  {
    key: 'top-products',
    title: 'dashboard.topProducts',
    kind: 'list',
    // Bán chạy cần Đơn hàng (Tier 2); tới đó vẫn chờ quyền thật.
    permission: 'order:read',
    link: (item) => `/products/${encodeURIComponent(item.id)}`,
  },
  {
    key: 'low-stock',
    title: 'dashboard.lowStock',
    kind: 'list',
    permission: 'inventory:read',
    link: (item) => `/inventory?search=${encodeURIComponent(item.label)}`,
  },
]
const widgets = computed(() => definitions.filter((widget) => can(widget.permission)))
const results = useDashboardQuery(widgets)
const cards = computed(() => widgets.value.map((widget, index) => ({ ...widget, result: results.value[index] })))
</script>

<template>
  <div class="space-y-6">
    <PageHeader :title="t('nav.dashboard')" />
    <LoadingState v-if="loadingUser" />
    <EmptyState v-else-if="!cards.length" :title="t('common.empty')" />
    <div v-else class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <section
        v-for="card in cards"
        :key="card.key"
        :data-widget="card.key"
        class="space-y-4 rounded-lg border border-default bg-default p-5"
      >
        <h2 class="text-base font-semibold">{{ t(card.title as MessageKey) }}</h2>
        <LoadingState v-if="card.result?.isPending" />
        <ErrorState v-else-if="card.result?.isError" :error="card.result.error" @retry="card.result.refetch()" />
        <StatCard
          v-else-if="card.kind === 'stat' && card.result?.data?.value !== undefined"
          :value="card.result.data.value"
          :format="card.format ?? 'number'"
        />
        <component
          :is="card.key === 'revenue-chart' ? RevenueChart : OrderChart"
          v-else-if="card.kind === 'chart' && card.result?.data?.points?.length"
          :points="card.result.data.points"
          :title="t(card.title as MessageKey)"
        />
        <DashboardList
          v-else-if="card.link && card.result?.data?.items?.length"
          :items="card.result.data.items"
          :format="card.format ?? 'number'"
          :linkTo="card.link"
        />
        <EmptyState v-else :title="t('common.empty')" />
      </section>
    </div>
  </div>
</template>
