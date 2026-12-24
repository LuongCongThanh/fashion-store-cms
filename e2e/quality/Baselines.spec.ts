import { readdirSync } from 'node:fs'

import { expect, test } from '@playwright/test'

import { baselineNames, SCREENS } from './Screens.js'

test('the baseline folder holds one image per screen, width and theme, and no other', () => {
  const images = readdirSync('test/visual-snapshots').sort()

  expect(images).toEqual(
    SCREENS.flatMap(baselineNames)
      .map((name) => `${name}.png`)
      .sort(),
  )
})
