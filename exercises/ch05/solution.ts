import { browser as vibium } from 'vibium'
import assert from 'node:assert/strict'

const AUT = process.env.AUT_BASE_URL || 'https://automation-exercise.daisyladybug.com'

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  await page.go(`${AUT}/products/prod_001`)
  await page.find({ role: 'button', text: 'Add to Cart' }).click()
  await page.go(`${AUT}/cart`)
  await page.find({ text: '1 item · 1 product' })

  await page.find({ role: 'button', name: 'Remove Wireless Headphones from cart' }).click()
  await page.find({ text: 'Your Cart is Empty' })

  const rows = await page.findAll({ role: 'button', name: 'Remove Wireless Headphones from cart' }, { timeout: 500 })
  assert.equal(rows.length, 0)

  console.log('The cart is empty again.')
} finally {
  await browser.stop()
}
