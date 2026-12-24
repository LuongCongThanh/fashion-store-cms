interface FoundElement {
  /** HTML của phần tử vi phạm, như axe trả về. */
  html: string
  /** Cặp màu `<chữ> on <nền>`, chỉ có ở rule tương phản. */
  colors?: string
}

export interface FoundViolation {
  rule: string
  elements: FoundElement[]
}

/** Phần kết quả axe mà cổng này đọc. */
interface AxeViolation {
  id: string
  nodes: { html: string; any: { data?: { fgColor?: string; bgColor?: string } | null }[] }[]
}

const CONTRAST_RULE = 'color-contrast'

/** Màu ở light mode chưa đạt 4.5:1, chờ Ticket 20. Badge `success` có hai nền lệch 1 đơn vị màu tuỳ nơi đặt. */
const WARNING_BADGE = '#fe9a00 on #fff5e6'
const SUCCESS_BADGE = '#00bc7d on #e5f8f2'
const SUCCESS_BADGE_ALT = '#00bc7d on #e6f8f2'
const ERROR_BADGE = '#fb2c36 on #ffeaeb'
const PRIMARY_BADGE = '#e11d48 on #fce8ed'
const TABLE_HEADER = '#62748e on #f1f5f9'

const DASHBOARD = [WARNING_BADGE, SUCCESS_BADGE, ERROR_BADGE, PRIMARY_BADGE, TABLE_HEADER]
const PRODUCT_LIST = [WARNING_BADGE, SUCCESS_BADGE_ALT, TABLE_HEADER]
const CATEGORY_TREE = [SUCCESS_BADGE, TABLE_HEADER]
const ORDER_DETAIL = [SUCCESS_BADGE_ALT, PRIMARY_BADGE, TABLE_HEADER]

/**
 * Cặp màu thiếu tương phản có sẵn khi dựng cổng này. Khoá là `<màn> <rộng> <theme>`.
 * Chỉ xoá mục khi đã sửa giao diện; không thêm mục để làm test xanh.
 */
export const KNOWN_CONTRAST: Record<string, readonly string[]> = {
  'dashboard 375 light': DASHBOARD,
  'dashboard 1280 light': DASHBOARD,
  'product-list 375 light': PRODUCT_LIST,
  'product-list 1280 light': PRODUCT_LIST,
  'category-tree 375 light': CATEGORY_TREE,
  'category-tree 1280 light': CATEGORY_TREE,
  'order-detail 375 light': ORDER_DETAIL,
  'order-detail 1280 light': ORDER_DETAIL,
}

/**
 * Vi phạm đã biết của đúng một phần tử có trên mọi màn sau đăng nhập, chờ Ticket 20: nút tài khoản hiện tên người dùng
 * nhưng `aria-label` là "Menu tài khoản". Phần tử khác, hoặc nút thứ hai cùng nhãn, vẫn là vi phạm mới.
 */
const KNOWN_ELEMENT = { rule: 'label-content-name-mismatch', html: 'aria-label="Menu tài khoản"' }

export function toFound({ id, nodes }: AxeViolation): FoundViolation {
  if (id !== CONTRAST_RULE) return { rule: id, elements: nodes.map(({ html }) => ({ html })) }
  return {
    rule: id,
    elements: nodes.map(({ html, any }) => {
      const data = any[0]?.data
      return { html, colors: data?.fgColor && data.bgColor ? `${data.fgColor} on ${data.bgColor}` : 'unknown colours' }
    }),
  }
}

/** Mô tả những vi phạm ngoài danh sách đã biết; rỗng là không có gì mới. */
export function newViolations(found: FoundViolation[], knownPairs: readonly string[]): string[] {
  return found.flatMap(({ rule, elements }) => {
    if (rule === CONTRAST_RULE) {
      const pairs = elements.map(({ colors }) => colors ?? 'unknown colours').filter((pair) => !knownPairs.includes(pair))
      return [...new Set(pairs)].map((pair) => `${rule}: ${pair}, ${pairs.filter((p) => p === pair).length} elements`)
    }
    const isKnownElement = rule === KNOWN_ELEMENT.rule && elements.some(({ html }) => html.includes(KNOWN_ELEMENT.html))
    const count = elements.length - (isKnownElement ? 1 : 0)
    return count > 0 ? [`${rule}: ${count} elements`] : []
  })
}

/** Cặp màu đã biết mà màn không còn vi phạm, nên xoá được khỏi danh sách. */
export function fixedPairs(found: FoundViolation[], knownPairs: readonly string[]): string[] {
  const failing = found.flatMap(({ elements }) => elements.map(({ colors }) => colors))
  return knownPairs.filter((pair) => !failing.includes(pair))
}
