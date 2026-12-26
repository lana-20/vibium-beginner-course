import { browser as vibium } from 'vibium'

const AUT = process.env.AUT_BASE_URL || 'https://automation-exercise.daisyladybug.com'

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  // Action: open the shop and click a product
  await page.go(AUT)
  await page.find({ role: 'link', text: 'Wireless Headphones' }).click()

  // Wait: the address changes to the product page
  await page.waitForURL('**/products/prod_001')
  console.log('Now at:', await page.url())

  // Action, then wait: the button's own text tells us it worked
  await page.find({ role: 'button', text: 'Add to Cart' }).click()
  await page.find({ text: '✓ Added to Cart' })
  console.log('Added to the cart.')
} finally {
  await browser.stop()
}
