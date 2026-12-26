import { browser as vibium } from 'vibium'
import assert from 'node:assert/strict'

const AUT = process.env.AUT_BASE_URL || 'https://automation-exercise.daisyladybug.com'

const customer = {
  firstName: 'Jane',
  lastName: 'Smith',
  email: 'jane@example.com',
  phone: '5551234567',
  address: '456 Oak Ave',
  city: 'Portland',
  state: 'OR',
  zipCode: '97201',
  cardName: 'Jane Smith',
  cardNumber: '4111111111111111',
  cardExpiry: '12/30',
  cardCvc: '999',
}

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  // The checkout form only appears when the cart has something in it
  await page.go(`${AUT}/products/prod_001`)
  await page.find({ role: 'button', text: 'Add to Cart' }).click()

  await page.go(`${AUT}/checkout`)
  for (const [name, value] of Object.entries(customer)) {
    await page.find({ css: `input[name=${name}]` }).fill(value)
  }
  assert.equal(await page.find({ css: 'input[name=email]' }).value(), customer.email)

  await page.find({ role: 'button', text: 'Place Order' }).click()
  await page.waitForURL('**/confirmation')

  console.log('Order placed.')
} finally {
  await browser.stop()
}
