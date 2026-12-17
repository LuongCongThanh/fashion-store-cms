import { flushPromises } from '@vue/test-utils'
import { defineComponent, h, onMounted } from 'vue'
import { createMemoryHistory, createRouter, RouterView } from 'vue-router'

import type { Component } from 'vue'
import type { RouteRecordRaw } from 'vue-router'

import { useAuth } from '@modules/auth/lib/composables/useAuth'
import { buildUser } from '@testing/factories/user.factory'
import { renderWithPlugins } from '@testing/render'

export async function renderFeature(
  view: Component,
  options: {
    path: string
    routePath?: string
    permissions?: string[]
    /** Route thêm cho link tới route đặt tên (vd. `orders.list`); mặc định không có. */
    routes?: RouteRecordRaw[]
    mock: (http: ReturnType<typeof renderWithPlugins>['http']) => void
  },
) {
  const Host = defineComponent({
    setup() {
      const { ensureUser } = useAuth()
      onMounted(() => void ensureUser())
      return () => h(view)
    },
  })
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: options.routePath ?? '/:rest(.*)*', component: Host },
      ...(options.routes ?? []),
      ...(options.routePath ? [{ path: '/:unmatched(.*)*', component: { render: () => null } }] : []),
    ],
  })
  await router.push(options.path)
  const result = renderWithPlugins(RouterView, {
    router,
    user: buildUser({ permissions: options.permissions ?? [] }),
    mount: { attachTo: document.body },
  })
  options.mock(result.http)
  await flushPromises()
  return { ...result, router }
}
