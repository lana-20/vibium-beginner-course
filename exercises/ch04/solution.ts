import { browser as vibium } from 'vibium'
import assert from 'node:assert/strict'

const AUT = process.env.AUT_BASE_URL || 'https://automation-exercise.daisyladybug.com'

const customer = {
  firstName: 'Alex',
  lastName: 'Rivera',
  email: 'alex@example.com',
  phone: '5559876543',
  address: '789 Pine St',
  city: 'Seattle',
  state: 'WA',
  zipCode: '98101',
  cardName: 'Alex Rivera',
  cardNumber: '4111111111111111',
  cardExpiry: '06/30',
  cardCvc: '123',
}

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  await page.go(`${AUT}/products`)
  await page.find({ placeholder: 'Search products...' }).fill('coffee')
  await page.find({ text: 'Showing 1 of 12 products' })
  await page.find({ role: 'link', text: 'Coffee Maker' }).click()
  await page.waitForURL('**/products/prod_*')
  await page.find({ role: 'button', text: 'Add to Cart' }).click()

  await page.go(`${AUT}/checkout`)
  for (const [name, value] of Object.entries({ ...customer, cardExpiry: '0630' })) {
    await page.find({ css: `input[name=${name}]` }).fill(value)
  }
  await page.find({ role: 'button', text: 'Place Order' }).click()
  assert.ok(await page.find({ text: '✗ Format MM/YY' }).isVisible(), 'expiry error')

  await page.find({ css: 'input[name=cardExpiry]' }).fill(customer.cardExpiry)
  await page.find({ role: 'button', text: 'Place Order' }).click()
  await page.waitForURL('**/confirmation')

  console.log('Bad expiry date refused, good order placed.')
} finally {
  await browser.stop()
}
