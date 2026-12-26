import { browser as vibium } from 'vibium'
import assert from 'node:assert/strict'

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  // This counter updates 300 ms after the click, like a page waiting for a server
  await page.setContent(`
    <p id="count">1 item</p>
    <button onclick="setTimeout(() => { count.textContent = '2 items' }, 300)">Add</button>
  `)

  const count = await page.find({ css: '#count' })
  await page.find({ role: 'button', text: 'Add' }).click()

  console.log('Read straight away:', await count.text())

  await page.find({ text: '2 items' })
  console.log('Read after waiting:', await count.text())

  assert.equal(await count.text(), '2 items')
} finally {
  await browser.stop()
}
