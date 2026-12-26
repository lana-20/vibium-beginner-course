import { describe, it, beforeAll, afterAll, beforeEach, afterEach, expect } from 'vitest'
import { browser as vibium, type Browser, type BrowserContext, type Page } from 'vibium'
import { ProductsPage } from '../pages/ProductsPage'
import { CartPage } from '../pages/CartPage'

const AUT = process.env.AUT_BASE_URL || 'https://automation-exercise.daisyladybug.com'

describe('Products page', () => {
  let browser: Browser
  let context: BrowserContext
  let page: Page

  beforeAll(async () => {
    browser = await vibium.start({ headless: process.env.CI === 'true' })
  })

  afterAll(async () => {
    await browser.stop()
  })

  beforeEach(async () => {
    context = await browser.newContext()
    page = await context.newPage()
  })

  afterEach(async () => {
    await context.close()
  })

  it('shows 12 products by default', async () => {
    const products = new ProductsPage(page)
    await products.goto()
    expect(await products.productCount()).toBe(12)
  })

  it('filters to Electronics category', async () => {
    const products = new ProductsPage(page)
    await products.goto()
    await products.filterByCategory('Electronics')
    await products.waitForCount(3)
    expect(await products.isProductVisible('Wireless Headphones')).toBe(true)
    expect(await products.isProductVisible('Blue Cotton T-Shirt')).toBe(false)
  })

  it('search finds a product by name', async () => {
    const products = new ProductsPage(page)
    await products.goto()
    await products.search('yoga')
    await products.waitForCount(1)
    expect(await products.isProductVisible('Yoga Mat')).toBe(true)
    expect(await products.isProductVisible('Wireless Headphones')).toBe(false)
  })

  it('navigates to product detail on click', async () => {
    const products = new ProductsPage(page)
    await products.goto()
    await products.clickProduct('Wireless Headphones')
    await page.waitForURL('**/products/prod_001')
    expect((await page.url()).includes('/products/prod_001')).toBe(true)
  })

  it('adds a product to cart', async () => {
    await page.go(`${AUT}/products/prod_001`)
    const addBtn = await page.find({ role: 'button', text: 'Add to Cart' })
    await addBtn.click()
    await page.find({ text: '✓ Added to Cart' })

    const cart = new CartPage(page)
    await cart.goto()
    expect(await cart.itemCount()).toBe('1 item · 1 product')
    expect(await cart.subtotal()).toBe('$79.99')
  })
})
