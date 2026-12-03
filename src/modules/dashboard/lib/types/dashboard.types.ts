import type { RequiredPermission } from '@modules/auth/lib/types/permission.types'
import type { ValueFormat } from '@shared/formatting/format'

export interface DashboardItem {
  id: string
  label: string
  value: number
}
export interface DashboardPayload {
  value?: number
  points?: { label: string; value: number }[]
  items?: DashboardItem[]
}
export interface DashboardWidget {
  key: string
  title: string
  kind: 'stat' | 'chart' | 'list'
  permission: RequiredPermission
  /** Cách hiển thị giá trị của stat/list; mặc định là số đếm. */
  format?: ValueFormat
  /** Widget list: mỗi item dẫn tới đâu. */
  link?: (item: DashboardItem) => string
}
