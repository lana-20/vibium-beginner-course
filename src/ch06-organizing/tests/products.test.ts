import { describe, expect, it } from 'vitest'
import { ProductsPage } from '../pages/ProductsPage'
import { CartPage } from '../pages/CartPage'
import { AUT, useBrowser } from '../setup'

describe('Products page', () => {
  const app = useBrowser()

  it('shows 12 products by default', async () => {
    const products = new ProductsPage(app.page)
    await products.goto()
    await products.waitForCount(12)
    expect(await products.productCount()).toBe(12)
  })

  it('filters to Electronics category', async () => {
    const products = new ProductsPage(app.page)
    await products.goto()
    await products.filterByCategory('Electronics')
    await products.waitForCount(3)
    expect(await products.isProductVisible('Wireless Headphones')).toBe(true)
    expect(await products.isProductVisible('Blue Cotton T-Shirt')).toBe(false)
  })

  it('search finds a product by name', async () => {
    const products = new ProductsPage(app.page)
    await products.goto()
    await products.search('yoga')
    await products.waitForCount(1)
    expect(await products.isProductVisible('Yoga Mat')).toBe(true)
    expect(await products.isProductVisible('Wireless Headphones')).toBe(false)
  })

  it('navigates to product detail on click', async () => {
    const products = new ProductsPage(app.page)
    await products.goto()
    await products.clickProduct('Wireless Headphones')
    await app.page.waitForURL('**/products/prod_001')
    expect((await app.page.url()).includes('/products/prod_001')).toBe(true)
  })

  it('adds a product to cart', async () => {
    await app.page.go(`${AUT}/products/prod_001`)
    const addBtn = await app.page.find({ role: 'button', text: 'Add to Cart' })
    await addBtn.click()
    await app.page.find({ text: '✓ Added to Cart' })

    const cart = new CartPage(app.page)
    await cart.goto()
    expect(await cart.itemCount()).toBe('1 item · 1 product')
    expect(await cart.subtotal()).toBe('$79.99')
  })
})
