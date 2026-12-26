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

  await page.find({ role: 'button', name: 'Increase Wireless Headphones quantity' }).click()
  await page.find({ text: '2 items · 1 product' })

  const summary = await page.find({ css: 'aside[aria-label="Order summary"]' })
  const text = await summary.text()
  assert.match(text, /159\.98/, 'subtotal: 2 × $79.99')
  assert.match(text, /16\.00/, 'tax: 10%')
  assert.match(text, /175\.98/, 'total, with free shipping over $100')

  console.log('The cart adds up.')
} finally {
  await browser.stop()
}
