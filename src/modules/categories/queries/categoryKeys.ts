/** Query key của module categories; giữ nguyên hình dạng key cũ để invalidate khớp. */
export const categoryKeys = {
  all: () => ['categories'] as const,
  list: () => ['categories', 'all'] as const,
  detail: (id: string) => ['categories', 'detail', id] as const,
}
