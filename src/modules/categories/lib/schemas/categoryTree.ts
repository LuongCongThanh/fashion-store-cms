import type { Category } from '@modules/categories/lib/api/categories.api'

export function categoryParentOptions(categories: Category[], id: string) {
  const excluded = new Set([id])
  let changed = true
  while (changed) {
    changed = false
    for (const category of categories) {
      if (category.parentId && excluded.has(category.parentId) && !excluded.has(category.id)) {
        excluded.add(category.id)
        changed = true
      }
    }
  }
  return categories.filter((category) => !excluded.has(category.id))
}

export type CategoryMove = 'up' | 'down' | 'in' | 'out'

/** Phần đổi của một Category khi di chuyển; mỗi phần tử là một PATCH. */
export interface CategoryPatch {
  id: string
  parentId?: string | null
  sortOrder?: number
}

/** Thứ tự cùng cấp: `sortOrder`, trùng thì theo tên. */
export function compareCategories(a: Category, b: Category) {
  return a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, 'vi')
}

/**
 * Các PATCH để di chuyển Category một bước; rỗng khi không di chuyển được.
 * `sortOrder` mặc định 0 nên hay trùng: số được đẩy tăng dần, và chỉ Category đổi số mới có PATCH.
 */
export function planCategoryMove(categories: Category[], id: string, move: CategoryMove): CategoryPatch[] {
  const childrenOf = (parentId: string | null) =>
    categories.filter((category) => category.parentId === parentId).sort(compareCategories)
  const item = categories.find((category) => category.id === id)
  if (!item) return []
  const siblings = childrenOf(item.parentId)
  const index = siblings.indexOf(item)

  if (move === 'up' || move === 'down') {
    const neighbour = siblings[move === 'up' ? index - 1 : index + 1]
    if (!neighbour) return []
    const ordered = siblings.map((category) =>
      category === item ? neighbour : category === neighbour ? item : category,
    )
    return renumber(
      ordered,
      siblings.map((category) => category.sortOrder),
    )
  }

  const parent = move === 'in' ? siblings[index - 1] : categories.find((category) => category.id === item.parentId)
  if (!parent) return []
  const parentId = move === 'in' ? parent.id : parent.parentId
  const ordered = childrenOf(parentId)
  ordered.splice(move === 'in' ? ordered.length : ordered.indexOf(parent) + 1, 0, item)
  const patches = renumber(
    ordered,
    ordered.map((category) => (category === item ? 0 : category.sortOrder)),
  )
  const own = patches.find((patch) => patch.id === id)
  return [{ ...own, id, parentId }, ...patches.filter((patch) => patch !== own)]
}

/** Gán `values` theo thứ tự, đẩy lên khi chưa lớn hơn số đứng trước. */
function renumber(ordered: Category[], values: number[]): CategoryPatch[] {
  let previous = -1
  return ordered.flatMap((category, index) => {
    previous = Math.max(previous + 1, values[index] ?? 0)
    return previous === category.sortOrder ? [] : [{ id: category.id, sortOrder: previous }]
  })
}
