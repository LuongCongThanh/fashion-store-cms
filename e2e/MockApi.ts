import type { Page, Route } from '@playwright/test'

type Role = 'ADMIN' | 'STAFF'

/** Quyền mà `GET /me` của BE trả cho từng Vai trò cố định của Tài khoản nội bộ. */
const PERMISSIONS_BY_ROLE: Record<Role, string[]> = {
  ADMIN: [
    'CATALOG_PRODUCT_VIEW',
    'CATALOG_PRODUCT_MANAGE',
    'CATALOG_CATEGORY_VIEW',
    'CATALOG_CATEGORY_MANAGE',
    'CATALOG_PRODUCT_OPTION_VIEW',
    'CATALOG_PRODUCT_OPTION_MANAGE',
    'ADMINISTRATION_INTERNAL_ACCOUNT_VIEW',
    'ADMINISTRATION_INTERNAL_ACCOUNT_MANAGE',
    'ADMINISTRATION_CUSTOMER_ACCOUNT_VIEW',
    'ADMINISTRATION_CUSTOMER_ACCOUNT_MANAGE',
    'OPERATIONS_ORDER_VIEW',
  ],
  STAFF: [
    'CATALOG_PRODUCT_VIEW',
    'CATALOG_CATEGORY_VIEW',
    'CATALOG_PRODUCT_OPTION_VIEW',
    'ADMINISTRATION_CUSTOMER_ACCOUNT_VIEW',
    'ADMINISTRATION_CUSTOMER_ACCOUNT_MANAGE',
    'OPERATIONS_ORDER_VIEW',
  ],
}

/**
 * Giả lập phiên BE cho e2e: refresh cookie thành công (đã đăng nhập) hoặc trả 401 (khách).
 * `handle` trả dữ liệu cho các path còn lại; trả undefined thì mặc định `[]`.
 */
export async function mockApi(
  page: Page,
  options: { role?: Role; handle?: (path: string) => unknown } = {},
) {
  await page.route('/api/**', (route: Route) => {
    const path = new URL(route.request().url()).pathname
    if (path.endsWith('/auth/refresh')) {
      return options.role
        ? route.fulfill({ json: { accessToken: 'e2e-access-token' } })
        : route.fulfill({ status: 401, json: { statusCode: 401, message: 'Unauthorized', requestId: 'e2e' } })
    }
    if (path.endsWith('/me')) {
      return route.fulfill({
        json: {
          id: 'e2e-user',
          email: 'e2e@example.com',
          fullName: 'E2E User',
          accountType: options.role,
          role: options.role,
          permissions: options.role ? PERMISSIONS_BY_ROLE[options.role] : [],
        },
      })
    }
    return route.fulfill({ json: options.handle?.(path) ?? [] })
  })
}
