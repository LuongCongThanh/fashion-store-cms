<script setup lang="ts">
import UDashboardGroup from '@nuxt/ui/components/DashboardGroup.vue'
import UDashboardPanel from '@nuxt/ui/components/DashboardPanel.vue'
import UDashboardSearch from '@nuxt/ui/components/DashboardSearch.vue'
import { defineShortcuts } from '@nuxt/ui/composables'
import { computed, onMounted, onUnmounted, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'

import { useNavigation } from '@layouts/navigation'

import AppHeader from './AppHeader.vue'
import AppSidebar from './AppSidebar.vue'

const router = useRouter()
const navigation = useNavigation()
const { t } = useI18n()
const open = shallowRef(false)

function handleMetaK(event: KeyboardEvent) {
  if (event.metaKey && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    open.value = !open.value
  }
}

defineShortcuts({
  meta_k: {
    usingInput: false,
    handler: () => {
      open.value = !open.value
    },
  },
})

onMounted(() => {
  window.addEventListener('keydown', handleMetaK)
})
onUnmounted(() => {
  window.removeEventListener('keydown', handleMetaK)
})

const groups = computed(() =>
  (['navigate', 'create'] as const)
    .map((group) => ({
      id: group,
      label: t(group === 'navigate' ? 'nav.menu' : 'common.create'),
      items: navigation.value.commands
        .filter((command) => command.group === group)
        .map((command) => ({
          label: t(command.titleKey),
          icon: command.icon,
          onSelect: () => {
            void router.push(command.path)
          },
        })),
    }))
    .filter((group) => group.items.length),
)

// Khung app theo cách ghép của nuxt-ui-templates/dashboard; luật ở DESIGN.md mục Layout.
</script>

<template>
  <UDashboardGroup storage="local" storageKey="cms.dashboard" unit="px">
    <AppSidebar />
    <UDashboardPanel id="main">
      <template #header>
        <slot name="banner" />
        <AppHeader />
      </template>
      <template #body>
        <slot />
      </template>
    </UDashboardPanel>
    <UDashboardSearch
      v-model:open="open"
      :groups="groups"
      :title="t('common.search')"
      :placeholder="t('common.search')"
      :colorMode="false"
      shortcut="ctrl_k"
    />
  </UDashboardGroup>
</template>
