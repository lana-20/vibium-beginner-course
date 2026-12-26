import type { Page } from 'vibium'

const AUT = process.env.AUT_BASE_URL || 'https://automation-exercise.daisyladybug.com'

export class CartPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.go(`${AUT}/cart`)
  }

  async itemCount() {
    const count = await this.page.find({ css: 'main h1 + p' })
    return count.text()
  }

  async subtotal() {
    const value = await this.page.find({ css: 'aside[aria-label="Order summary"] span + span' })
    return value.text()
  }

  async increaseQuantity(productName: string) {
    const btn = await this.page.find({ role: 'button', name: `Increase ${productName} quantity` })
    await btn.click()
  }

  async decreaseQuantity(productName: string) {
    const btn = await this.page.find({ role: 'button', name: `Decrease ${productName} quantity` })
    await btn.click()
  }

  async proceedToCheckout() {
    const link = await this.page.find({ role: 'link', text: 'Proceed to Checkout' })
    await link.click()
  }
}
