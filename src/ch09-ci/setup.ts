import { rmSync } from 'node:fs'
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

  beforeEach(async ({ task }) => {
    const name = task.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    context = await browser.newContext()
    await context.recording.start({ path: `recordings/${name}.zip` })
    app.page = await context.newPage()
  })

  afterEach(async ({ task }) => {
    const recording = await context.recording.stop()
    if (task.result?.state === 'fail') {
      console.log(`Recording of "${task.name}": ${recording.path}`)
    } else {
      rmSync(recording.path!, { force: true })
    }
    await context.close()
  })

  afterAll(async () => {
    await browser.stop()
  })

  return app
}
