import type { RouteRecordRaw } from 'vue-router'
export const customerRoutes: RouteRecordRaw[] = [
  {
    path: 'customers',
    name: 'customers.list',
    component: () => import('@modules/customers/CustomerListView.vue'),
    meta: {
      permission: 'customer:read',
      titleKey: 'dashboard.customers',
      sidebarGroup: 'operations',
      command: { icon: 'i-lucide-users', group: 'navigate' },
    },
  },
  {
    path: 'customers/:id',
    name: 'customers.detail',
    component: () => import('@modules/customers/CustomerDetailView.vue'),
    meta: { permission: 'customer:read', titleKey: 'dashboard.customers' },
  },
]
