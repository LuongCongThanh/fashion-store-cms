import { expect, test } from '@playwright/test'

import { openScreen, SCREENS, THEMES } from './Screens.js'

for (const screen of SCREENS)
  for (const width of screen.widths)
    for (const theme of THEMES)
      test(`${screen.visualId}: ${screen.title} matches its baseline at ${width}px in ${theme}`, async ({ page }) => {
        await openScreen(page, screen, width, theme)

        await expect(page).toHaveScreenshot(`${screen.name}-${width}-${theme}.png`)
      })
