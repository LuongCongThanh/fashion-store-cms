<script setup lang="ts">
import UFormField from '@nuxt/ui/components/FormField.vue'
import UInput from '@nuxt/ui/components/Input.vue'
import UInputNumber from '@nuxt/ui/components/InputNumber.vue'
import USelect from '@nuxt/ui/components/Select.vue'
import UTextarea from '@nuxt/ui/components/Textarea.vue'
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'

import { useT } from '@i18n/i18n'
import { PRODUCT_GENDERS } from '@modules/products/lib/types/product.types'
import FormActions from '@shared/components/form/FormActions.vue'
import FormErrorSummary from '@shared/components/form/FormErrorSummary.vue'
import FormSection from '@shared/components/form/FormSection.vue'
import { focusFirstError } from '@shared/form/focusFirstError'

import type { Category } from '@modules/categories/lib/api/categories.api'
import type { ProductGender } from '@modules/products/lib/api/products.api'
import type { ProductInfoInput } from '@modules/products/lib/schemas/product.schema'

const props = defineProps<{
  modelValue: ProductInfoInput
  errors: Record<string, string | undefined>
  pending: boolean
  categories: Category[]
  readOnly?: boolean
  slug?: string
}>()
const emit = defineEmits<{ 'update:modelValue': [value: ProductInfoInput]; submit: []; cancel: [] }>()
const { t } = useT()
const genderItems = computed(() => PRODUCT_GENDERS.map((value) => ({ label: t(`products.genders.${value}`), value })))
const categoryItems = computed(() => props.categories.map((category) => ({ label: category.name, value: category.id })))
// Thứ tự field trên form: summary liệt kê và focus lỗi đầu tiên theo thứ tự này.
const FIELDS = ['name', 'description', 'categoryId', 'weightGrams', 'gender'] as const
const fieldLabels = computed<Record<string, string>>(() => ({
  name: t('common.name'),
  description: t('products.description'),
  categoryId: t('products.category'),
  weightGrams: t('products.weightGrams'),
  gender: t('products.gender'),
}))
const formRef = useTemplateRef<HTMLFormElement>('form')
const summaryRef = useTemplateRef<InstanceType<typeof FormErrorSummary>>('summary')
// Summary chỉ hiện sau lần submit đầu; chờ focus cho tới khi lỗi của lần submit đó về (lỗi schema hoặc 422).
const submitted = ref(false)
const focusPending = ref(false)
const summaryErrors = computed(() => {
  if (!submitted.value) return []
  const known = FIELDS.filter((name) => props.errors[name]).map((name) => ({
    name,
    label: fieldLabels.value[name],
    message: props.errors[name] ?? '',
  }))
  const other = Object.entries(props.errors)
    .filter(([name, message]) => message && !(FIELDS as readonly string[]).includes(name))
    .map(([name, message]) => ({ name, message: message ?? '' }))
  return [...known, ...other]
})
watch(
  () => props.errors,
  async (errors) => {
    if (!focusPending.value || !Object.values(errors).some(Boolean)) return
    focusPending.value = false
    await nextTick()
    // Lỗi không thuộc field nào trên form (ví dụ `slug`) thì focus summary để người dùng vẫn nghe được lỗi.
    if (!focusFirstError(formRef.value, FIELDS, errors)) summaryRef.value?.focus()
  },
  { deep: true },
)
function onSubmit() {
  submitted.value = true
  focusPending.value = true
  emit('submit')
}
function update<K extends keyof ProductInfoInput>(key: K, value: ProductInfoInput[K]) {
  emit('update:modelValue', { ...props.modelValue, [key]: value })
}
</script>

<template>
  <form ref="form" class="space-y-6" @submit.prevent="onSubmit">
    <FormErrorSummary ref="summary" :errors="summaryErrors" />
    <div class="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <FormSection :title="t('products.info')">
        <UFormField :label="t('common.name')" name="name" :error="errors.name" :hint="slug ? `/${slug}` : undefined">
          <UInput
            name="name"
            :modelValue="modelValue.name"
            :disabled="readOnly"
            class="w-full"
            @update:modelValue="update('name', String($event ?? ''))"
          />
        </UFormField>
        <UFormField :label="t('products.description')" name="description" :error="errors.description">
          <UTextarea
            name="description"
            :modelValue="modelValue.description"
            :rows="7"
            autoresize
            :maxlength="5000"
            :disabled="readOnly"
            class="w-full"
            @update:modelValue="update('description', String($event ?? ''))"
          />
        </UFormField> </FormSection
      ><FormSection :title="t('catalog.group')">
        <div class="grid gap-4">
          <UFormField :label="t('products.category')" name="categoryId" :error="errors.categoryId" class="min-w-0">
            <USelect
              data-field="categoryId"
              :modelValue="modelValue.categoryId || undefined"
              :items="categoryItems"
              :placeholder="t('products.chooseCategory')"
              :disabled="readOnly"
              class="w-full"
              @update:modelValue="update('categoryId', String($event ?? ''))"
            />
          </UFormField>
          <UFormField
            :label="t('products.weightGrams')"
            name="weightGrams"
            :error="errors.weightGrams"
            :help="t('products.weightHelp')"
          >
            <UInputNumber
              name="weightGrams"
              data-field="weightGrams"
              :modelValue="modelValue.weightGrams"
              :min="1"
              :disabled="readOnly"
              class="w-full"
              @update:modelValue="update('weightGrams', Number($event ?? 0))"
            />
          </UFormField>
          <UFormField :label="t('products.gender')" name="gender" :error="errors.gender">
            <USelect
              data-field="gender"
              :modelValue="modelValue.gender"
              :items="genderItems"
              :disabled="readOnly"
              class="w-full"
              @update:modelValue="update('gender', $event as ProductGender)"
            />
          </UFormField>
        </div>
      </FormSection>
    </div>
    <FormActions v-if="!readOnly" :pending="pending" @cancel="emit('cancel')" />
  </form>
</template>
