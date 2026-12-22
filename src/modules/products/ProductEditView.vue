<script setup lang="ts">
import UAlert from '@nuxt/ui/components/Alert.vue'
import UButton from '@nuxt/ui/components/Button.vue'
import UTabs from '@nuxt/ui/components/Tabs.vue'
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import type { LocationQuery } from 'vue-router'

import { useT } from '@i18n/i18n'
import ProductInfoForm from '@modules/products/lib/components/common/ProductInfoForm.vue'
import ProductStatusBadge from '@modules/products/lib/components/common/ProductStatusBadge.vue'
import ProductImages from '@modules/products/lib/components/ProductImages.vue'
import ProductSalePrices from '@modules/products/lib/components/ProductSalePrices.vue'
import ProductVariants from '@modules/products/lib/components/ProductVariants.vue'
import { useProductEditor } from '@modules/products/lib/composables/useProductEditor'
import { useProductImages } from '@modules/products/lib/composables/useProductImages'
import { useProductSalePrices } from '@modules/products/lib/composables/useProductSalePrices'
import { useProductVariants } from '@modules/products/lib/composables/useProductVariants'
import ErrorState from '@shared/components/feedback/ErrorState.vue'
import LoadingState from '@shared/components/feedback/LoadingState.vue'
import FormSection from '@shared/components/form/FormSection.vue'
import PageHeader from '@shared/components/page/PageHeader.vue'

const editor = useProductEditor()
const variants = useProductVariants(editor.id, editor.query.data)
const images = useProductImages(editor.id, editor.query.data)
const sales = useProductSalePrices(editor.id, editor.query.data)
const { t } = useT()
const route = useRoute()
const router = useRouter()
const tabs = computed(() => [
  { value: 'info', label: t('catalog.general'), icon: 'i-lucide-file-text' },
  { value: 'variants', label: t('products.variants'), icon: 'i-lucide-layers' },
  { value: 'images', label: t('products.images'), icon: 'i-lucide-image' },
  ...(sales.canView.value ? [{ value: 'sale', label: t('salePrices.title'), icon: 'i-lucide-tag' }] : []),
])
// Tab đang mở nằm trên URL (`?tab=`): giá trị lạ, hoặc `sale` khi không có quyền xem Giá khuyến mãi, về tab info.
const tab = computed({
  get: () => tabs.value.find((item) => item.value === route.query.tab)?.value ?? 'info',
  set: (value: string | number) => {
    const query: LocationQuery = { ...route.query, tab: String(value) }
    if (value === 'info') delete query.tab
    void router.replace({ query })
  },
})
</script>

<template>
  <div class="space-y-6">
    <PageHeader
      class="flex-wrap [&_h1]:wrap-anywhere [&>div]:min-w-0"
      :title="editor.query.data.value?.name ?? t('dashboard.products')"
    >
      <template v-if="editor.query.data.value" #actions
        ><div class="flex items-center gap-3">
          <ProductStatusBadge :status="editor.query.data.value.status" data-testid="product-status" />
          <template v-if="editor.canWrite.value">
            <UButton
              v-if="editor.query.data.value.status === 'DRAFT'"
              icon="i-lucide-rocket"
              :disabled="!editor.hasActiveVariant.value"
              :loading="editor.status.isPending.value"
              data-action="publish"
              @click="editor.publish"
              >{{ t('products.publish') }}</UButton
            >
            <UButton
              v-if="editor.query.data.value.status === 'ACTIVE'"
              color="neutral"
              variant="outline"
              icon="i-lucide-archive"
              :loading="editor.status.isPending.value"
              data-action="archive"
              @click="editor.archive"
              >{{ t('products.archive') }}</UButton
            >
            <UButton
              v-if="editor.query.data.value.status === 'ARCHIVED'"
              icon="i-lucide-archive-restore"
              :loading="editor.unarchive.isPending.value"
              data-action="unarchive"
              @click="editor.restore"
              >{{ t('products.unarchive') }}</UButton
            >
          </template>
        </div></template
      >
    </PageHeader>
    <LoadingState v-if="editor.query.isPending.value" />
    <ErrorState
      v-else-if="editor.query.isError.value"
      :error="editor.query.error.value"
      @retry="editor.query.refetch()"
    />
    <template v-else-if="editor.query.data.value">
      <UAlert
        v-if="editor.canWrite.value && editor.query.data.value.status === 'DRAFT' && !editor.hasActiveVariant.value"
        color="info"
        variant="subtle"
        icon="i-lucide-info"
        :title="t('products.publishNeedsVariant')"
      />
      <UTabs
        v-model="tab"
        :items="tabs"
        :content="false"
        variant="link"
        :ui="{
          list: 'w-full justify-start overflow-x-auto overflow-y-hidden',
          indicator: 'bottom-0',
          trigger: 'flex-none',
        }"
      />
      <ProductInfoForm
        v-show="tab === 'info'"
        v-model="editor.model.value"
        :errors="editor.errors.value"
        :pending="editor.update.isPending.value"
        :categories="editor.categories.data.value ?? []"
        :readOnly="!editor.canWrite.value"
        :slug="editor.query.data.value.slug"
        @submit="editor.save"
        @cancel="editor.back"
      />
      <FormSection
        v-show="tab === 'variants'"
        :title="t('products.variants')"
        :description="t('products.variantsHint')"
      >
        <ProductVariants
          :variants="editor.query.data.value.variants"
          :sizes="variants.selectableSizes.value"
          :colors="variants.selectableColors.value"
          :draft="variants.draft"
          :errors="variants.errors.value"
          :prices="variants.prices"
          :priceErrors="variants.priceErrors.value"
          :canWrite="editor.canWrite.value"
          :adding="variants.create.isPending.value"
          :updating="variants.update.isPending.value"
          @draft="(key, value) => Object.assign(variants.draft, { [key]: value })"
          @sku="variants.setSku"
          @add="variants.add"
          @price="(variantId, value) => (variants.prices[variantId] = value)"
          @savePrice="variants.savePrice"
          @archive="variants.setArchived"
        />
      </FormSection>
      <FormSection
        v-show="tab === 'sale'"
        v-if="sales.canView.value"
        :title="t('salePrices.title')"
        :description="t('salePrices.hint')"
      >
        <ProductSalePrices
          :rows="sales.rows.value"
          :variants="sales.activeVariants.value"
          :form="sales.form"
          :errors="sales.errors.value"
          :editing="sales.editing.value"
          :editError="sales.editError.value"
          :canWrite="sales.canWrite.value"
          :creating="sales.create.isPending.value"
          :updating="sales.update.isPending.value"
          @form="(key, value) => Object.assign(sales.form, { [key]: value })"
          @submit="sales.submit"
          @edit="sales.startEdit"
          @editField="(key, value) => sales.editing.value && Object.assign(sales.editing.value, { [key]: value })"
          @saveEdit="sales.saveEdit"
          @cancelEdit="sales.cancelEdit"
          @endNow="sales.endNow"
          @remove="sales.removeUpcoming"
        />
      </FormSection>
      <FormSection v-show="tab === 'images'" :title="t('products.images')" :description="t('products.imagesHint')">
        <ProductImages
          :galleries="images.galleries.value"
          :canWrite="editor.canWrite.value"
          :busy="images.busy.value"
          :uploadState="images.state"
          @select="images.select"
          @cancel="images.cancel"
          @retry="images.retry"
          @primary="images.makePrimary"
          @remove="images.remove"
        />
      </FormSection>
    </template>
  </div>
</template>
