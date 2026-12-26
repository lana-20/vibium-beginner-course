import { browser as vibium } from 'vibium'
import assert from 'node:assert/strict'

const AUT = process.env.AUT_BASE_URL || 'https://automation-exercise.daisyladybug.com'

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  await page.go(`${AUT}/products`)

  const search = await page.find({ placeholder: 'Search products...' })
  await search.fill('headphones')
  await page.find({ text: 'Showing 1 of 12 products' })
  console.log('Search works.')

  await search.fill('')
  const category = await page.find({ css: 'select:has(option[value="Electronics"])' })
  await category.selectOption('Electronics')
  await page.find({ text: 'Showing 3 of 12 products' })
  console.log('Category menu works.')

  const sort = await page.find({ css: 'select:has(option[value="price-low"])' })
  await sort.selectOption('Price: Low to High')
  const cheapest = await page.find({ css: 'a[href*="/products/prod_"] h3' })
  assert.equal(await cheapest.text(), 'USB-C Cable 6ft')
  console.log('Sort menu works.')
} finally {
  await browser.stop()
}
