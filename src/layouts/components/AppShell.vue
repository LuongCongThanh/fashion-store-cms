<script setup lang="ts">
import UDashboardGroup from '@nuxt/ui/components/DashboardGroup.vue'
import UDashboardPanel from '@nuxt/ui/components/DashboardPanel.vue'
import UDashboardSearch from '@nuxt/ui/components/DashboardSearch.vue'
import { defineShortcuts } from '@nuxt/ui/composables'
import { computed, shallowRef } from 'vue'
import { useRouter } from 'vue-router'

import { useT } from '@i18n/i18n'
import { useNavigation } from '@layouts/navigation'

import AppHeader from './AppHeader.vue'
import AppSidebar from './AppSidebar.vue'

const router = useRouter()
const navigation = useNavigation()
const { t } = useT()
const open = shallowRef(false)

defineShortcuts({
  meta_k: {
    usingInput: false,
    handler: () => {
      open.value = !open.value
    },
  },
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
