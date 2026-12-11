import { useMutation } from '@tanstack/vue-query'

import type { AuthApi } from '@modules/auth/lib/api/auth.api'

/** Mọi mutation auth tự xử lý lỗi tại view (form), không qua notifier toàn cục. */
function useLocalMutation<TInput, TOutput>(fn: (input: TInput) => Promise<TOutput>) {
  return useMutation({ meta: { errorHandling: 'local' }, mutationFn: fn })
}

export function useAuthMutations(api: AuthApi) {
  return {
    login: useLocalMutation(api.login),
    forgotPassword: useLocalMutation(api.forgotPassword),
    setPassword: useLocalMutation(api.setPassword),
    updateMe: useLocalMutation(api.updateMe),
    changePassword: useLocalMutation(api.changePassword),
    // Logout là best-effort: lỗi không toast, state cục bộ luôn được xoá (useAuth.endSession).
    logout: useLocalMutation(api.logout),
    logoutAll: useLocalMutation(api.logoutAll),
  }
}
