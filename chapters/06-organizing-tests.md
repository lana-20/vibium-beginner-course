# 6. Organizing tests

You now have a folder of scripts. Each one starts its own browser, and the same selectors are copied all over. If the shop changes its search box, you'll be editing ten files.

Two ideas fix this: a **test runner** and **page objects**.

## A test runner

[Vitest](https://vitest.dev) finds your tests, runs them and reports the results. Add it to your project:

```bash
npm install --save-dev vitest
```

Create `vitest.config.ts`:

```typescript
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    testTimeout: 60_000,
    hookTimeout: 30_000,
  },
})
```

Vitest stops a test after 5 seconds unless you change that. Browser tests often need longer.

It adds three words you'll use all the time:

- **`describe`** groups tests.
- **`it`** is one test. Its name should finish the sentence "it…".
- **`expect`** is a check, like `assert`.

And four moments when your code can run:

| | Runs | Use it to |
|---|---|---|
| `beforeAll` | Once, at the start | Start the browser |
| `beforeEach` | Before every test | Open a new context and page |
| `afterEach` | After every test, even a failed one | Close the context |
| `afterAll` | Once, at the end | Stop the browser |

Starting a browser is slow. Opening a context is quick, and it still gives each test its own cookies and an empty cart. So we share the browser, never the context.

## Page objects

A page object is a class that knows its way around one page. Selectors live here and nowhere else:

<!-- code: src/ch06-organizing/pages/ProductsPage.ts -->
```typescript
import type { Page } from 'vibium'

const AUT = process.env.AUT_BASE_URL || 'https://automation-exercise.daisyladybug.com'
const CARDS = { css: 'a[href*="/products/prod_"]' }

export class ProductsPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.go(`${AUT}/products`)
  }

  async search(query: string) {
    const input = await this.page.find({ placeholder: 'Search products...' })
    await input.fill(query)
  }

  async filterByCategory(category: string) {
    const select = await this.page.find({ css: 'select:has(option[value="Electronics"])' })
    await select.selectOption(category)
  }

  async sortBy(option: string) {
    const select = await this.page.find({ css: 'select:has(option[value="price-low"])' })
    await select.selectOption(option)
  }

  async waitForCount(count: number) {
    await this.page.find({ text: `Showing ${count} of 12 products` })
  }

  async productCount() {
    return (await this.page.findAll(CARDS)).length
  }

  async isProductVisible(name: string) {
    const matches = await this.page.findAll({ text: name }, { timeout: 1000 })
    return matches.length > 0 && matches[0].isVisible()
  }

  async clickProduct(name: string) {
    const card = await this.page.find({ role: 'link', text: name })
    await card.click()
  }
}
```

The cart gets one too:

<!-- code: src/ch06-organizing/pages/CartPage.ts -->
```typescript
import type { Page } from 'vibium'

const AUT = process.env.AUT_BASE_URL || 'https://automation-exercise.daisyladybug.com'

export class CartPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.go(`${AUT}/cart`)
  }

  async itemCount() {
    const count = await this.page.find({ css: 'main h1 + p' })
    return count.text()
  }

  async subtotal() {
    const value = await this.page.find({ css: 'aside[aria-label="Order summary"] span + span' })
    return value.text()
  }

  async increaseQuantity(productName: string) {
    const btn = await this.page.find({ role: 'button', name: `Increase ${productName} quantity` })
    await btn.click()
  }

  async decreaseQuantity(productName: string) {
    const btn = await this.page.find({ role: 'button', name: `Decrease ${productName} quantity` })
    await btn.click()
  }

  async proceedToCheckout() {
    const link = await this.page.find({ role: 'link', text: 'Proceed to Checkout' })
    await link.click()
  }
}
```

Two habits keep page objects healthy:

- **Name methods after what people do.** `search('yoga')`, not `fillInput('yoga')`.
- **Keep checks in the tests.** The page object says how many products there are. The test decides whether that's right.

Don't write methods in advance. Add one when a test needs it.

## The suite

<!-- code: src/ch06-organizing/tests/products.test.ts -->
```typescript
import { describe, it, beforeAll, afterAll, beforeEach, afterEach, expect } from 'vitest'
import { browser as vibium, type Browser, type BrowserContext, type Page } from 'vibium'
import { ProductsPage } from '../pages/ProductsPage'
import { CartPage } from '../pages/CartPage'

const AUT = process.env.AUT_BASE_URL || 'https://automation-exercise.daisyladybug.com'

describe('Products page', () => {
  let browser: Browser
  let context: BrowserContext
  let page: Page

  beforeAll(async () => {
    browser = await vibium.start({ headless: process.env.CI === 'true' })
  })

  afterAll(async () => {
    await browser.stop()
  })

  beforeEach(async () => {
    context = await browser.newContext()
    page = await context.newPage()
  })

  afterEach(async () => {
    await context.close()
  })

  it('shows 12 products by default', async () => {
    const products = new ProductsPage(page)
    await products.goto()
    expect(await products.productCount()).toBe(12)
  })

  it('filters to Electronics category', async () => {
    const products = new ProductsPage(page)
    await products.goto()
    await products.filterByCategory('Electronics')
    await products.waitForCount(3)
    expect(await products.isProductVisible('Wireless Headphones')).toBe(true)
    expect(await products.isProductVisible('Blue Cotton T-Shirt')).toBe(false)
  })

  it('search finds a product by name', async () => {
    const products = new ProductsPage(page)
    await products.goto()
    await products.search('yoga')
    await products.waitForCount(1)
    expect(await products.isProductVisible('Yoga Mat')).toBe(true)
    expect(await products.isProductVisible('Wireless Headphones')).toBe(false)
  })

  it('navigates to product detail on click', async () => {
    const products = new ProductsPage(page)
    await products.goto()
    await products.clickProduct('Wireless Headphones')
    await page.waitForURL('**/products/prod_001')
    expect((await page.url()).includes('/products/prod_001')).toBe(true)
  })

  it('adds a product to cart', async () => {
    await page.go(`${AUT}/products/prod_001`)
    const addBtn = await page.find({ role: 'button', text: 'Add to Cart' })
    await addBtn.click()
    await page.find({ text: '✓ Added to Cart' })

    const cart = new CartPage(page)
    await cart.goto()
    expect(await cart.itemCount()).toBe('1 item · 1 product')
    expect(await cart.subtotal()).toBe('$79.99')
  })
})
```

Read the search test aloud: go to products, search for yoga, wait for one result, expect Yoga Mat. You don't need to know any CSS to follow it.

```bash
npm run ch06:suite
```

A failure names the test and shows both values. This one was made to fail on purpose:

```
 × Smoke tests > lists 12 products 858ms
   → expected [ …(12) ] to have a length of 11 but got 12
```

## What runs at the same time?

Vitest runs test **files** side by side, and the tests inside one file one after another. So each file needs its own browser, which `beforeAll` takes care of. Tests that depend on each other will break sooner or later, so keep each one independent.

To check yours, run one test on its own:

```bash
npx vitest run -t "adds a product to cart"
```

## Exercise

Write a Vitest test that uses `CartPage`. Add headphones, press plus, press minus, and check that the subtotal is back to `$79.99`. Think about what to wait for after each press.

Stuck, or finished? Compare with [the solution](../exercises/ch06/solution.test.ts). Run it with `npx vitest run exercises/ch06`.

## Quiz

**1.** Why open a new context for every test?

- A. It’s required by Vitest
- B. It makes the browser start faster
- C. So one test’s cart can’t affect another
- D. To run tests in parallel

**2.** The shop renames its search box. With page objects, what do you change?

- A. One method in `ProductsPage`
- B. Every test that searches
- C. `vitest.config.ts`
- D. Nothing

**3.** Where should `expect(...)` go?

- A. In the page object
- B. In `beforeEach`
- C. In the config file
- D. In the test

<details>
<summary>Show the answers</summary>

1. **C.** Each context starts with no cookies and an empty cart.
2. **A.** That’s the point of keeping selectors in one place.
3. **D.** Page objects describe the page. Tests decide what’s right.

</details>

---

Next: [Events](07-captures.md)
