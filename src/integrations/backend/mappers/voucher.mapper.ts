import type { Voucher } from '@integrations/backend/endpoints/vouchers.api'
import type { components } from '@integrations/backend/generated/api.generated'

type VoucherResponseDto = components['schemas']['VoucherResponseDto']

export function toVoucher(dto: VoucherResponseDto): Voucher {
  return {
    id: dto.id,
    code: dto.code,
    type: dto.type,
    value: dto.value,
    maxDiscount: dto.maxDiscount,
    minSubtotal: dto.minSubtotal,
    totalLimit: dto.totalLimit,
    perBuyerLimit: dto.perBuyerLimit,
    usedCount: dto.usedCount,
    startsAt: dto.startsAt,
    endsAt: dto.endsAt,
    isActive: dto.isActive,
    status: dto.status,
  }
}
