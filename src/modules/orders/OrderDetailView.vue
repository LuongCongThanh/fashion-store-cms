<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'
import { useRoute } from 'vue-router'

import { useT } from '@i18n/i18n'
import { useOrderQuery } from '@modules/orders/lib/api/orders.pending-api'
import OrderStatusBadge from '@modules/orders/lib/components/common/OrderStatusBadge.vue'
import PaymentStatusBadge from '@modules/orders/lib/components/common/PaymentStatusBadge.vue'
import OrderCustomerInfo from '@modules/orders/lib/components/OrderCustomerInfo.vue'
import OrderItems from '@modules/orders/lib/components/OrderItems.vue'
import OrderPaymentInfo from '@modules/orders/lib/components/OrderPaymentInfo.vue'
import OrderProgress from '@modules/orders/lib/components/OrderProgress.vue'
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
    <!-- div, không phải header: ngoài <main> thì header thành landmark banner của cả trang. -->
    <div data-detail-header>
      <UButton
        :to="{ name: 'orders.list' }"
        variant="link"
        color="neutral"
        icon="i-lucide-arrow-left"
        :label="t('orders.backToList')"
        class="mb-2 px-0"
      />
      <PageHeader :title="query.data.value.number">
        <template #actions>
          <!-- Nút hành động tiếp theo và menu Huỷ chỉ render từ allowedActions do API trả (C8); contract chưa có (AC02 blocked). -->
        </template>
      </PageHeader>
      <div class="-mt-4 flex flex-wrap gap-3">
        <OrderStatusBadge :status="query.data.value.status" />
        <PaymentStatusBadge :status="query.data.value.paymentStatus" />
      </div>
    </div>
    <OrderProgress :status="query.data.value.status" />
    <div class="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <div class="min-w-0 space-y-6">
        <FormSection :title="t('dashboard.products')">
          <OrderItems :items="query.data.value.items" />
        </FormSection>
        <FormSection :title="t('orders.total')">
          <OrderSummary :order="query.data.value" />
        </FormSection>
      </div>
      <aside class="min-w-0 space-y-6 lg:sticky lg:top-4 lg:self-start">
        <FormSection :title="t('dashboard.customers')">
          <OrderCustomerInfo :customer="query.data.value.customer" />
        </FormSection>
        <FormSection :title="t('orders.shipping')">
          <OrderShippingInfo :shipping="query.data.value.shipping" />
        </FormSection>
        <FormSection :title="t('orders.payment')">
          <OrderPaymentInfo :payment="query.data.value.payment" />
        </FormSection>
        <FormSection :title="t('orders.timeline')">
          <OrderTimeline :events="query.data.value.timeline" />
        </FormSection>
      </aside>
    </div>
  </div>
</template>
