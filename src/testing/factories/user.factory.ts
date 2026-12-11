import { faker } from '@faker-js/faker'

import type { CurrentUser } from '@modules/auth/lib/api/auth.api'

/** JSON mà BE trả cho `GET /me` (test không được import DTO, §T.3 — chỉ mô tả dữ liệu trên dây). */
interface UserJson {
  id: string
  email: string
  fullName: string | null
  accountType: CurrentUser['role']
  role?: 'STAFF' | 'ADMIN'
  permissions: string[]
}

/** Quyền trong test là chuỗi trên dây, kể cả `PendingPermission` mà API không bao giờ cấp. */
type UserOverrides = Omit<Partial<CurrentUser>, 'permissions'> & { permissions?: readonly string[] }

/** User (Model FE) giả cho test (§S.2). Ghi đè field cần cố định qua `overrides`. */
export function buildUser({ permissions = [], ...overrides }: UserOverrides = {}): CurrentUser {
  return {
    id: faker.string.uuid(),
    name: faker.person.fullName(),
    email: faker.internet.email(),
    role: 'STAFF',
    permissions: [...permissions] as CurrentUser['permissions'],
    ...overrides,
  }
}

/** Response `GET /me` giả (DTO BE) — dùng khi test luồng nạp user qua HTTP. */
export function buildUserDto(overrides: Partial<UserJson> = {}): UserJson {
  return {
    id: faker.string.uuid(),
    email: faker.internet.email(),
    fullName: faker.person.fullName(),
    accountType: 'STAFF',
    role: 'STAFF',
    permissions: [],
    ...overrides,
  }
}

/** DTO `GET /me` của một user Model: cho test login/restore cần đúng user đó sau khi nạp. */
export function toUserDto(user: CurrentUser): UserJson {
  return {
    id: user.id,
    email: user.email,
    fullName: user.name,
    accountType: user.role,
    role: user.role === 'CUSTOMER' ? undefined : user.role,
    permissions: [...user.permissions],
  }
}
