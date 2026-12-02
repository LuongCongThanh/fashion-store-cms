import type { ProductVariant } from '@integrations/backend/endpoints/products.api'
import type { SalePrice } from '@integrations/backend/endpoints/salePrices.api'
import type { SalePriceFormInput } from '@modules/products/sale-prices/schemas/salePrice.schema'

/** Một dòng lịch sử: Giá khuyến mãi kèm Biến thể và mức giảm. */
export interface SalePriceRow {
  sale: SalePrice
  variant: ProductVariant | undefined
  discount: number | null
}

/** Đang sửa: sắp diễn ra đổi được giá và thời gian; đang hiệu lực chỉ đổi kết thúc (BR-PRC-06). */
export interface SalePriceEdit {
  id: string
  price: number
  startsAt: string
  endsAt: string
}

export type SalePriceFormErrors = Partial<Record<keyof SalePriceFormInput | 'form', string>>
