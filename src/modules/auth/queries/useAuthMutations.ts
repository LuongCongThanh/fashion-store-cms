import { useMutation } from '@tanstack/vue-query'

import type { AuthApi } from '@integrations/backend/endpoints/auth.api'

/** Mọi mutation auth tự xử lý lỗi tại view (form), không qua notifier toàn cục. */
function useLocalMutation<TInput, TOutput>(fn: (input: TInput) => Promise<TOutput>) {
  return useMutation({ meta: { errorHandling: 'local' }, mutationFn: fn })
}

export function useAuthMutations(api: AuthApi) {
  return {
    login: useLocalMutation(api.login),
    forgotPassword: useLocalMutation(api.forgotPassword),
    resetPassword: useLocalMutation(api.resetPassword),
    // Logout là best-effort: lỗi không toast, state cục bộ luôn được xoá (useAuth.endSession).
    logout: useLocalMutation(api.logout),
  }
}
