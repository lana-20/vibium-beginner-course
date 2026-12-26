import { browser as vibium } from 'vibium'
import assert from 'node:assert/strict'
import { AUT, serveCatalog } from './catalog'

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  await serveCatalog(page)

  const seen: string[] = []
  await page.route('**/api/**', async route => {
    const url = new URL(route.request.url())
    seen.push(url.pathname)
    if (url.pathname === '/api/products') {
      await route.fulfill({ status: 200, contentType: 'application/json', body: '[]' })
    } else {
      await route.continue()
    }
  })

  await page.go(`${AUT}/catalog`)
  await page.find({ css: '#status', text: 'No products found' })
  assert.equal((await page.findAll({ css: 'li' }, { timeout: 500 })).length, 0)
  assert.deepEqual(seen, ['/api/products'])

  console.log('Empty list handled.')
} finally {
  await browser.stop()
}
