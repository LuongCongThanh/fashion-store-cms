import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { toValue } from 'vue'

import type { MaybeRefOrGetter } from 'vue'

import { useCategoriesApi } from '@modules/categories/lib/api/categories.api'
import { categoryKeys } from '@modules/categories/lib/queries/categoryKeys'

import type { Category } from '@modules/categories/lib/api/categories.api'
import type { CategoryInput } from '@modules/categories/lib/schemas/category.schema'

/** Kéo-thả trong cây: đổi `parentId` bằng PATCH, cập nhật lạc quan rồi đọc lại. */
export function useMoveCategoryMutation() {
  const api = useCategoriesApi()
  const client = useQueryClient()
  return useMutation({
    meta: { errorContext: 'errorContext.categories.move' },
    mutationFn: (input: { id: string; parentId: string | null }) => api.update(input.id, { parentId: input.parentId }),
    onMutate: async (input) => {
      await client.cancelQueries({ queryKey: categoryKeys.list() })
      const previous = client.getQueryData<Category[]>(categoryKeys.list())
      client.setQueryData<Category[]>(categoryKeys.list(), (categories) =>
        categories?.map((category) =>
          category.id === input.id ? { ...category, parentId: input.parentId } : category,
        ),
      )
      return { previous }
    },
    onError: (_error, _input, context) => {
      if (context) client.setQueryData(categoryKeys.list(), context.previous)
    },
    onSettled: () => client.invalidateQueries({ queryKey: categoryKeys.all() }),
  })
}

export function useSaveCategoryMutation(id: MaybeRefOrGetter<string>) {
  const api = useCategoriesApi()
  const client = useQueryClient()
  return useMutation({
    meta: { errorHandling: 'local', errorContext: 'errorContext.categories.save' },
    mutationFn: (input: CategoryInput) => {
      const body = {
        name: input.name,
        description: input.description.trim(),
        parentId: input.parentId,
        sortOrder: input.sortOrder,
        isVisible: input.isVisible,
      }
      const categoryId = toValue(id)
      return categoryId ? api.update(categoryId, body) : api.create(body)
    },
    onSuccess: () => client.invalidateQueries({ queryKey: categoryKeys.all() }),
  })
}

/** API trả 409 khi Danh mục còn danh mục con hoặc Sản phẩm. */
export function useDeleteCategoryMutation() {
  const api = useCategoriesApi()
  const client = useQueryClient()
  return useMutation({
    meta: { errorHandling: 'local', errorContext: 'errorContext.categories.delete' },
    mutationFn: (id: string) => api.remove(id),
    onSuccess: () => client.invalidateQueries({ queryKey: categoryKeys.all() }),
  })
}
