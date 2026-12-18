import UChart from '@nuxt/ui/components/Chart.vue'
import { flushPromises } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import type { VueWrapper } from '@vue/test-utils'

import { plainSpaces } from '@testing/intl'
import { renderWithPlugins } from '@testing/render'

import BarChart from './BarChart.vue'

const points = [
  { label: 'T2', value: 142_000_000 },
  { label: 'T3', value: 274_000_000 },
  { label: 'T4', value: 151_000_000 },
]

interface ChartProps {
  type: string
  stacked: boolean
  legend: boolean
  data: { label: string; peak?: number; rest?: number }[]
  categories: { key: string; color: string }[]
}

/** UChart là component generic nên `props('key')` mất kiểu; đọc cả object rồi gán kiểu các prop cần kiểm. */
const chartProps = (wrapper: VueWrapper) => wrapper.findComponent(UChart).props() as unknown as ChartProps

async function renderChart(data = points) {
  const result = renderWithPlugins(BarChart, { props: { points: data, title: 'Doanh thu 7 ngày', format: 'money' } })
  await flushPromises()
  return result
}

describe('BarChart', () => {
  it('puts only the highest point in the primary series and the others in the accented series', async () => {
    const { wrapper } = await renderChart()
    const chart = chartProps(wrapper)
    expect(chart.type).toBe('bar')
    expect(chart.stacked).toBe(true)
    expect(chart.legend).toBe(false)
    expect(chart.data).toEqual([
      { label: 'T2', peak: undefined, rest: 142_000_000 },
      { label: 'T3', peak: 274_000_000, rest: undefined },
      { label: 'T4', peak: undefined, rest: 151_000_000 },
    ])
    const categories = chart.categories
    expect(categories.find((category) => category.key === 'peak')?.color).toBe('primary')
    expect(categories.find((category) => category.key === 'rest')?.color).toBe('var(--ui-bg-accented)')
  })

  it('marks only the first of two equal maxima as the peak', async () => {
    const { wrapper } = await renderChart([
      { label: 'T2', value: 5 },
      { label: 'T3', value: 5 },
    ])
    const rows = chartProps(wrapper).data
    expect(rows.filter((row) => row.peak !== undefined)).toHaveLength(1)
    expect(rows[0]?.peak).toBe(5)
  })

  it('summarises the highest point in words with its formatted value', async () => {
    const { wrapper } = await renderChart()
    const caption = wrapper.find('figure figcaption')
    expect(plainSpaces(caption.text())).toBe('Cao nhất T3: 274.000.000 ₫')
    expect(wrapper.find('figure').attributes('aria-label')).toBe('Doanh thu 7 ngày')
  })

  it('handles a single point as the peak', async () => {
    const { wrapper } = await renderChart([{ label: 'T2', value: 1 }])
    expect(chartProps(wrapper).data).toEqual([{ label: 'T2', peak: 1, rest: undefined }])
  })
})
