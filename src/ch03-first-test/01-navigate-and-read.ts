import { browser as vibium } from 'vibium'

const AUT = process.env.AUT_BASE_URL || 'https://automation-exercise.daisyladybug.com'

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  await page.go(AUT)
  console.log('Title:', await page.title())

  const heading = await page.find({ role: 'heading', text: 'Featured Products' })
  console.log('Heading:', await heading.text())
} finally {
  await browser.stop()
}
