import { browser as vibium } from 'vibium'
import assert from 'node:assert/strict'

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  await page.setContent(`
    <button onclick="result.textContent = 'Hello, ' + prompt('Your name?')">Say hello</button>
    <p id="result"></p>
  `)

  let click = Promise.resolve()
  const dialog = await page.capture.dialog(async () => {
    click = page.find({ role: 'button', text: 'Say hello' }).click()
  })
  assert.equal(dialog.type(), 'prompt')
  await dialog.accept('Ada')
  await click

  assert.ok(await page.find({ text: 'Hello, Ada' }).isVisible(), 'greeting is visible')
  console.log('Hello, Ada.')
} finally {
  await browser.stop()
}
