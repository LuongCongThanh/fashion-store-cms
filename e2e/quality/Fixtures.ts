import type { components } from '../../src/shared/api/generated/api.generated.ts'

type Dto = components['schemas']
/** Chỉ những field mà mapper của app đọc; kiểu lấy từ API Contract để fixture không lệch contract. */
type ProductRow = Pick<Dto['ProductResponseDto'], 'categoryId' | 'id' | 'name' | 'status' | 'updatedAt'>
type ProductDetail = Omit<
  Dto['ProductDetailResponseDto'],
  'bespoke' | 'fit' | 'garmentType' | 'readyToWear' | 'suitComponents'
>
type Category = Pick<
  Dto['CategoryResponseDto'],
  'description' | 'id' | 'isVisible' | 'name' | 'parentId' | 'slug' | 'sortOrder'
>

const CREATED_AT = '2026-01-01T00:00:00.000Z'
const LONG_NAME = 'Áo blazer linen dáng rộng hai hàng khuy phối ve lụa phiên bản giới hạn mùa hè 2026'
const LONG_EMAIL = 'nguyen.thi.minh.khai.phuong.thao.1998@congtythoitrangvietnam.example.com'
const PRODUCT_STATUSES = ['DRAFT', 'ACTIVE', 'ARCHIVED'] as const

const page = <T>(data: T[], total = data.length) => ({
  data,
  meta: { page: 1, limit: 20, pageSize: 20, total, totalPages: Math.max(1, Math.ceil(total / 20)) },
})

const categories: Category[] = Array.from({ length: 12 }, (_, i) => ({
  id: `category-${i}`,
  name: i % 3 ? `Nhóm con ${i} ${LONG_NAME}` : `Nhóm ${i}`,
  slug: `category-${i}`,
  description: null,
  parentId: i % 3 ? `category-${i - (i % 3)}` : null,
  sortOrder: i,
  isVisible: i !== 4,
}))

const products: ProductRow[] = Array.from({ length: 20 }, (_, i) => ({
  id: `product-${i}`,
  name: `${LONG_NAME} ${i}`,
  categoryId: `category-${i % 12}`,
  status: PRODUCT_STATUSES[i % 3] ?? 'DRAFT',
  updatedAt: CREATED_AT,
}))

const product: ProductDetail = {
  id: 'product-0',
  name: LONG_NAME,
  slug: 'ao-blazer-linen',
  description: `${LONG_NAME}. `.repeat(6),
  categoryId: 'category-1',
  weightGrams: 12_500,
  gender: 'UNISEX',
  status: 'DRAFT',
  publishedAt: null,
  createdAt: CREATED_AT,
  updatedAt: CREATED_AT,
  images: [],
  variants: [
    {
      id: 'variant-0',
      productId: 'product-0',
      sku: 'BLZ-LINEN-IVORY-XXL',
      price: 15_500_000,
      status: 'ACTIVE',
      size: { id: 'size-xxl', code: 'XXL', name: 'XXL' },
      color: { id: 'color-ivory', code: 'IVR', name: 'Trắng ngà', hex: '#FFFFF0' },
      createdAt: CREATED_AT,
      updatedAt: CREATED_AT,
    },
  ],
}

const sizes: Dto['SizeResponseDto'][] = [
  { id: 'size-xxl', code: 'XXL', name: 'XXL', sortOrder: 1, isHidden: false },
]
const colors: Dto['ColorResponseDto'][] = [
  { id: 'color-ivory', code: 'IVR', name: 'Trắng ngà', hex: '#FFFFF0', isHidden: false },
]

/** Order, tồn kho và `/dashboard/*` là pending-api, chưa có trong API Contract nên không có kiểu sinh. */
const order = {
  id: 'order-1',
  number: 'ORD-2026-000001',
  status: 'PACKING',
  paymentStatus: 'paid',
  subtotal: 1_550_000_000,
  discount: 15_500_000,
  shippingCost: 30_000,
  total: 1_534_530_000,
  customer: { name: 'Nguyễn Thị Minh Khai Phương Thảo', email: LONG_EMAIL },
  shipping: {
    address: '123/45/67 Đường Nguyễn Hữu Cảnh, Phường 22, Quận Bình Thạnh, Thành phố Hồ Chí Minh',
    carrier: 'GHN',
    trackingNumber: `GHN${'9'.repeat(40)}`,
  },
  payment: { method: 'VNPay', reference: 'VNP-1' },
  items: Array.from({ length: 5 }, (_, i) => ({
    id: `item-${i}`,
    name: LONG_NAME,
    sku: `BLZ-LINEN-IVORY-XXL-${i}`,
    quantity: 20,
    price: 15_500_000,
  })),
  timeline: [{ id: 'placed', label: 'Đặt hàng', createdAt: CREATED_AT }],
}

const inventory = [0, 2].map((available) => ({
  id: `stock-${available}`,
  sku: `BLZ-LINEN-IVORY-S-${available}`,
  name: LONG_NAME,
  current: available,
  reserved: 0,
  available,
  status: available ? 'low-stock' : 'out-of-stock',
}))

export const ACCOUNT = {
  id: 'quality-user',
  email: LONG_EMAIL,
  fullName: 'Nguyễn Thị Minh Khai Phương Thảo',
  accountType: 'ADMIN',
  role: 'ADMIN',
  permissions: [
    'CATALOG_PRODUCT_VIEW',
    'CATALOG_PRODUCT_MANAGE',
    'CATALOG_CATEGORY_VIEW',
    'CATALOG_CATEGORY_MANAGE',
    'CATALOG_PRODUCT_OPTION_VIEW',
    'ADMINISTRATION_INTERNAL_ACCOUNT_VIEW',
    'ADMINISTRATION_CUSTOMER_ACCOUNT_VIEW',
    // PendingPermission: Backend chưa cấp, cần để mở Dashboard đủ widget và Order detail.
    'order:read',
    'inventory:read',
    'customer:read',
  ],
}

/** Response của mọi path mà các màn trong `Screens.ts` đọc; path lạ trả `undefined`. */
export function payload(url: URL): unknown {
  const path = url.pathname
  const status = url.searchParams.get('status')
  if (path.endsWith('/admin/products/product-0')) return product
  if (path.endsWith('/admin/products')) return page(products, status === 'DRAFT' ? 4 : 1284)
  if (path.endsWith('/admin/categories')) return page(categories)
  if (path.endsWith('/admin/sizes')) return sizes
  if (path.endsWith('/admin/colors')) return colors
  if (path.endsWith('/dashboard/revenue')) return { value: 1_284_560_000, delta: 12.4 }
  if (path.endsWith('/dashboard/revenue-chart')) {
    const labels = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']
    return { points: labels.map((label, i) => ({ label, value: 142_000_000 + ((i * 5) % 7) * 22_000_000 })) }
  }
  if (path.endsWith('/dashboard/orders')) return { value: 1842, delta: -3.1 }
  if (path.endsWith('/dashboard/customers')) return { value: 12_905 }
  if (path.endsWith('/orders/order-1')) return order
  if (path.endsWith('/orders')) return page([order], status ? 23 : 1)
  if (path.endsWith('/inventory')) return page(inventory.filter((item) => item.status === status))
  return undefined
}
