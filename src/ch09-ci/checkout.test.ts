import { expect, it } from 'vitest'
import { AUT, useBrowser } from './setup'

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

const app = useBrowser()

it('buys one pair of headphones', async () => {
  const { page } = app
  await page.go(`${AUT}/products/prod_001`)
  await page.find({ role: 'button', text: 'Add to Cart' }).click()

  await page.go(`${AUT}/checkout`)
  for (const [name, value] of Object.entries(customer)) {
    await page.find({ css: `input[name=${name}]` }).fill(value)
  }
  await page.find({ role: 'button', text: 'Place Order' }).click()

  await page.find({ role: 'heading', text: 'Order Confirmed' })
  expect(await page.find({ css: '.receipt .name' }).text()).toBe('Wireless Headphones')
  expect(await page.find({ css: '.receipt .total span + span' }).text()).toBe('$97.98')
})
