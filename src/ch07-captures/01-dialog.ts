import { browser as vibium } from 'vibium'
import assert from 'node:assert/strict'

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  await page.setContent(`
    <button onclick="result.textContent = confirm('Delete this item?') ? 'Deleted' : 'Kept'">Delete</button>
    <p id="result"></p>
  `)

  const button = await page.find({ role: 'button', text: 'Delete' })
  let click = Promise.resolve()

  // Press Cancel
  const first = await page.capture.dialog(async () => {
    click = button.click() // no await: the click can't finish while the dialog is open
  })
  assert.equal(first.type(), 'confirm')
  assert.equal(first.message(), 'Delete this item?')
  await first.dismiss()
  await click
  await page.find({ text: 'Kept' })

  // Press OK
  const second = await page.capture.dialog(async () => {
    click = button.click()
  })
  await second.accept()
  await click
  await page.find({ text: 'Deleted' })

  console.log('Both answers work.')
} finally {
  await browser.stop()
}
