import { AxeBuilder } from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

import { fixedPairs, KNOWN_CONTRAST, newViolations, toFound } from './KnownViolations.js'
import { openScreen, SCREENS, THEMES } from './Screens.js'

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']

for (const screen of SCREENS)
  for (const width of screen.widths.filter((value) => value !== 768))
    for (const theme of THEMES)
      test(`${screen.axeId}: ${screen.title} has no new axe violation at ${width}px in ${theme}`, async ({ page }) => {
        await openScreen(page, screen, width, theme)

        const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze()
        const found = violations.map(toFound)
        const known = KNOWN_CONTRAST[`${screen.name} ${width} ${theme}`] ?? []
        await test.info().attach('axe-violations.json', {
          body: JSON.stringify(violations, null, 2),
          contentType: 'application/json',
        })
        for (const { rule, elements } of found) {
          test.info().annotations.push({ type: 'axe', description: `${rule}: ${elements.length} elements` })
        }

        for (const pair of fixedPairs(found, known)) {
          test.info().annotations.push({ type: 'axe', description: `${pair} no longer fails: remove it from KnownViolations.ts` })
        }

        expect(newViolations(found, known)).toEqual([])
      })
