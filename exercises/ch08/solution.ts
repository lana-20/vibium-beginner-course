import { browser as vibium } from 'vibium'
import assert from 'node:assert/strict'
import { AUT, serveCatalog } from '../../src/ch08-network/catalog'

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  let broken = true
  await serveCatalog(page)
  await page.route('**/api/products', route => broken
    ? route.fulfill({ status: 500, body: 'Server error' })
    : route.fulfill({ status: 200, contentType: 'application/json', body: '[{ "name": "Yoga Mat" }]' }))

  await page.go(`${AUT}/catalog`)
  assert.ok(await page.find({ css: '#status', text: 'Could not load products' }).isVisible(), 'error message')

  broken = false
  await page.reload()
  assert.ok(await page.find({ css: 'li', text: 'Yoga Mat' }).isVisible(), 'product after the server recovers')

  console.log('Broken, then fixed.')
} finally {
  await browser.stop()
}
