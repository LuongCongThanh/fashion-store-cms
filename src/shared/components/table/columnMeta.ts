/** `meta` dùng chung cho cột của bảng nghiệp vụ (DESIGN.md mục Bảng, Ưu tiên cột ở `sm`). */

/** Cột chỉ hiện từ `sm`. */
export const HIDDEN_SM = { class: { th: 'hidden sm:table-cell', td: 'hidden sm:table-cell' } }

/** Cột mã hoặc tên: dưới `sm` nhận phần rộng còn lại và tự cắt, để Trạng thái luôn thấy đủ dù nhãn dài ngắn khác nhau theo ngôn ngữ. */
export const FILL_SM = { class: { th: 'max-sm:pe-2', td: 'max-sm:w-full max-sm:max-w-0 max-sm:pe-2' } }

/** Cột Trạng thái: lề hẹp hơn dưới `sm`. */
export const STATUS_SM = { class: { th: 'max-sm:px-2', td: 'max-sm:px-2' } }

/**
 * Cột thao tác ghim mép phải khung; nền đục để cột cuộn bên dưới không lộ ra.
 * Hover: màu đục bằng đúng màu của dòng (`DataTable` → `tr`) phủ lên nền, đổi cùng nhịp với dòng.
 */
export const PINNED_RIGHT = {
  class: {
    th: 'sticky right-0 bg-elevated max-sm:w-12 max-sm:px-1 sm:w-28 text-center',
    td: 'sticky right-0 bg-default transition-colors duration-150 motion-reduce:transition-none [tr:hover>&]:bg-[color-mix(in_srgb,var(--ui-bg-elevated)_50%,var(--ui-bg))] max-sm:px-1 text-center',
  },
}
