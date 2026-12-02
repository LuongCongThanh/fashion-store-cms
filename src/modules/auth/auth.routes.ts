import type { RouteRecordRaw } from 'vue-router'

/** Route của module auth; app/router/routes.ts gộp lại và bọc layout. */
export const authRoutes: RouteRecordRaw[] = [
  {
    path: 'login',
    name: 'auth.login',
    component: () => import('@modules/auth/LoginView.vue'),
    meta: { titleKey: 'auth.login.title', guestOnly: true },
  },
  {
    path: 'forgot-password',
    name: 'auth.forgot-password',
    component: () => import('@modules/auth/ForgotPasswordView.vue'),
    meta: { titleKey: 'auth.forgotPassword.title', guestOnly: true },
  },
  {
    path: 'reset-password',
    name: 'auth.reset-password',
    component: () => import('@modules/auth/ResetPasswordView.vue'),
    // Không guestOnly: staff đang đăng nhập vẫn phải dùng được link reset trong email.
    meta: { titleKey: 'auth.resetPassword.title' },
  },
]
