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
    // Backend gửi cùng link `/set-password?token=…` cho Lời mời và đặt lại mật khẩu (Ticket 13 thay view này).
    path: 'set-password',
    name: 'auth.set-password',
    component: () => import('@modules/auth/ResetPasswordView.vue'),
    // Không guestOnly: staff đang đăng nhập vẫn phải dùng được link trong email.
    meta: { titleKey: 'auth.resetPassword.title' },
  },
]

/** Trang của chính người đang đăng nhập, trong DashboardLayout; không cần Quyền (US-1204). */
export const profileRoutes: RouteRecordRaw[] = [
  {
    path: 'profile',
    name: 'profile',
    component: () => import('@modules/auth/ProfileView.vue'),
    meta: { requiresAuth: true, titleKey: 'auth.profile.title' },
  },
]
