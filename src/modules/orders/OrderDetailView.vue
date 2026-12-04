<script setup lang="ts">
import { useRoute } from 'vue-router'

import { useT } from '@i18n/i18n'
import { useOrderQuery } from '@modules/orders/lib/api/orders.pending-api'
import OrderStatusBadge from '@modules/orders/lib/components/common/OrderStatusBadge.vue'
import PaymentStatusBadge from '@modules/orders/lib/components/common/PaymentStatusBadge.vue'
import OrderCustomerInfo from '@modules/orders/lib/components/OrderCustomerInfo.vue'
import OrderItems from '@modules/orders/lib/components/OrderItems.vue'
import OrderPaymentInfo from '@modules/orders/lib/components/OrderPaymentInfo.vue'
import OrderShippingInfo from '@modules/orders/lib/components/OrderShippingInfo.vue'
import OrderSummary from '@modules/orders/lib/components/OrderSummary.vue'
import OrderTimeline from '@modules/orders/lib/components/OrderTimeline.vue'
import ErrorState from '@shared/components/feedback/ErrorState.vue'
import LoadingState from '@shared/components/feedback/LoadingState.vue'
import FormSection from '@shared/components/form/FormSection.vue'
import PageHeader from '@shared/components/page/PageHeader.vue'

const route = useRoute()
const { t } = useT()
const query = useOrderQuery(() => String(route.params.id))
</script>

<template>
  <LoadingState v-if="query.isPending.value" />
  <ErrorState v-else-if="query.isError.value" :error="query.error.value" @retry="query.refetch()" />
  <div v-else-if="query.data.value" class="space-y-6">
    <PageHeader :title="query.data.value.number" />
    <div class="flex gap-3">
      <OrderStatusBadge :status="query.data.value.status" />
      <PaymentStatusBadge :status="query.data.value.paymentStatus" />
    </div>
    <!-- Hành động trên đơn do API trả (allowedActions), nối ở Tier 1 (plan CMS C8). -->
    <div class="grid gap-4 md:grid-cols-3">
      <FormSection :title="t('dashboard.customers')">
        <OrderCustomerInfo :customer="query.data.value.customer" />
      </FormSection>
      <FormSection :title="t('orders.shipping')">
        <OrderShippingInfo :shipping="query.data.value.shipping" />
      </FormSection>
      <FormSection :title="t('orders.payment')">
        <OrderPaymentInfo :payment="query.data.value.payment" />
      </FormSection>
    </div>
    <FormSection :title="t('dashboard.products')">
      <OrderItems :items="query.data.value.items" />
    </FormSection>
    <FormSection :title="t('orders.total')">
      <OrderSummary :order="query.data.value" />
    </FormSection>
    <FormSection :title="t('orders.timeline')">
      <OrderTimeline :events="query.data.value.timeline" />
    </FormSection>
  </div>
</template>
