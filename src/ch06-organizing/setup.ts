import { afterAll, afterEach, beforeAll, beforeEach } from 'vitest'
import { browser as vibium, type Browser, type BrowserContext, type Page } from 'vibium'

export const AUT = process.env.AUT_BASE_URL || 'https://automation-exercise.daisyladybug.com'

export function useBrowser() {
  const app = {} as { page: Page }
  let browser: Browser
  let context: BrowserContext

  beforeAll(async () => {
    browser = await vibium.start({ headless: process.env.CI === 'true' })
  })

  beforeEach(async () => {
    context = await browser.newContext()
    app.page = await context.newPage()
  })

  afterEach(async () => {
    await context.close()
  })

  afterAll(async () => {
    await browser.stop()
  })

  return app
}
