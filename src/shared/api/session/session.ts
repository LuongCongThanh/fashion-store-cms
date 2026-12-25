import { inject } from 'vue'

import type { Pinia } from 'pinia'
import type { InjectionKey } from 'vue'

import { isApiError } from '@shared/api/errors/apiError'
import { useSessionStore } from '@shared/api/session/session.store'

export interface AuthTokens {
  accessToken: string
}

/** Trạng thái Session có thể khởi tạo sẵn (test). */
export interface SessionSnapshot {
  accessToken?: string
}

export interface Session {
  getAccessToken(): string | null
  /** Khôi phục phiên một lần bằng refresh cookie; BE từ chối (401) là guest bình thường. Lỗi mạng/5xx ném tiếp. */
  restore(): Promise<string | null>
  /**
   * Lấy access token mới bằng refresh cookie; BE từ chối (401) = Hết phiên, phát `authFailure`. Lỗi mạng/5xx ném tiếp, giữ phiên.
   * `silent`: không phát `authFailure`, dùng khi người dùng đang đăng xuất (phiên chết thì thôi, không báo hết phiên).
   * Dùng chung lượt refresh với một request khác thì `authFailure` vẫn phát cho request đó.
   * Đã đăng xuất thì trả `null` ngay, không gọi Backend.
   */
  refresh(options?: { silent?: boolean }): Promise<string | null>
  signIn(tokens: AuthTokens): void
  logout(): Promise<void>
}

export interface SessionDeps {
  pinia: Pinia
  /** Xoá cache dữ liệu server khi logout; runtime truyền `queryClient.clear()`. */
  clearCache: () => void
  callRefresh: () => Promise<AuthTokens>
  /** Runtime là consumer duy nhất của lifecycle Session. */
  onAuthFailure?: () => void
  onLoggedOut?: () => void
  initial?: SessionSnapshot
}

export function createSession(deps: SessionDeps): Session {
  const store = useSessionStore(deps.pinia)
  // Key cũ của StoreScope (đã bỏ); xoá một lần cho người dùng còn dữ liệu cũ.
  localStorage.removeItem('cms.session.storeId')
  if (deps.initial) {
    store.accessToken = deps.initial.accessToken ?? null
  }

  let inflight: Promise<string | null> | null = null
  let restoreAttempted = false
  /**
   * Tăng mỗi lần đăng xuất: lượt refresh bắt đầu trước đó không được đụng tới phiên nữa. Không thu hồi được phiên thì
   * refresh cookie còn sống, nên sau khi đăng xuất cũng không refresh hay restore cho tới lần `signIn` kế tiếp.
   */
  let logoutCount = 0
  let isLoggedOut = false
  /** true khi BẤT KỲ caller nào của lượt refresh đang chạy cần phát `authFailure` (không chỉ caller đầu tiên). */
  let notifyOnFailure = false

  function clearTokens() {
    store.accessToken = null
  }

  function resetInflight() {
    inflight = null
    notifyOnFailure = false
  }

  async function doRefresh(): Promise<string | null> {
    const startedAt = logoutCount
    try {
      const tokens = await deps.callRefresh()
      if (logoutCount !== startedAt) return null
      store.accessToken = tokens.accessToken
      return tokens.accessToken
    } catch (error) {
      if (logoutCount !== startedAt) return null
      // Chỉ 401 từ refresh mới là Hết phiên (GLOSSARY). Mất mạng/5xx: giữ token, để request gốc báo lỗi mạng.
      if (!isApiError(error) || error.status !== 401) throw error
      clearTokens()
      if (notifyOnFailure) deps.onAuthFailure?.()
      return null
    }
  }

  function refreshOnce(emitFailure: boolean) {
    if (isLoggedOut) return Promise.resolve(null)
    notifyOnFailure ||= emitFailure
    if (!inflight) {
      const current = doRefresh().finally(() => {
        if (inflight === current) resetInflight()
      })
      inflight = current
    }
    return inflight
  }

  return {
    getAccessToken: () => store.accessToken,
    refresh: ({ silent = false } = {}) => refreshOnce(!silent),
    restore() {
      if (store.accessToken) return Promise.resolve(store.accessToken)
      if (restoreAttempted) return Promise.resolve(null)
      restoreAttempted = true
      return refreshOnce(false)
    },
    logout() {
      clearTokens()
      logoutCount += 1
      isLoggedOut = true
      resetInflight()
      deps.clearCache()
      deps.onLoggedOut?.()
      return Promise.resolve()
    },
    signIn(tokens) {
      isLoggedOut = false
      store.accessToken = tokens.accessToken
    },
  }
}

export const SESSION_KEY: InjectionKey<Session> = Symbol('Session')

/** Lấy Session đã provide bởi runtime. Chỉ feature auth nên gọi. */
export function useSession(): Session {
  const session = inject(SESSION_KEY)
  if (!session) throw new Error('useSession() cần createAppRuntime().plugin đã được cài.')
  return session
}
