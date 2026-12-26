import { browser as vibium } from 'vibium'
import assert from 'node:assert/strict'

const AUT = process.env.AUT_BASE_URL || 'https://automation-exercise.daisyladybug.com'

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  await page.go(`${AUT}/products`)

  const heading = await page.find({ role: 'heading', text: 'All Products' })
  assert.ok(await heading.isVisible(), 'heading is visible')

  const product = await page.find({ role: 'link', text: 'Wireless Headphones' })
  assert.ok(await product.isVisible(), 'product is visible')

  const search = await page.find({ placeholder: 'Search products...' })
  assert.ok(await search.isEnabled(), 'search box is enabled')

  console.log('All checks passed.')
} finally {
  await browser.stop()
}
