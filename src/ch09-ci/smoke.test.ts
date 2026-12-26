import { describe, expect, it } from 'vitest'
import { AUT, useBrowser } from './setup'

describe('Smoke tests', () => {
  const app = useBrowser()

  it('shows the homepage', async () => {
    await app.page.go(AUT)
    expect(await app.page.find({ role: 'heading', text: 'Featured Products' }).isVisible()).toBe(true)
  })

  it('lists 12 products', async () => {
    await app.page.go(`${AUT}/products`)
    await app.page.find({ text: 'Showing 12 of 12 products' })
    expect(await app.page.findAll({ css: 'a[href*="/products/prod_"]' })).toHaveLength(12)
  })

  it('offers Add to Cart on a product page', async () => {
    await app.page.go(`${AUT}/products/prod_001`)
    expect(await app.page.find({ role: 'button', text: 'Add to Cart' }).isEnabled()).toBe(true)
  })
})
