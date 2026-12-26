import { browser as vibium } from 'vibium'
import assert from 'node:assert/strict'

const AUT = process.env.AUT_BASE_URL || 'https://automation-exercise.daisyladybug.com'

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  await page.go(AUT)

  assert.equal(await page.title(), 'automation-exercise | E-commerce Testing Sandbox')

  const heading = await page.find({ role: 'heading', text: 'Featured Products' })
  assert.ok(await heading.isVisible(), 'Featured Products heading is visible')

  const product = await page.find({ role: 'link', text: 'Wireless Headphones' })
  assert.equal(await product.attr('href'), '/products/prod_001')

  const button = await page.find({ role: 'link', text: 'Explore Products' })
  assert.ok(await button.isVisible(), 'Explore Products link is visible')

  console.log('All checks passed.')
} finally {
  await browser.stop()
}
