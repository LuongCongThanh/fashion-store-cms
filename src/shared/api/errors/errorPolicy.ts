// Nơi DUY NHẤT trả lời "lỗi này xử lý thế nào" (§O.4, D39). Các module khác chỉ là adapter mỏng.
import { isCancel } from 'axios'

import { isApiError } from './apiError'
import { codeFromStatus, ErrorCode } from './errorCode'

/** Query/mutation có retry không: chỉ NETWORK_ERROR, TIMEOUT, 5xx. */
export function isRetryable(e: unknown): boolean {
  if (!isApiError(e)) return false
  return e.code === ErrorCode.NETWORK_ERROR || e.code === ErrorCode.TIMEOUT || e.status >= 500
}

/** Key i18n: errors.<code> → errors.<codeFromStatus(status)> → errors.UNKNOWN. `has` kiểm tra key tồn tại. */
export function messageKeyOf(e: unknown, has: (key: string) => boolean): string {
  if (isApiError(e)) {
    for (const code of [e.code, codeFromStatus(e.status)]) {
      if (has(`errors.${code}`)) return `errors.${code}`
    }
  }
  return `errors.${ErrorCode.UNKNOWN}`
}

/** Lỗi không hiển thị gì: request bị huỷ. */
export function isSilent(e: unknown): boolean {
  return isCancel(e)
}

/**
 * Cách hiển thị một lỗi mà query/mutation khai báo riêng (`meta.errors`, ADR 0006). `M` là kiểu key i18n;
 * lõi không biết i18n nên để generic, `vueQuery.d.ts` gõ nó là `MessageKey`.
 */
export type ErrorRule<M extends string = string> =
  'silent' | 'toast' | { field: string; message: M } | { form: M } | { state: string }

/** Khoá: mã lỗi BE hoặc HTTP status, rồi `aborted` (huỷ), `network` (không có response), `default`. */
export type ErrorRules<M extends string = string> = Partial<Record<number | string, ErrorRule<M>>>

/** Lỗi hiển thị ở đâu. `message` là key i18n. */
export type ErrorDisplay =
  | { kind: 'field'; field: string; message: string }
  | { kind: 'form'; message: string }
  | { kind: 'silent' }
  | { kind: 'state'; state: string }
  | { kind: 'toast' }

/**
 * Nơi DUY NHẤT quyết định lỗi hiển thị ở đâu: khai báo riêng của query/mutation trước; không khai báo thì mọi lỗi
 * API (query lẫn mutation, kể cả 400/422 có `fields`) đều toast (§O.4). Request bị huỷ không hiện gì.
 */
export function resolveErrorDisplay(e: unknown, rules: ErrorRules | undefined): ErrorDisplay {
  const rule = ruleFor(e, rules)
  if (rule) return fromRule(rule)
  return isSilent(e) ? { kind: 'silent' } : { kind: 'toast' }
}

/**
 * Thứ tự tra: mã BE → status → `network` → `default`. Request bị huỷ chỉ tra `aborted` (không rơi xuống
 * `default`): huỷ là do người dùng hoặc điều hướng, không phải lỗi cần báo.
 */
function ruleFor(e: unknown, rules: ErrorRules | undefined): ErrorRule | undefined {
  if (!rules) return undefined
  if (isSilent(e)) return rules.aborted
  if (!isApiError(e)) return rules.default
  return rules[e.code] ?? rules[e.status] ?? (e.status === 0 ? rules.network : undefined) ?? rules.default
}

function fromRule(rule: ErrorRule): ErrorDisplay {
  if (rule === 'silent' || rule === 'toast') return { kind: rule }
  if ('field' in rule) return { kind: 'field', field: rule.field, message: rule.message }
  if ('form' in rule) return { kind: 'form', message: rule.form }
  return { kind: 'state', state: rule.state }
}

/** Kết quả `resolveErrorDisplay`, gắn theo object lỗi để view đọc lại (`useApiErrors`) mà không tự quyết định. */
const displays = new WeakMap<object, ErrorDisplay>()

export function tagErrorDisplay(e: unknown, display: ErrorDisplay) {
  if (typeof e === 'object' && e !== null) displays.set(e, display)
}

export function errorDisplayOf(e: unknown): ErrorDisplay | undefined {
  return typeof e === 'object' && e !== null ? displays.get(e) : undefined
}

/** Thao tác (query/mutation) sinh ra lỗi: key i18n làm tiêu đề toast. Gắn theo đúng object lỗi. */
const contexts = new WeakMap<object, string>()

/** Gắn thao tác cho lỗi; giữ thao tác gắn trước (query lồng trong query khác). Lỗi không phải object thì bỏ qua. */
export function tagErrorContext(e: unknown, context: string | undefined) {
  if (!context || typeof e !== 'object' || e === null || contexts.has(e)) return
  contexts.set(e, context)
}

export function errorContextOf(e: unknown): string | undefined {
  return typeof e === 'object' && e !== null ? contexts.get(e) : undefined
}
