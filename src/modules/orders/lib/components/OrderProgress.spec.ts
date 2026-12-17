// Component thuần hiển thị trạng thái, không gọi API.
import { expect, it } from 'vitest'

import { renderWithPlugins } from '@testing/render'

import OrderProgress from './OrderProgress.vue'

function renderProgress(status: string) {
  return renderWithPlugins(OrderProgress, { props: { status } }).wrapper
}

it('marks the current status step with aria-current=step and the earlier steps as done', () => {
  const wrapper = renderProgress('PLACED')
  const steps = wrapper.findAll('ol > li')
  expect(wrapper.find('ol').attributes('aria-label')).toBe('Tiến trình đơn hàng')
  expect(steps).toHaveLength(7)
  const current = wrapper.find('[aria-current="step"]')
  expect(current.text()).toContain('Chờ xác nhận')
  expect(wrapper.findAll('[aria-current]')).toHaveLength(1)
  expect(steps.at(0)?.attributes('data-state')).toBe('done')
  expect(steps.at(1)?.attributes('data-state')).toBe('current')
  expect(steps.at(2)?.attributes('data-state')).toBe('upcoming')
})

it.each([
  ['PENDING_PAYMENT', 0, 'Chờ thanh toán'],
  ['PACKING', 3, 'Đang đóng gói'],
  ['COMPLETED', 6, 'Hoàn tất'],
])('puts %s on step %i', (status, index, label) => {
  const wrapper = renderProgress(status)
  const steps = wrapper.findAll('ol > li')
  expect(steps.at(index)?.attributes('aria-current')).toBe('step')
  expect(steps.at(index)?.text()).toContain(label)
  expect(steps.slice(0, index).every((step) => step.attributes('data-state') === 'done')).toBe(true)
})

it.each([
  ['CANCELLED', 'Đơn hàng đã bị huỷ'],
  ['RETURNED_TO_SENDER', 'Đơn hàng đã được hoàn về người gửi'],
])('hides the step list and shows an alert for the final status %s', (status, message) => {
  const wrapper = renderProgress(status)
  expect(wrapper.find('ol').exists()).toBe(false)
  expect(wrapper.findAll('[role="status"]').map((node) => node.text())).toContain(message)
})

it('gives every step an equal bar, filled up to the current step and empty after it', () => {
  const wrapper = renderProgress('PACKING')
  const bars = wrapper.findAll('ol > li [data-bar]')
  expect(bars).toHaveLength(7)
  expect(bars.slice(0, 4).every((bar) => bar.classes().includes('bg-primary'))).toBe(true)
  expect(bars.slice(4).every((bar) => bar.classes().includes('bg-accented'))).toBe(true)
  const upcoming = wrapper.findAll('[data-state="upcoming"]')
  expect(upcoming.some((step) => step.html().includes('text-dimmed'))).toBe(false)
})
