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
    // Backend gửi cùng link `/set-password?token=…` cho Lời mời và đặt lại mật khẩu (US-1201, US-1203).
    path: 'set-password',
    name: 'auth.set-password',
    component: () => import('@modules/auth/SetPasswordView.vue'),
    // Không guestOnly (Ticket 13, Q1): người đang đăng nhập vẫn dùng được link; đặt xong thì phiên mới thay phiên cũ.
    meta: { titleKey: 'auth.setPassword.title' },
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
