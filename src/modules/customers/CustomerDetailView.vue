<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import { useT } from '@i18n/i18n'
import { useAuth } from '@modules/auth/lib/composables/useAuth'
import CustomerLastDisablement from '@modules/customers/lib/components/CustomerLastDisablement.vue'
import CustomerLockDialog from '@modules/customers/lib/components/CustomerLockDialog.vue'
import CustomerOrderTable from '@modules/customers/lib/components/CustomerOrderTable.vue'
import CustomerProfile from '@modules/customers/lib/components/CustomerProfile.vue'
import CustomerStatusBadge from '@modules/customers/lib/components/CustomerStatusBadge.vue'
import { useCustomerAccountActions } from '@modules/customers/lib/composables/useCustomerAccountActions'
import { customerOrderListSchema } from '@modules/customers/lib/schemas/customerOrderList.schema'
import OrderStatusBadge from '@modules/orders/lib/components/common/OrderStatusBadge.vue'
import { useCustomerOrdersQuery } from '@modules/orders/lib/queries/useCustomerOrdersQuery'
import ErrorState from '@shared/components/feedback/ErrorState.vue'
import LoadingState from '@shared/components/feedback/LoadingState.vue'
import FormSection from '@shared/components/form/FormSection.vue'
import PageHeader from '@shared/components/page/PageHeader.vue'
import DataTablePagination from '@shared/components/table/DataTablePagination.vue'
import { useListState } from '@shared/composables/useListState'

const route = useRoute()
const { t } = useT()
const { can } = useAuth()
const id = computed(() => String(route.params.id ?? ''))
const actions = useCustomerAccountActions(id)
const query = actions.query
const canSeeOrders = computed(() => can('OPERATIONS_ORDER_VIEW'))
const { params: orderParams, setPage, setFilter } = useListState(customerOrderListSchema)
const orders = useCustomerOrdersQuery(id, orderParams, canSeeOrders)
</script>

<template>
  <LoadingState v-if="query.isPending.value" />
  <ErrorState v-else-if="query.isError.value" :error="query.error.value" @retry="query.refetch()" />
  <div v-else-if="actions.customer.value" class="space-y-6">
    <!-- div, không phải header: ngoài <main> thì header thành landmark banner của cả trang. -->
    <div data-detail-header>
      <UButton
        :to="{ name: 'customers.list' }"
        variant="link"
        color="neutral"
        icon="i-lucide-arrow-left"
        :label="t('common.back')"
        class="mb-2 px-0"
      />
      <PageHeader :title="actions.displayName.value">
        <template #actions>
          <UButton
            v-if="actions.action.value === 'lock'"
            color="error"
            variant="ghost"
            icon="i-lucide-lock"
            :label="t('customers.lock')"
            @click="actions.openLock()"
          />
          <UButton
            v-else-if="actions.action.value === 'unlock'"
            color="neutral"
            variant="outline"
            icon="i-lucide-lock-open"
            :label="t('customers.unlock')"
            :loading="actions.unlock.isPending.value"
            @click="actions.submitUnlock()"
          />
        </template>
      </PageHeader>
      <div class="-mt-4">
        <CustomerStatusBadge :status="actions.customer.value.status" />
      </div>
    </div>
    <!-- Không có quyền xem đơn thì không chừa cột chính trống: thông tin chiếm một cột. -->
    <div class="grid gap-6" :class="canSeeOrders ? 'lg:grid-cols-[1fr_22rem]' : 'max-w-xl'">
      <div v-if="canSeeOrders" class="min-w-0 space-y-6">
        <FormSection :title="t('customers.orders')">
          <CustomerOrderTable
            :data="orders.data.value?.data ?? []"
            :loading="orders.isPending.value"
            :error="orders.error.value"
            @retry="orders.refetch()"
          >
            <template #status="{ order }"><OrderStatusBadge :status="order.status" /></template>
          </CustomerOrderTable>
          <DataTablePagination
            v-if="!orders.isPending.value && !orders.isError.value && orders.data.value?.meta"
            :meta="orders.data.value.meta"
            @page="setPage"
            @pageSize="setFilter('pageSize', $event)"
          />
        </FormSection>
      </div>
      <aside class="min-w-0 space-y-6" :class="canSeeOrders && 'lg:sticky lg:top-4 lg:self-start'">
        <FormSection :title="t('customers.info')">
          <CustomerProfile :customer="actions.customer.value" />
        </FormSection>
        <FormSection
          v-if="actions.customer.value.lastDisablement"
          data-last-disablement
          :title="t('customers.lastDisablement')"
        >
          <CustomerLastDisablement :disablement="actions.customer.value.lastDisablement" />
        </FormSection>
      </aside>
    </div>
    <CustomerLockDialog
      :open="actions.lockOpen.value"
      :name="actions.displayName.value"
      :pending="actions.lock.isPending.value"
      :apiError="actions.lockReasonError.value"
      @close="actions.closeLock()"
      @submit="actions.submitLock($event)"
    />
  </div>
</template>
