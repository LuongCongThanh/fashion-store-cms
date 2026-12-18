import type { RouteLocationRaw } from 'vue-router'

import type { RequiredPermission } from '@modules/auth/lib/types/permission.types'
import type { ValueFormat } from '@shared/formatting/format'

export interface DashboardPayload {
  value?: number
  /** Thay đổi so với kỳ trước, tính bằng %; Backend tính, CMS chỉ hiển thị. */
  delta?: number
  points?: { label: string; value: number }[]
}
export interface DashboardWidget {
  key: string
  title: string
  kind: 'stat' | 'chart'
  permission: RequiredPermission
  /** Cách hiển thị giá trị; mặc định là số đếm. */
  format?: ValueFormat
}

/** Một ô của hàng "Cần xử lý": đếm từ list API, bấm vào mở list đã lọc (DESIGN.md, hàng đợi). */
export interface QueueTile {
  key: string
  /** Nhãn đã dịch. */
  label: string
  to: RouteLocationRaw
  color: 'error' | 'info' | 'neutral' | 'primary' | 'warning'
  count?: number
  pending: boolean
  error: unknown
  retry: () => void
}
