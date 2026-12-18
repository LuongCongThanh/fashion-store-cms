<script setup lang="ts">
import UBadge from '@nuxt/ui/components/Badge.vue'
import UButton from '@nuxt/ui/components/Button.vue'
import UIcon from '@nuxt/ui/components/Icon.vue'
import UInput from '@nuxt/ui/components/Input.vue'
import { computed, onBeforeUpdate, onUpdated, ref, useTemplateRef, watch } from 'vue'

import { useT } from '@i18n/i18n'
import { compareCategories, planCategoryMove } from '@modules/categories/lib/schemas/categoryTree'
import RowActions from '@shared/components/table/RowActions.vue'

import type { Category } from '@modules/categories/lib/api/categories.api'
import type { CategoryMove, CategoryPatch } from '@modules/categories/lib/schemas/categoryTree'
const props = defineProps<{ items: Category[]; canWrite: boolean; pending?: boolean; failed?: boolean }>()
const emit = defineEmits<{ move: [patches: CategoryPatch[]] }>()
const { t } = useT()
const search = ref('')
const closed = ref(new Set<string>())
const dragging = ref(false)
const target = ref<string | null>()
const term = computed(() => search.value.trim().toLowerCase())
const groups = computed(() => {
  const byParent = new Map<string | null, Category[]>()
  for (const item of props.items) {
    const children = byParent.get(item.parentId) ?? []
    children.push(item)
    byParent.set(item.parentId, children)
  }
  for (const children of byParent.values()) children.sort(compareCategories)
  return byParent
})
const branches = computed(() => props.items.filter((item) => groups.value.has(item.id)).map((item) => item.id))
const collapsed = computed(() => branches.value.every((id) => closed.value.has(id)))
function toggle(id: string) {
  if (closed.value.has(id)) closed.value.delete(id)
  else closed.value.add(id)
}
const rows = computed(() => {
  const ordered: { item: Category; depth: number }[] = []
  const seen = new Set<string>()
  function visit(item: Category, depth: number, hidden: boolean) {
    if (seen.has(item.id)) return
    seen.add(item.id)
    const index = ordered.length
    if (!hidden) ordered.push({ item, depth })
    for (const child of groups.value.get(item.id) ?? [])
      visit(child, depth + 1, hidden || (!term.value && closed.value.has(item.id)))
    if (
      term.value &&
      ordered.length === index + 1 &&
      ![item.name, item.slug].some((value) => value.toLowerCase().includes(term.value))
    )
      ordered.pop()
  }
  for (const item of groups.value.get(null) ?? []) visit(item, 0, false)
  for (const item of props.items) if (!seen.has(item.id)) visit(item, 0, false)
  return ordered
})
function startDrag(event: DragEvent, id: string) {
  dragging.value = true
  event.dataTransfer?.setData('text/plain', id)
}
function finishDrag() {
  dragging.value = false
  target.value = undefined
}
function drop(event: DragEvent, parentId: string | null) {
  finishDrag()
  if (!props.canWrite || props.pending || term.value) return
  const id = event.dataTransfer?.getData('text/plain')
  if (!id || id === parentId) return
  let parent = parentId
  const seen = new Set<string>()
  while (parent && !seen.has(parent)) {
    if (parent === id) return
    seen.add(parent)
    parent = props.items.find((item) => item.id === parent)?.parentId ?? null
  }
  if (parentId) closed.value.delete(parentId)
  emit('move', [{ id, parentId }])
}
function moveActions(item: Category) {
  const siblings = groups.value.get(item.parentId) ?? []
  const index = siblings.indexOf(item)
  const above = siblings[index - 1]
  const parent = props.items.find((category) => category.id === item.parentId)
  return [
    { id: 'up', label: t('categories.moveUp'), allowed: !!above },
    { id: 'down', label: t('categories.moveDown'), allowed: index < siblings.length - 1 },
    { id: 'in', label: t('categories.moveIn', { name: above?.name ?? '' }), allowed: !!above },
    { id: 'out', label: t('categories.moveOut', { name: parent?.name ?? '' }), allowed: !!parent },
  ]
}
const requested = ref<string>()
const announcement = ref('')
function moveBy(id: string, move: CategoryMove) {
  if (!props.canWrite || props.pending) return
  const patches = planCategoryMove(props.items, id, move)
  if (!patches.length) return
  const parentId = patches.find((patch) => patch.id === id)?.parentId
  if (parentId) closed.value.delete(parentId)
  requested.value = id
  emit('move', patches)
}
/** Cây đổi ngoài một lần di chuyển đang chờ (đọc lại, sửa ở form): câu cũ không còn đúng nên xoá. */
watch(
  () => props.items,
  (items, before) => {
    if (requested.value) return
    const place = (list: Category[]) => list.map((c) => `${c.id}:${c.parentId ?? ''}:${c.sortOrder}`).join()
    if (place(items) !== place(before)) announcement.value = ''
  },
)
/**
 * Chỉ đọc vị trí mới khi Backend đã lưu xong (hết pending, không lỗi). Cập nhật lạc quan đổi cây trước khi
 * Backend trả lời; đọc ngay lúc đó thì PATCH lỗi vẫn để screen reader nói "đã chuyển" trước toast lỗi.
 */
watch(
  () => props.pending,
  (pending, was) => {
    const id = requested.value
    if (pending || !was || !id) return
    requested.value = undefined
    if (props.failed) {
      announcement.value = ''
      return
    }
    const row = rows.value.find(({ item }) => item.id === id)
    if (!row) return
    const siblings = groups.value.get(row.item.parentId) ?? []
    announcement.value = t('categories.moved', {
      name: row.item.name,
      position: siblings.indexOf(row.item) + 1,
      total: siblings.length,
      level: row.depth + 1,
    })
  },
)
// Đổi chỗ dòng trong DOM làm mất focus: trả lại đúng control đang focus.
const tree = useTemplateRef<HTMLElement>('tree')
let focused: HTMLElement | null = null
onBeforeUpdate(() => {
  const active = document.activeElement
  focused = active instanceof HTMLElement && tree.value?.contains(active) ? active : null
})
onUpdated(() => {
  if (focused?.isConnected && document.activeElement === document.body) focused.focus()
})
</script>

<template>
  <div class="flex flex-wrap items-center justify-between gap-3">
    <UInput
      v-model="search"
      icon="i-lucide-search"
      type="search"
      :placeholder="t('catalog.search')"
      :aria-label="t('catalog.search')"
      size="lg"
      class="w-full sm:w-90"
      :ui="{ base: 'h-10' }"
    />
    <UButton
      v-if="branches.length && !term"
      color="neutral"
      variant="outline"
      size="lg"
      class="h-10"
      :icon="collapsed ? 'i-lucide-chevrons-up-down' : 'i-lucide-chevrons-down-up'"
      @click="closed = collapsed ? new Set() : new Set(branches)"
      >{{ collapsed ? t('catalog.expand') : t('catalog.collapse') }}</UButton
    >
  </div>
  <div class="overflow-hidden rounded-lg border border-default bg-default">
    <div
      class="grid min-h-11 grid-cols-[1fr_9rem] items-center gap-2 bg-elevated px-3 py-2 text-[13px] font-semibold text-muted sm:grid-cols-[2fr_1fr_11rem] sm:px-4"
    >
      <span>{{ t('catalog.structure') }}</span><span class="hidden sm:block">{{ t('catalog.slug') }}</span
      ><span>{{ t('common.status') }}</span>
    </div>
    <div
      v-if="canWrite && dragging"
      class="border border-dashed border-primary bg-primary/10 p-3 text-sm"
      @dragover.prevent="target = null"
      @drop.prevent="drop($event, null)"
    >
      {{ t('categories.root') }}
    </div>
    <p v-if="!rows.length" class="p-6 text-center text-sm text-muted">{{ t('catalog.noResults') }}</p>
    <p role="status" class="sr-only">{{ announcement }}</p>
    <div ref="tree" role="tree" :aria-label="t('products.category')" @dragend="finishDrag" @drop="finishDrag">
      <div
        v-for="{ item, depth } in rows"
        :key="item.id"
        role="treeitem"
        :aria-level="depth + 1"
        :aria-expanded="groups.has(item.id) ? !!term || !closed.has(item.id) : undefined"
        :data-category="item.id"
        :data-parent="item.parentId ?? ''"
        :draggable="canWrite && !pending && !term"
        class="grid min-h-13 grid-cols-[minmax(0,1fr)_9rem] items-center gap-2 border-t border-default px-3 py-1.5 text-sm hover:bg-elevated/50 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_11rem] sm:px-4 sm:text-[15px]"
        :class="{ 'bg-primary/10': target === item.id }"
        @dragstart="startDrag($event, item.id)"
        @dragover.prevent="dragging && (target = item.id)"
        @drop.prevent="drop($event, item.id)"
      >
        <div class="flex min-w-0 items-center gap-1" :style="{ paddingLeft: 'min(' + depth * 22 + 'px, 25%)' }">
          <span v-if="depth" class="-mt-6 h-6 w-3 shrink-0 border-b border-l border-default" aria-hidden="true" />
          <UIcon
            v-if="canWrite && !term"
            name="i-lucide-grip-vertical"
            class="hidden size-4 shrink-0 cursor-grab text-muted sm:block"
          />
          <UButton
            v-if="groups.has(item.id) && !term"
            :icon="closed.has(item.id) ? 'i-lucide-chevron-right' : 'i-lucide-chevron-down'"
            :aria-label="item.name"
            :aria-expanded="!closed.has(item.id)"
            color="neutral"
            variant="ghost"
            size="xs"
            @click="toggle(item.id)"
          />
          <UIcon v-else name="i-lucide-folder" class="mx-1 size-4 shrink-0 text-muted" />
          <span class="truncate font-semibold text-highlighted" :title="item.name">{{ item.name }}</span>
        </div>
        <span class="hidden truncate font-mono text-[13px] text-muted sm:block" :title="item.slug">{{
          item.slug
        }}</span>
        <div class="flex items-center justify-between">
          <UBadge
            :color="item.isVisible ? 'success' : 'neutral'"
            size="lg"
            class="whitespace-nowrap max-sm:text-xs"
            variant="subtle"
            >{{ item.isVisible ? t('catalog.visible') : t('categories.hidden') }}</UBadge
          >
          <UButton
            v-if="canWrite"
            :to="'/categories/' + encodeURIComponent(item.id) + '/edit'"
            :aria-label="t('common.edit') + ' ' + item.name"
            icon="i-lucide-pencil"
            variant="ghost"
            color="neutral"
            size="sm"
          />
          <RowActions
            v-if="canWrite && !term"
            :label="t('categories.rowActions', { name: item.name })"
            :actions="moveActions(item)"
            :disabled="pending"
            @action="moveBy(item.id, $event as CategoryMove)"
          />
        </div>
      </div>
    </div>
  </div>
</template>
