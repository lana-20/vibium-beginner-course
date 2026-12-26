# Cheat sheet

For Vibium 26.11.16 and TypeScript. Every command here is used or explained in [the course](../chapters/00-intro.md).

## A complete script

<!-- code: src/ch03-first-test/02-first-assertion.ts -->
```typescript
import { browser as vibium } from 'vibium'
import assert from 'node:assert/strict'

const AUT = process.env.AUT_BASE_URL || 'https://automation-exercise.daisyladybug.com'

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  await page.go(AUT)

  assert.equal(await page.title(), 'automation-exercise | E-commerce Testing Sandbox')
  console.log('The title is right.')
} finally {
  await browser.stop()
}
```

```bash
npx tsx first.ts            # watch it
CI=true npx tsx first.ts    # no window
```

## Find

```typescript
await page.find({ role: 'button', text: 'Add to Cart' })
await page.find({ role: 'button', name: 'Remove Yoga Mat from cart' })  // the name screen readers use
await page.find({ placeholder: 'Search products...' })
await page.find({ label: 'Email' })
await page.find({ text: 'Showing 3 of 12 products' })
await page.find({ css: 'input[name=email]' })

const cards = await page.findAll({ css: 'article' })    // a list
const none = await page.findAll({ text: 'Sold out' }, { timeout: 500 })
```

`find` waits up to 30 seconds. Capital letters count.

## Do

```typescript
await page.go('https://example.com')
await page.reload()
await element.click()
await element.fill('new text')        // replaces
await element.type(' and more')       // adds
await element.selectOption('Electronics')
await checkbox.set()                  // or unset()
```

## Wait

```typescript
await page.find({ text: 'Saved' })
await page.waitForURL('**/confirmation')
await spinner.waitUntil('hidden')
```

## Read and check

```typescript
await page.title()
await page.url()
await element.text()
await element.value()                 // what's typed in a box
await element.attr('href')
await element.isVisible()
await element.isEnabled()
await checkbox.isSet()

assert.equal(actual, expected)
assert.ok(value, 'what should be true')
assert.match(text, /pattern/)
```

## Events

```typescript
// Dialog: don't await the click until you've answered
let click = Promise.resolve()
const dialog = await page.capture.dialog(async () => { click = button.click() })
await dialog.accept()                 // or dismiss()
await click

page.onDialog(d => d.accept())        // the same answer every time

page.onConsole('collect')
const messages = page.consoleMessages()   // type: log, info, warn or error

const download = await page.capture.download(async () => { await link.click() })
await download.saveAs('products.csv')
```

## Network

```typescript
await page.route('**/api/products', route => route.fulfill({
  contentType: 'application/json',
  body: JSON.stringify([]),
}))
await page.route('**/api/products', route => route.fulfill({ status: 500, body: 'Server error' }))
await page.route('**/api/products', route => route.abort())
await page.route('**/api/products', route => route.continue())
```

Set routes up before `page.go()`.

## Record

```typescript
await context.recording.start({ path: 'recordings/run.zip' })
// ...
await context.recording.stop()
```

Open the zip at [player.vibium.dev](https://player.vibium.dev).

## If you learned an older version

| Old | Now |
|---|---|
| `page.find('.price')` | `page.find({ css: '.price' })` |
| `browser.close()` | `browser.stop()` |
| `element.select('One')` | `element.selectOption('One')` |
| `element.isChecked()` | `element.isSet()` |
| `page._waitForURL(...)` | `page.waitForURL(...)` |
| `page.waitForText('Done')` | `page.find({ text: 'Done' })` |
| `page.capture.console()` | `page.onConsole('collect')` |
| `vibium.record()` | `context.recording.start()` |
| `vibium daemon start` before tests | Nothing: your script starts what it needs |
