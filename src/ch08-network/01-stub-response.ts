import { browser as vibium } from 'vibium'
import assert from 'node:assert/strict'
import { AUT, serveCatalog } from './catalog'

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  await serveCatalog(page)
  await page.route('**/api/products', route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify([{ name: 'Wireless Headphones' }, { name: 'Coffee Maker' }]),
  }))

  await page.go(`${AUT}/catalog`)
  await page.find({ css: '#status', text: 'Ready' })

  const items = await page.findAll({ css: 'li' })
  assert.equal(items.length, 2)
  assert.equal(await items[0].text(), 'Wireless Headphones')

  console.log('The page shows our two products.')
} finally {
  await browser.stop()
}
