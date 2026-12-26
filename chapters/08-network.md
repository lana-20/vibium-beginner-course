# 8. The network

What does your page show when the server is down? You can't switch off a real server to find out. But you can stand between the page and the server, and answer in its place.

## Step in with `route`

`page.route()` takes an address pattern and a function. When the page makes a matching request, your function decides what happens:

| | What the page sees |
|---|---|
| `route.fulfill({ ... })` | Your answer. The real server is never asked |
| `route.abort()` | A failed connection |
| `route.continue()` | The real answer |

**Set up routes before you open the page.** Otherwise its first requests are already gone.

## A page to practice on

First, check that there's a request to catch. Open the shop, then your browser's developer tools, and look at the Network tab. You won't find a request for products. The shop's products are built into its own code.

This surprises many people: they write a fake answer for a request that never happens, and the test passes for the wrong reason. **Always look at the real requests first.**

So we'll use a small catalog page that does ask a server:

<!-- code: src/ch08-network/catalog.ts -->
```typescript
import type { Page } from 'vibium'

export const AUT = process.env.AUT_BASE_URL || 'https://automation-exercise.daisyladybug.com'

const CATALOG = `
  <h1>Catalog</h1>
  <ul></ul>
  <p id="status">Loading</p>
  <script>
    fetch('/api/products')
      .then(res => { if (!res.ok) throw new Error(res.status); return res.json() })
      .then(products => {
        document.querySelector('ul').innerHTML = products.map(p => '<li>' + p.name + '</li>').join('')
        document.querySelector('#status').textContent = products.length ? 'Ready' : 'No products found'
      })
      .catch(() => { document.querySelector('#status').textContent = 'Could not load products' })
  </script>`

// The shop's products are built into its own code, so it never asks a server for them.
// This small page does, which gives us a request to fake.
export async function serveCatalog(page: Page) {
  await page.route('**/catalog', route => route.fulfill({ status: 200, contentType: 'text/html', body: CATALOG }))
}
```

There's no real page at `/catalog`. We're faking the page itself with the same tool.

## Choose the data

<!-- code: src/ch08-network/01-stub-response.ts -->
```typescript
import { browser as vibium } from 'vibium'
import assert from 'node:assert/strict'
import { AUT, serveCatalog } from './catalog'

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  await serveCatalog(page)
  await page.route('**/api/products', route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify([{ name: 'Wireless Headphones' }, { name: 'Coffee Maker' }]),
  }))

  await page.go(`${AUT}/catalog`)
  await page.find({ css: '#status', text: 'Ready' })

  const items = await page.findAll({ css: 'li' })
  assert.equal(items.length, 2)
  assert.equal(await items[0].text(), 'Wireless Headphones')

  console.log('The page shows our two products.')
} finally {
  await browser.stop()
}
```

You decide exactly what comes back, so the test gives the same result every time.

Look at the wait: `{ css: '#status', text: 'Ready' }`. We say which element should show the word. This page's own code also contains the word "Ready", and a plain `{ text: 'Ready' }` can find it there, before anything has loaded. Then the test passes even when the page is wrong. **When a word can appear in more than one place, say where to look.**

## Break the connection

<!-- code: src/ch08-network/02-abort.ts -->
```typescript
import { browser as vibium } from 'vibium'
import assert from 'node:assert/strict'
import { AUT, serveCatalog } from './catalog'

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  await serveCatalog(page)
  await page.route('**/api/products', route => route.abort())

  await page.go(`${AUT}/catalog`)

  const message = await page.find({ css: '#status', text: 'Could not load products' })
  assert.ok(await message.isVisible(), 'error message is visible')

  console.log('The page explains the problem.')
} finally {
  await browser.stop()
}
```

A server can also answer with an error. The connection works, but the answer is bad news:

```typescript
await page.route('**/api/products', route => route.fulfill({ status: 500, body: 'Server error' }))
```

Test both. Many pages handle one and forget the other. The page then sits on "Loading" forever.

## Change some, let the rest through

<!-- code: src/ch08-network/03-partial-intercept.ts -->
```typescript
import { browser as vibium } from 'vibium'
import assert from 'node:assert/strict'
import { AUT, serveCatalog } from './catalog'

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  await serveCatalog(page)

  const seen: string[] = []
  await page.route('**/api/**', async route => {
    const url = new URL(route.request.url())
    seen.push(url.pathname)
    if (url.pathname === '/api/products') {
      await route.fulfill({ status: 200, contentType: 'application/json', body: '[]' })
    } else {
      await route.continue()
    }
  })

  await page.go(`${AUT}/catalog`)
  await page.find({ css: '#status', text: 'No products found' })
  assert.equal((await page.findAll({ css: 'li' }, { timeout: 500 })).length, 0)
  assert.deepEqual(seen, ['/api/products'])

  console.log('Empty list handled.')
} finally {
  await browser.stop()
}
```

Two things are worth copying here:

- **An empty list** is easy to forget and simple to fake. Does the page say "No products found", or show a blank space?
- **We write down each request we saw** and check the list at the end. That proves the fake was really used.

## When not to fake

A fake answer tests your page, not your server. If the real server changes its answers, the fake won't know, and your test will keep passing.

- **Use fakes** for errors, empty lists and rare cases.
- **Use the real thing** for a few important journeys, such as placing an order.

## Exercise

Test a page that recovers:

1. Make `/api/products` answer with status 500.
2. Open the catalog and check the error message.
3. Now make it answer with one product, then use `page.reload()`.
4. Check that the product appears.

Hint: one route can read a variable that you change halfway through.

Stuck, or finished? Compare with [the solution](../exercises/ch08/solution.ts). It runs as it is: `npx tsx exercises/ch08/solution.ts`.

## Quiz

**1.** You faked `/api/items`, but the page still shows real data. What’s the most likely reason?

- A. Fakes only work in Chrome
- B. You need `page.wait()`
- C. The page never makes that request, or it was made before your route
- D. `fulfill` needs a status

**2.** Which one is like pulling out the network cable?

- A. `route.abort()`
- B. `route.fulfill({ status: 500 })`
- C. `route.continue()`
- D. `page.reload()`

**3.** All your tests use fake answers. What could you miss?

- A. A blank page when the list is empty
- B. A slow test
- C. A wrong error message
- D. The real server changing its answers

<details>
<summary>Show the answers</summary>

1. **C.** Look at the real requests in the Network tab.
2. **A.** Status 500 means the server answered, but with an error.
3. **D.** Keep a few tests that use the real thing.

</details>

---

Next: [Getting ready for CI](09-ci-local.md)
