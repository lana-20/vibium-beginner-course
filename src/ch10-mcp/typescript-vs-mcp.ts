import { browser as vibium } from 'vibium'
import assert from 'node:assert/strict'

const AUT = process.env.AUT_BASE_URL || 'https://automation-exercise.daisyladybug.com'

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  await page.go(`${AUT}/products`)
  await page.find({ css: 'select:has(option[value="Electronics"])' }).selectOption('Electronics')
  await page.find({ text: 'Showing 3 of 12 products' })

  const names = await page.findAll({ css: 'a[href*="/products/prod_"] h3' })
  assert.equal(names.length, 3)
  for (const name of names) console.log(await name.text())
} finally {
  await browser.stop()
}
