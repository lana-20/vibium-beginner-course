import { browser as vibium } from 'vibium'
import assert from 'node:assert/strict'

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  page.onConsole('collect') // start before anything can log

  await page.setContent(`
    <button onclick="
      console.log('item added');
      console.warn('stock low: 1 left');
      result.textContent = 'Added';
    ">Add item</button>
    <p id="result"></p>
  `)
  await page.find({ role: 'button', text: 'Add item' }).click()
  await page.find({ text: 'Added' })

  const messages = page.consoleMessages() // returns the messages and empties the list
  const warnings = messages.filter(m => m.type === 'warn')
  const errors = messages.filter(m => m.type === 'error')

  assert.equal(warnings[0]?.text, 'stock low: 1 left')
  assert.equal(errors.length, 0)

  console.log('One warning, no errors.')
} finally {
  await browser.stop()
}
