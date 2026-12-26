import { browser as vibium } from 'vibium'
import assert from 'node:assert/strict'

const AUT = process.env.AUT_BASE_URL || 'https://automation-exercise.daisyladybug.com'

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  await page.go(`${AUT}/products/prod_001`)

  const heading = await page.find({ role: 'heading', text: 'Wireless Headphones' })
  assert.equal(await heading.text(), 'Wireless Headphones')

  const addToCart = await page.find({ role: 'button', text: 'Add to Cart' })
  assert.ok(await addToCart.isVisible(), 'Add to Cart is visible')
  assert.ok(await addToCart.isEnabled(), 'Add to Cart is enabled')

  const productsLink = await page.find({ role: 'link', text: 'Products' })
  assert.equal(await productsLink.attr('href'), '/products')

  console.log('All checks passed.')
} finally {
  await browser.stop()
}
