import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { computed, toValue } from 'vue'

import type { MaybeRefOrGetter } from 'vue'

import { useVouchersApi } from '@modules/vouchers/lib/api/vouchers.api'

import type { CreateVoucherBody, UpdateVoucherBody, VoucherListQuery } from '@modules/vouchers/lib/api/vouchers.api'

/** Mới nhất trước; tìm theo mã, lọc theo trạng thái hiện tại. */
export function useVouchersQuery(params: MaybeRefOrGetter<VoucherListQuery>) {
  const api = useVouchersApi()
  return useQuery({
    queryKey: computed(() => ['vouchers', 'list', toValue(params)]),
    meta: { errorContext: 'errorContext.vouchers.list' },
    queryFn: ({ signal }) => api.list(toValue(params), signal),
  })
}

export function useVoucherQuery(id: MaybeRefOrGetter<string>) {
  const api = useVouchersApi()
  return useQuery({
    queryKey: computed(() => ['vouchers', 'detail', toValue(id)]),
    meta: { errorContext: 'errorContext.vouchers.detail' },
    enabled: computed(() => !!toValue(id)),
    queryFn: ({ signal }) => api.detail(toValue(id), signal),
  })
}

/**
 * Tạo (không có id) hoặc sửa. Voucher đã dùng chỉ đổi được thời gian kết thúc, giới hạn và trạng thái kích hoạt.
 * 409 khi tạo là mã trùng (gắn vào field `code`); 409 khi sửa là field đã khoá sau lần dùng đầu, giữ toast mặc định.
 */
export function useSaveVoucherMutation(id: MaybeRefOrGetter<string>) {
  const api = useVouchersApi()
  const client = useQueryClient()
  return useMutation(() => {
    const voucherId = toValue(id)
    return {
      meta: {
        errorContext: 'errorContext.vouchers.save',
        errors: voucherId ? undefined : { 409: { field: 'code', message: 'vouchers.codeTaken' } },
      },
      mutationFn: (body: CreateVoucherBody | UpdateVoucherBody) => {
        if (voucherId) return api.update(voucherId, body)
        // Body tạo luôn có `code` (editor thêm khi chưa có id); thiếu là lỗi lập trình, không gửi request.
        if (!('code' in body)) throw new Error('Creating a voucher needs its code')
        return api.create(body)
      },
      onSuccess: () => client.invalidateQueries({ queryKey: ['vouchers'] }),
    }
  })
}

/** Chỉ xoá được Voucher chưa dùng; đã dùng thì chỉ vô hiệu hoá (API trả 409). */
export function useDeleteVoucherMutation() {
  const api = useVouchersApi()
  const client = useQueryClient()
  return useMutation({
    meta: { errorContext: 'errorContext.vouchers.delete' },
    mutationFn: (id: string) => api.remove(id),
    // Bỏ cache chi tiết thay vì refetch (Voucher đã xoá → 404), rồi làm mới danh sách.
    onSuccess: (_data, id) => {
      client.removeQueries({ queryKey: ['vouchers', 'detail', id] })
      return client.invalidateQueries({ queryKey: ['vouchers', 'list'] })
    },
  })
}
