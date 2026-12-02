// Composition root: nơi DUY NHẤT tạo và nối mọi object dùng chung của app (D37).
// main.ts gọi không tham số; src/testing/render.ts gọi với overrides (transport mock…).
import { useToast } from '@nuxt/ui/composables'
import ui from '@nuxt/ui/vue-plugin'
import { VueQueryPlugin } from '@tanstack/vue-query'
import { createPinia } from 'pinia'

import type { App } from 'vue'
import type { Router } from 'vue-router'

import { env } from '@app/config/env.config'
import { installErrorHandling } from '@app/providers/errorHandling'
import { createAppQueryClient } from '@app/providers/queryClient'
import { createAppRouter } from '@app/router/Router'
import { createAppI18n } from '@i18n/i18n'
import { createHttpClient, HTTP_CLIENT_KEY } from '@integrations/backend/client/httpClient'
import { createAuthApi } from '@integrations/backend/endpoints/auth.api'
import { ApiError } from '@integrations/backend/errors/apiError'
import { ErrorCode } from '@integrations/backend/errors/errorCode'
import { createSession, SESSION_KEY } from '@integrations/backend/session/session'
import { createNotifier, NOTIFIER_KEY } from '@shared/composables/useNotify'

import type { SessionSnapshot } from '@integrations/backend/session/session'
import type { Notifier } from '@shared/composables/useNotify'

/** Những thứ test được phép thay. Prod không truyền gì. */
export interface RuntimeOverrides {
  /** Adapter axios-mock-adapter chỉ dành cho test; `unknown` có chủ đích (D34). */
  transport?: unknown
  /** Notifier giả để assert toast. */
  notifier?: Notifier
  /** Router memory history. */
  router?: Router
  /** Trạng thái đăng nhập sẵn. */
  session?: SessionSnapshot
  /** Tắt retry query trong test. */
  retry?: false
}

/** Dựng toàn bộ runtime. Trả `plugin` để app.use() và các object để test assert. */
export function createAppRuntime(overrides: RuntimeOverrides = {}) {
  const pinia = createPinia()
  const i18n = createAppI18n()
  const router = overrides.router ?? createAppRouter({ translate: i18n.translate })
  const notifier = overrides.notifier ?? createNotifier({ toast: useToast(), t: i18n.translate, te: i18n.has })
  const toLogin = () => void router.push({ name: 'auth.login' })
  /** Hết phiên giữa chừng: giữ trang hiện tại để quay lại sau khi đăng nhập. */
  const toLoginWithRedirect = () =>
    void router.push({ name: 'auth.login', query: { redirect: router.currentRoute.value.fullPath } })
  const queryClient = createAppQueryClient({
    onMutationError: (error) => {
      notifier.error(error)
    },
    retry: overrides.retry,
  })
  // Session tạo trước nhưng chỉ gọi `http` khi refresh thật sự xảy ra (lazy) → không vòng phụ thuộc.
  const session = createSession({
    pinia,
    clearCache: () => {
      queryClient.clear()
    },
    // Refresh là việc nối của runtime: Session giữ lifecycle (single-flight), endpoint auth giữ path.
    callRefresh: () => authApi.refresh(),
    onAuthFailure: () => {
      // Notifier dịch theo ErrorCode; message chỉ phục vụ log.
      notifier.error(new ApiError(401, ErrorCode.UNAUTHORIZED, 'Refresh token rejected'))
      toLoginWithRedirect()
    },
    onLoggedOut: toLogin,
    initial: overrides.session,
  })
  const http = createHttpClient({
    baseURL: env.VITE_API_BASE_URL,
    session,
    getLocale: i18n.getLocale,
    transport: overrides.transport,
  })
  const authApi = createAuthApi(http)

  const plugin = {
    install(app: App) {
      app.use(pinia).use(i18n).use(router).use(VueQueryPlugin, { queryClient }).use(ui)
      app.provide(HTTP_CLIENT_KEY, http)
      app.provide(SESSION_KEY, session)
      app.provide(NOTIFIER_KEY, notifier)
      installErrorHandling(app, { router, notifier })
    },
  }
  return { plugin, pinia, router, session, http, queryClient, notifier }
}
