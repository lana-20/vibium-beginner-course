# 5. Checking and waiting

Some tests pass on Monday and fail on Tuesday, though nothing changed. These are called **flaky** tests, and people soon stop believing them. The usual cause is checking too early. This chapter is about not doing that.

## See the problem

This page updates its counter 300 milliseconds after a click, like a page waiting for a server:

<!-- code: src/ch05-assertions/02-waits.ts -->
```typescript
import { browser as vibium } from 'vibium'
import assert from 'node:assert/strict'

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  // This counter updates 300 ms after the click, like a page waiting for a server
  await page.setContent(`
    <p id="count">1 item</p>
    <button onclick="setTimeout(() => { count.textContent = '2 items' }, 300)">Add</button>
  `)

  const count = await page.find({ css: '#count' })
  await page.find({ role: 'button', text: 'Add' }).click()

  console.log('Read straight away:', await count.text())

  await page.find({ text: '2 items' })
  console.log('Read after waiting:', await count.text())

  assert.equal(await count.text(), '2 items')
} finally {
  await browser.stop()
}
```

```bash
npm run ch05:waits
```

```
Read straight away: 1 item
Read after waiting: 2 items
```

The page isn't broken. The first read was just too early.

## The rule

**After you do something, wait for a sign that it worked. Then check.**

`find` waits. `text()` and `isVisible()` don't: they tell you how things are right now.

| After you… | Wait for… |
|---|---|
| Filter a list | `page.find({ text: 'Showing 3 of 12 products' })` |
| Go to another page | `page.waitForURL('**/confirmation')` |
| Wait for a spinner to go | `spinner.waitUntil('hidden')` |

Vibium also waits before it clicks. If a button is disabled for a moment, `click()` holds on until it's ready.

### Don't sleep

`await page.wait(3000)` pauses for three seconds. It looks like an easy fix, but if the page needs four seconds, the test still fails. If it needs one, you waste two. Wait for the sign, not the clock.

## What you can check

<!-- code: src/ch05-assertions/01-element-state.ts -->
```typescript
import { browser as vibium } from 'vibium'
import assert from 'node:assert/strict'

const AUT = process.env.AUT_BASE_URL || 'https://automation-exercise.daisyladybug.com'

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  await page.go(`${AUT}/products/prod_001`)

  const heading = await page.find({ role: 'heading', text: 'Wireless Headphones' })
  assert.equal(await heading.text(), 'Wireless Headphones')

  const addToCart = await page.find({ role: 'button', text: 'Add to Cart' })
  assert.ok(await addToCart.isVisible(), 'Add to Cart is visible')
  assert.ok(await addToCart.isEnabled(), 'Add to Cart is enabled')

  const productsLink = await page.find({ role: 'link', text: 'Products' })
  assert.equal(await productsLink.attr('href'), '/products')

  console.log('All checks passed.')
} finally {
  await browser.stop()
}
```

| Method | Tells you |
|---|---|
| `text()` | The words in it |
| `value()` | What's typed in a box |
| `isVisible()` | Whether it's shown, not hidden by the page's styles |
| `isEnabled()` | Whether you can use it |
| `isSet()` | Whether a checkbox is ticked. Change it with `set()` and `unset()` |
| `attr('href')` | Any HTML attribute |

`isVisible()` has a limit. An element far down the page counts as visible, and so does one covered by a pop-up.

### Checking that something isn't there

Don't use `find`, because it would wait 30 seconds and then fail. Use `findAll` with a short time limit, then count:

```typescript
const matches = await page.findAll({ text: 'Wireless Headphones' }, { timeout: 500 })
assert.equal(matches.length, 0)
```

Do this only after you've waited for the page to react. On a page that hasn't loaded yet, *everything* is missing, and this check passes for the wrong reason.

## Put it together

Add headphones, press plus, and check the money:

<!-- code: src/ch05-assertions/03-cart-totals.ts -->
```typescript
import { browser as vibium } from 'vibium'
import assert from 'node:assert/strict'

const AUT = process.env.AUT_BASE_URL || 'https://automation-exercise.daisyladybug.com'

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  await page.go(`${AUT}/products/prod_001`)
  await page.find({ role: 'button', text: 'Add to Cart' }).click()
  await page.go(`${AUT}/cart`)
  await page.find({ text: '1 item · 1 product' })

  await page.find({ role: 'button', name: 'Increase Wireless Headphones quantity' }).click()
  await page.find({ text: '2 items · 1 product' })

  const summary = await page.find({ css: 'aside[aria-label="Order summary"]' })
  const text = await summary.text()
  assert.match(text, /159\.98/, 'subtotal: 2 × $79.99')
  assert.match(text, /16\.00/, 'tax: 10%')
  assert.match(text, /175\.98/, 'total, with free shipping over $100')

  console.log('The cart adds up.')
} finally {
  await browser.stop()
}
```

Work out the numbers yourself before you trust the page. Two at $79.99 is $159.98. Tax is 10%, so $16.00. Shipping is free over $100. The total is $175.98.

If you copied the total from the page into your test, you'd only be proving that the page says what it says.

## Record what happened

When you can't see why a test fails, record it:

<!-- code: src/ch05-assertions/04-recording.ts -->
```typescript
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
```

You get a zip file. Open [player.vibium.dev](https://player.vibium.dev), choose the file, and step through the run: the screen, the page and the network requests at each moment. A recording can contain anything that was on screen, so think before you share one.

## Is it flaky, or broken?

Run it ten times:

```bash
for i in {1..10}; do CI=true npm run ch05:totals || echo "FAILED on run $i"; done
```

- **It fails every time, in the same place:** something is broken. Read the error.
- **It fails now and then:** it's flaky. Look for a check with no wait before it.

Take flaky tests seriously. Sometimes the page really does have a timing bug, and your customers hit it too.

## Exercise

Test removing a product:

1. Add Wireless Headphones and open the cart.
2. Press the ✕ button. Its name is "Remove Wireless Headphones from cart".
3. Wait for "Your Cart is Empty".
4. Check that the remove button is gone.

Stuck, or finished? Compare with [the solution](../exercises/ch05/solution.ts). It runs as it is: `npx tsx exercises/ch05/solution.ts`.

## Quiz

**1.** Which of these waits for something to appear?

- A. `element.text()`
- B. `element.isVisible()`
- C. `page.find({ text: 'Done' })`
- D. `assert.ok(true)`

**2.** A test fails about one time in ten. What’s the best first step?

- A. Look for a check with no wait before it
- B. Add `page.wait(5000)`
- C. Run it again until it passes
- D. Delete it

**3.** How do you check that a product is NOT in the list?

- A. `find` it, and expect an error
- B. `isVisible()` on the page
- C. Check the page title
- D. Wait for the list to update, then `findAll` and expect 0

<details>
<summary>Show the answers</summary>

1. **C.** The others look once, right now.
2. **A.** A long pause hides the problem and slows everything down.
3. **D.** Without the wait, an empty page would pass too.

</details>

---

Next: [Organizing tests](06-organizing-tests.md)
