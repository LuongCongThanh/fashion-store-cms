import type { Locator, Page } from '@playwright/test'

import { mockApi } from '../MockApi.js'
import { ACCOUNT, payload } from './Fixtures.js'
import { ICON_HOST, iconResponse } from './Icons.js'

export type Theme = 'dark' | 'light'
export type Width = 375 | 768 | 1280

export interface Screen {
  name: string
  title: string
  visualId: string
  axeId: string
  path: string
  guest?: boolean
  widths: readonly Width[]
  /** App cuộn trong khung, nên viewport phải đủ cao để chụp hết nội dung. */
  height: Record<Width, number>
  /** Phần hiện ra khi dữ liệu đã tải xong. */
  ready: (page: Page) => Locator
  open?: (page: Page) => Promise<void>
}

export const THEMES: readonly Theme[] = ['light', 'dark']
const ALL_WIDTHS: readonly Width[] = [375, 768, 1280]
const DEFAULT_HEIGHT: Record<Width, number> = { 375: 900, 768: 900, 1280: 900 }

/** Mã TC viết nguyên văn vì công cụ kiểm tra tìm chúng trong source. */
export const SCREENS: readonly Screen[] = [
  {
    name: 'login',
    title: 'Login',
    visualId: 'TC-VIS-001',
    axeId: 'TC-AXE-001',
    path: '/login',
    guest: true,
    widths: ALL_WIDTHS,
    height: DEFAULT_HEIGHT,
    ready: (page) => page.getByRole('heading', { name: 'Đăng nhập' }),
  },
  {
    name: 'dashboard',
    title: 'Dashboard',
    visualId: 'TC-VIS-002',
    axeId: 'TC-AXE-002',
    path: '/',
    widths: ALL_WIDTHS,
    height: { 375: 1800, 768: 1700, 1280: 1100 },
    ready: (page) => page.getByText('Hết', { exact: true }),
  },
  {
    name: 'product-list',
    title: 'Product list',
    visualId: 'TC-VIS-003',
    axeId: 'TC-AXE-003',
    path: '/products',
    widths: ALL_WIDTHS,
    height: { 375: 1820, 768: 1520, 1280: 1520 },
    ready: (page) => page.getByRole('row').nth(20),
  },
  {
    name: 'product-edit',
    title: 'Product edit',
    visualId: 'TC-VIS-004',
    axeId: 'TC-AXE-004',
    path: '/products/product-0/edit',
    widths: ALL_WIDTHS,
    height: { 375: 1200, 768: 1150, 1280: 900 },
    ready: (page) => page.getByRole('button', { name: 'Lưu', exact: true }),
  },
  {
    name: 'category-tree',
    title: 'Category tree',
    visualId: 'TC-VIS-005',
    axeId: 'TC-AXE-005',
    path: '/categories',
    widths: ALL_WIDTHS,
    height: { 375: 1000, 768: 1000, 1280: 1000 },
    ready: (page) => page.getByText('Nhóm 9', { exact: true }),
  },
  {
    name: 'order-detail',
    title: 'Order detail',
    visualId: 'TC-VIS-006',
    axeId: 'TC-AXE-006',
    path: '/orders/order-1',
    widths: ALL_WIDTHS,
    height: { 375: 2850, 768: 1700, 1280: 1100 },
    ready: (page) => page.getByRole('heading', { level: 1, name: 'ORD-2026-000001' }),
  },
  {
    name: 'app-shell-mobile',
    title: 'App shell mobile',
    visualId: 'TC-VIS-007',
    axeId: 'TC-AXE-007',
    path: '/',
    widths: [375, 768],
    height: DEFAULT_HEIGHT,
    ready: (page) => page.getByText('Hết', { exact: true }),
    open: async (page) => {
      await page.getByRole('button', { name: 'Mở thanh bên' }).click()
      await page.getByRole('dialog').getByRole('link', { name: 'Sản phẩm' }).waitFor()
    },
  },
]

/** Tên ảnh chuẩn (không đuôi) của một màn. */
export function baselineNames({ name, widths }: Screen): string[] {
  return widths.flatMap((width) => THEMES.map((theme) => `${name}-${width}-${theme}`))
}

export interface OpenedScreen {
  /** Request ra ngoài app, path API chưa có fixture hoặc icon không có trong package. */
  leaks: string[]
  pageErrors: string[]
}

/**
 * Dựng lại layout của bảng. Chữ trong ô ghim (sticky) có lúc giữ vị trí lẻ pixel của lần vẽ đầu, nên ảnh lệch vài chục
 * pixel giữa các lần chạy dù layout như nhau; chờ thêm frame không hết.
 */
function rebuildTables() {
  for (const table of Array.from(document.querySelectorAll('table'))) {
    table.style.display = 'none'
    table.getBoundingClientRect()
    table.style.display = ''
  }
}

/** Mở một màn ở trạng thái cố định: giờ, theme, dữ liệu, icon và font đã sẵn sàng. */
export async function openScreen(page: Page, screen: Screen, width: Width, theme: Theme): Promise<OpenedScreen> {
  const opened: OpenedScreen = { leaks: [], pageErrors: [] }
  page.on('pageerror', (error) => opened.pageErrors.push(error.message))
  await page.setViewportSize({ width, height: screen.height[width] })
  await page.clock.setFixedTime(new Date('2026-06-15T03:00:00Z'))
  await page.addInitScript((mode) => {
    localStorage.setItem('cms.colorMode', mode)
  }, theme)

  // Route đăng ký sau được hỏi trước: chặn mọi host lạ, rồi icon, phiên đăng nhập và dữ liệu.
  await page.route(
    (url) => url.protocol.startsWith('http') && url.hostname !== 'localhost',
    (route) => {
      opened.leaks.push(route.request().url())
      return route.abort()
    },
  )
  await page.route(`${ICON_HOST}/**`, (route) => {
    const json = iconResponse(new URL(route.request().url()))
    opened.leaks.push(...json.not_found.map((name) => `unknown icon: ${name}`))
    return route.fulfill({ json })
  })
  await mockApi(page, { role: screen.guest ? undefined : 'ADMIN' })
  await page.route(
    (url) => url.pathname.startsWith('/api/') && !url.pathname.endsWith('/auth/refresh'),
    (route) => {
      const url = new URL(route.request().url())
      if (url.pathname.endsWith('/me')) return route.fulfill({ json: ACCOUNT })
      const json = payload(url)
      if (json === undefined) opened.leaks.push(`no fixture: ${url.pathname}${url.search}`)
      return route.fulfill({ json: json ?? [] })
    },
  )

  await page.goto(screen.path)
  await screen.ready(page).waitFor()
  await screen.open?.(page)
  await page.waitForLoadState('networkidle')
  await page.evaluate(() => document.fonts.ready)
  await page.evaluate(rebuildTables)
  return opened
}
