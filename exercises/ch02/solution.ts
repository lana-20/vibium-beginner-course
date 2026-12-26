import { browser as vibium } from 'vibium'

const AUT = process.env.AUT_BASE_URL || 'https://automation-exercise.daisyladybug.com'

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  await page.go(AUT)
  console.log('Title:', await page.title())

  const link = await page.find({ role: 'link', text: 'Products' })
  console.log('Link goes to:', await link.attr('href'))

  await link.click()
  await page.waitForURL('**/products')
  console.log('Now at:', await page.url())

  const firstProduct = await page.find({ css: 'a[href*="/products/prod_"] h3' })
  console.log('First product:', await firstProduct.text())
} finally {
  await browser.stop()
}
