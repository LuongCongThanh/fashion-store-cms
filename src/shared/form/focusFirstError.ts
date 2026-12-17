/**
 * Control nhận focus của field `name` trong `root`: ưu tiên `[data-field]` (ô hiển thị của UInputNumber, nút USelect),
 * rồi `[name]`. Bỏ qua input ẩn, phần tử `aria-hidden` và `tabindex="-1"` mà component chỉ dùng để giữ giá trị.
 */
export function findFieldControl(root: ParentNode | null | undefined, name: string): HTMLElement | undefined {
  if (!root) return undefined
  const escaped = CSS.escape(name)
  const candidates = root.querySelectorAll<HTMLElement>(`[data-field="${escaped}"], [name="${escaped}"]`)
  const sorted = [...candidates].sort(
    (a, b) => Number(b.hasAttribute('data-field')) - Number(a.hasAttribute('data-field')),
  )
  return sorted.find(
    (element) =>
      element.getAttribute('type') !== 'hidden' &&
      element.getAttribute('aria-hidden') !== 'true' &&
      element.getAttribute('tabindex') !== '-1',
  )
}

/** Focus control của field `name`; trả `false` khi không tìm thấy. */
export function focusField(root: ParentNode | null | undefined, name: string): boolean {
  const control = findFieldControl(root, name)
  if (!control) return false
  control.focus()
  return true
}

/** Focus field đầu tiên theo thứ tự `fields` có lỗi không rỗng; không field nào khớp thì không làm gì và trả `false`. */
export function focusFirstError(
  root: ParentNode | null | undefined,
  fields: readonly string[],
  errors: Partial<Record<string, string | undefined>>,
): boolean {
  return fields.some((name) => Boolean(errors[name]) && focusField(root, name))
}
