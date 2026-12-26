import { rmSync } from 'node:fs'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { Browser, BrowserContext, Page } from 'vibium'
import { AUT, startBrowser } from './setup'

describe('Smoke tests', () => {
  let browser: Browser
  let context: BrowserContext
  let page: Page

  beforeAll(async () => {
    browser = await startBrowser()
  })

  afterAll(async () => {
    await browser.stop()
  })

  beforeEach(async ({ task }) => {
    context = await browser.newContext()
    await context.recording.start({ path: `recordings/${task.id}.zip` })
    page = await context.newPage()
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

  it('shows the homepage', async () => {
    await page.go(AUT)
    expect(await page.find({ role: 'heading', text: 'Featured Products' }).isVisible()).toBe(true)
  })

  it('lists 12 products', async () => {
    await page.go(`${AUT}/products`)
    await page.find({ text: 'Showing 12 of 12 products' })
    expect(await page.findAll({ css: 'a[href*="/products/prod_"]' })).toHaveLength(12)
  })

  it('offers Add to Cart on a product page', async () => {
    await page.go(`${AUT}/products/prod_001`)
    expect(await page.find({ role: 'button', text: 'Add to Cart' }).isEnabled()).toBe(true)
  })
})
