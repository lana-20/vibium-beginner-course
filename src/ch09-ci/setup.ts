import { browser as vibium } from 'vibium'

export const AUT = process.env.AUT_BASE_URL || 'https://automation-exercise.daisyladybug.com'

export function startBrowser() {
  return vibium.start({ headless: process.env.CI === 'true' })
}
