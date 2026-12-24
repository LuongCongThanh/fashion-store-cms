import { expect } from '@playwright/test'

import type { Locator, Page } from '@playwright/test'

/** Thân trang (panel) không cuộn ngang: chỉ bảng và thanh lọc được cuộn trong khung của mình. */
export async function expectNoPageOverflow(page: Page) {
  const overflow = await page.getByRole('table').evaluate((table) => {
    const wider: string[] = []
    for (let el = table.parentElement?.parentElement; el; el = el.parentElement)
      if (el.scrollWidth > el.clientWidth) wider.push(el.className)
    return wider
  })
  expect(overflow).toEqual([])
}

/** Tâm của mọi control nằm trong chiều cao của control đầu: cả thanh nằm trên một dòng. */
export async function expectOneLine(controls: Locator[]) {
  const [first, ...rest] = await Promise.all(controls.map((control) => control.boundingBox()))
  if (!first) throw new Error('Control đầu tiên không hiển thị')
  for (const box of rest) {
    const middle = (box?.y ?? 0) + (box?.height ?? 0) / 2
    expect(middle).toBeGreaterThan(first.y)
    expect(middle).toBeLessThan(first.y + first.height)
  }
}

/** Control xếp dòng, cùng độ rộng và không phần nào bị viewport hay khung cuộn che. */
export async function expectStacked(controls: Locator[]) {
  let bottom = 0
  let width: number | undefined
  for (const control of controls) {
    await expect(control).toBeInViewport({ ratio: 1 })
    const box = await control.boundingBox()
    width ??= box?.width
    expect(box?.width).toBe(width)
    expect(box?.y ?? 0).toBeGreaterThanOrEqual(bottom)
    bottom = (box?.y ?? 0) + (box?.height ?? 0)
  }
}

/** Trình duyệt làm tròn vị trí cuộn tới pixel nguyên, nên mép có thể lệch dưới 1px. */
const SUBPIXEL = 1

/** Phần tử nằm trọn trong khung của `frame` theo chiều ngang, sau khi font tải xong và bố cục đứng yên. */
export async function expectInsideFrame(frame: Locator, items: Locator[]) {
  await expect(async () => {
    const outer = await frame.boundingBox()
    if (!outer) throw new Error('Khung không hiển thị')
    for (const item of items) {
      const box = await item.boundingBox()
      expect(box?.x ?? -Infinity).toBeGreaterThan(outer.x - SUBPIXEL)
      expect((box?.x ?? Infinity) + (box?.width ?? 0)).toBeLessThan(outer.x + outer.width + SUBPIXEL)
    }
  }).toPass({ timeout: 5000 })
}

/** `right` không che phần nào của `left` (VD cột ghim với cột bên trái nó). */
export async function expectNotCovered(left: Locator, right: Locator) {
  const [item, cover] = await Promise.all([left.boundingBox(), right.boundingBox()])
  expect((item?.x ?? Infinity) + (item?.width ?? 0)).toBeLessThanOrEqual(cover?.x ?? 0)
}

/** Khung cuộn của bảng. */
export const tableFrame = (page: Page) => page.getByRole('table').locator('..')
