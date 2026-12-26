import { browser as vibium } from 'vibium'
import assert from 'node:assert/strict'

const AUT = process.env.AUT_BASE_URL || 'https://automation-exercise.daisyladybug.com'

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  await page.go(`${AUT}/products/prod_001`)
  await page.find({ role: 'button', text: 'Add to Cart' }).click()
  await page.go(`${AUT}/checkout`)

  await page.find({ role: 'button', text: 'Place Order' }).click()

  const messages = [
    '✗ First name required',
    '✗ Last name required',
    '✗ Valid email required',
    '✗ Valid phone required',
    '✗ Address required',
    '✗ City required',
    '✗ State required',
    '✗ Valid ZIP required',
    '✗ Cardholder name required',
    '✗ Valid card number required',
    '✗ Format MM/YY',
    '✗ Valid CVC required',
  ]

  for (const message of messages) {
    assert.ok(await page.find({ text: message }).isVisible(), message)
  }

  console.log(`All ${messages.length} error messages appear.`)
} finally {
  await browser.stop()
}
