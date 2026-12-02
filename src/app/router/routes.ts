import type { RouteRecordRaw } from 'vue-router'

import { internalAccountRoutes } from '@features/accounts/InternalAccounts.routes'
import { customerRoutes } from '@features/customers/Customers.routes'
// Nơi DUY NHẤT gộp <Feature>.routes.ts và import views/ (§B.3).
import { dashboardRoutes } from '@features/dashboard/Dashboard.routes'
import { inventoryRoutes } from '@features/inventory/Inventory.routes'
import { orderRoutes } from '@features/orders/Orders.routes'
import { roleRoutes } from '@features/roles/Roles.routes'
import { settingsRoutes } from '@features/settings/Settings.routes'
import { voucherRoutes } from '@features/vouchers/Vouchers.routes'
import { authRoutes } from '@modules/auth/auth.routes'
import { categoryRoutes } from '@modules/categories/categories.routes'
import { colorRoutes } from '@modules/colors/colors.routes'
import { productRoutes } from '@modules/products/products.routes'
import { sizeRoutes } from '@modules/sizes/sizes.routes'

export const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('@layouts/DashboardLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      ...dashboardRoutes,
      ...productRoutes,
      ...categoryRoutes,
      ...sizeRoutes,
      ...colorRoutes,
      ...voucherRoutes,
      ...orderRoutes,
      ...inventoryRoutes,
      ...customerRoutes,
      ...internalAccountRoutes,
      ...roleRoutes,
      ...settingsRoutes,
      { path: '403', name: 'forbidden', component: () => import('@app/views/ForbiddenView.vue') },
    ],
  },
  // Sau DashboardLayout: cả hai cùng path '/', '/' phải khớp vào dashboard.
  {
    path: '/',
    component: () => import('@layouts/AuthLayout.vue'),
    children: authRoutes,
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@app/views/NotFoundView.vue'),
  },
]
