import { browser as vibium } from 'vibium'

const AUT = process.env.AUT_BASE_URL || 'https://automation-exercise.daisyladybug.com'

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  await context.recording.start({ path: 'recordings/first-recording.zip' })

  await page.go(`${AUT}/products`)
  await page.find({ role: 'link', text: 'Yoga Mat' }).click()
  await page.waitForURL('**/products/prod_*')

  const recording = await context.recording.stop()
  console.log('Saved:', recording.path)
} finally {
  await browser.stop()
}
