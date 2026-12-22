/** Query key của module products; giữ nguyên hình dạng key cũ để invalidate khớp. */
export const productKeys = {
  lists: () => ['products', 'list'] as const,
  list: (params: unknown) => ['products', 'list', params] as const,
  detail: (id: string) => ['products', 'detail', id] as const,
  salePrices: (productId: string) => ['products', 'sale-prices', productId] as const,
  /** Mutation key: mỗi lần upload là một mutation riêng trong cache, đọc lại theo màu (`useMutationState`). */
  uploadImage: (productId: string) => ['products', 'upload-image', productId] as const,
}
