import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { toValue } from 'vue'

import type { MaybeRefOrGetter } from 'vue'

import { useCategoriesApi } from '@modules/categories/lib/api/categories.api'
import { categoryKeys } from '@modules/categories/lib/queries/categoryKeys'

import type { Category } from '@modules/categories/lib/api/categories.api'
import type { CategoryInput } from '@modules/categories/lib/schemas/category.schema'
import type { CategoryPatch } from '@modules/categories/lib/schemas/categoryTree'

/**
 * Di chuyển trong cây (kéo-thả hoặc menu): PATCH lần lượt từng Category, cập nhật lạc quan rồi đọc lại.
 * API không có lệnh gộp: PATCH giữa chừng lỗi thì các PATCH trước đã lưu, lần đọc lại đưa cây về đúng Backend.
 */
export function useMoveCategoryMutation() {
  const api = useCategoriesApi()
  const client = useQueryClient()
  return useMutation({
    meta: { errorContext: 'errorContext.categories.move' },
    mutationFn: async (patches: CategoryPatch[]) => {
      for (const { id, ...body } of patches) await api.update(id, body)
    },
    onMutate: async (patches) => {
      await client.cancelQueries({ queryKey: categoryKeys.list() })
      const previous = client.getQueryData<Category[]>(categoryKeys.list())
      client.setQueryData<Category[]>(categoryKeys.list(), (categories) =>
        categories?.map((category) => ({ ...category, ...patches.find((patch) => patch.id === category.id) })),
      )
      return { previous }
    },
    onError: (_error, _patches, context) => {
      if (context) client.setQueryData(categoryKeys.list(), context.previous)
    },
    onSettled: () => client.invalidateQueries({ queryKey: categoryKeys.all() }),
  })
}

export function useSaveCategoryMutation(id: MaybeRefOrGetter<string>) {
  const api = useCategoriesApi()
  const client = useQueryClient()
  return useMutation(() => {
    const categoryId = toValue(id)
    return {
      meta: {
        errorContext: 'errorContext.categories.save',
        errors: categoryId ? undefined : { 409: { field: 'name', message: 'categories.nameTaken' } },
      },
      mutationFn: (input: CategoryInput) => {
        const body = {
          name: input.name,
          description: input.description.trim(),
          parentId: input.parentId,
          sortOrder: input.sortOrder,
          isVisible: input.isVisible,
        }
        return categoryId ? api.update(categoryId, body) : api.create(body)
      },
      onSuccess: () => client.invalidateQueries({ queryKey: categoryKeys.all() }),
    }
  })
}

/** API trả 409 khi Danh mục còn danh mục con hoặc Sản phẩm. */
export function useDeleteCategoryMutation() {
  const api = useCategoriesApi()
  const client = useQueryClient()
  return useMutation({
    meta: {
      errorContext: 'errorContext.categories.delete',
      errors: { 409: { state: 'deleteBlocked' } },
    },
    mutationFn: (id: string) => api.remove(id),
    onSuccess: () => client.invalidateQueries({ queryKey: categoryKeys.all() }),
  })
}
