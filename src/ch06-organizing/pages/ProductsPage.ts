import type { Page } from 'vibium'

const AUT = process.env.AUT_BASE_URL || 'https://automation-exercise.daisyladybug.com'
const CARDS = { css: 'a[href*="/products/prod_"]' }

export class ProductsPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.go(`${AUT}/products`)
  }

  async search(query: string) {
    const input = await this.page.find({ placeholder: 'Search products...' })
    await input.fill(query)
  }

  async filterByCategory(category: string) {
    const select = await this.page.find({ css: 'select:has(option[value="Electronics"])' })
    await select.selectOption(category)
  }

  async sortBy(option: string) {
    const select = await this.page.find({ css: 'select:has(option[value="price-low"])' })
    await select.selectOption(option)
  }

  async waitForCount(count: number) {
    await this.page.find({ text: `Showing ${count} of 12 products` })
  }

  async productCount() {
    return (await this.page.findAll(CARDS)).length
  }

  async isProductVisible(name: string) {
    const matches = await this.page.findAll({ text: name }, { timeout: 1000 })
    return matches.length > 0 && matches[0].isVisible()
  }

  async clickProduct(name: string) {
    const card = await this.page.find({ role: 'link', text: name })
    await card.click()
  }
}
