import { browser as vibium } from 'vibium'
import assert from 'node:assert/strict'
import { AUT, serveCatalog } from './catalog'

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  await serveCatalog(page)
  await page.route('**/api/products', route => route.abort())

  await page.go(`${AUT}/catalog`)

  const message = await page.find({ css: '#status', text: 'Could not load products' })
  assert.ok(await message.isVisible(), 'error message is visible')

  console.log('The page explains the problem.')
} finally {
  await browser.stop()
}
