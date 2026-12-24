import { expect, test } from '@playwright/test'

import { openScreen, SCREENS, THEMES } from './Screens.js'

/** Số pixel nội dung nằm dưới phần nhìn thấy: của trang (Login) hoặc của khung cuộn lớn nhất (màn trong app). */
function hiddenBelow(): number {
  const panels = Array.from(document.querySelectorAll('*')).filter(
    (element) =>
      element === document.scrollingElement || ['auto', 'scroll'].includes(getComputedStyle(element).overflowY),
  )
  return Math.max(0, ...panels.map((element) => element.scrollHeight - element.clientHeight))
}

/** Số pixel nội dung tràn khỏi mép phải trang; đo cả khung cuộn chứa tiêu đề vì app cuộn trong khung, không cuộn trang. */
function hiddenAside(): number {
  let widest = 0
  for (const heading of Array.from(document.querySelectorAll('h1')))
    for (let element: Element | null = heading; element; element = element.parentElement)
      widest = Math.max(widest, element.scrollWidth - element.clientWidth)
  return widest
}

for (const screen of SCREENS)
  for (const width of screen.widths)
    for (const theme of THEMES)
      test(`TC-FIX-001: ${screen.title} renders from fixtures only at ${width}px in ${theme}`, async ({ page }) => {
        const opened = await openScreen(page, screen, width, theme)

        expect(opened.leaks).toEqual([])
        expect(opened.pageErrors).toEqual([])
        expect(await page.evaluate(hiddenAside)).toBe(0)
        // Khung cuộn còn nội dung bên dưới thì ảnh chuẩn bị cắt: tăng `height` của màn trong Screens.ts.
        if (!screen.open) expect(await page.evaluate(hiddenBelow)).toBe(0)
      })
