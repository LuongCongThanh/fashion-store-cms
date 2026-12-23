import type { Customer, CustomerDetail, SignInMethod } from '@modules/customers/lib/api/customers.api'
import type { components } from '@shared/api/generated/api.generated'

type CustomerSummaryResponseDto = components['schemas']['CustomerSummaryResponseDto']
type CustomerDetailResponseDto = components['schemas']['CustomerDetailResponseDto']

/** DTO → Model (§T.3). */
export function toCustomer(dto: CustomerSummaryResponseDto): Customer {
  return {
    id: dto.id,
    name: dto.fullName,
    email: dto.email,
    phone: dto.phone,
    status: dto.status,
    createdAt: dto.createdAt,
  }
}

export function toCustomerDetail(dto: CustomerDetailResponseDto): CustomerDetail {
  const signInMethods: SignInMethod[] = []
  if (dto.hasPassword) signInMethods.push('password')
  if (dto.googleLinked) signInMethods.push('google')
  return {
    ...toCustomer(dto),
    signInMethods,
    lastDisablement: dto.lastDisablement
      ? {
          reason: dto.lastDisablement.reason,
          disabledAt: dto.lastDisablement.disabledAt,
          disabledBy: dto.lastDisablement.disabledBy.email,
        }
      : null,
  }
}
