import { browser as vibium } from 'vibium'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'downloads-'))
const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  await page.setContent(`
    <a href="data:text/csv,id%2Cname%0A1%2CWireless%20Headphones" download="products.csv">Download CSV</a>
  `)

  const download = await page.capture.download(async () => {
    await page.find({ role: 'link', text: 'Download CSV' }).click()
  })
  assert.equal(download.suggestedFilename(), 'products.csv')

  const file = path.join(folder, 'products.csv')
  await download.saveAs(file) // waits until the download is complete
  assert.match(fs.readFileSync(file, 'utf8'), /Wireless Headphones/)

  console.log('Downloaded and checked.')
} finally {
  await browser.stop()
}
