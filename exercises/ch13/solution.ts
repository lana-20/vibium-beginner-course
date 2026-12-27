import { browser as vibium } from 'vibium'
import assert from 'node:assert/strict'

const AUT = process.env.AUT_BASE_URL || 'https://automation-exercise.daisyladybug.com'

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  await page.go(`${AUT}/products`)
  await page.find({ placeholder: 'Search products...' }).fill('coffee')
  await page.find({ text: 'Showing 1 of 12 products' })

  assert.ok(await page.find({ text: 'Coffee Maker' }).isVisible(), 'Coffee Maker is listed')
  const others = await page.findAll({ text: 'Wireless Headphones' }, { timeout: 500 })
  assert.equal(others.length, 0)

  console.log('Search shows only the coffee maker.')
} finally {
  await browser.stop()
}
