import { afterEach, beforeEach, expect, it } from 'vitest'
import type { Browser, Page } from 'vibium'
import { CartPage } from '../../src/ch06-organizing/pages/CartPage'
import { AUT, startBrowser } from '../../src/ch09-ci/setup'

let browser: Browser
let page: Page

beforeEach(async () => {
  browser = await startBrowser()
  page = await (await browser.newContext()).newPage()
})

afterEach(async () => {
  await browser.stop()
})

it('goes back to one item after a plus and a minus', async () => {
  await page.go(`${AUT}/products/prod_001`)
  await page.find({ role: 'button', text: 'Add to Cart' }).click()

  const cart = new CartPage(page)
  await cart.goto()
  await cart.increaseQuantity('Wireless Headphones')
  await page.find({ text: '2 items · 1 product' })
  await cart.decreaseQuantity('Wireless Headphones')
  await page.find({ text: '1 item · 1 product' })

  expect(await cart.subtotal()).toBe('$79.99')
})
