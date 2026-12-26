# 4. Forms

Search boxes, menus and checkouts are where people get stuck on websites, so they're where tests earn their keep. In this chapter you'll place a complete order.

## Search and menus

<!-- code: src/ch04-forms/01-search-filter.ts -->
```typescript
import { browser as vibium } from 'vibium'
import assert from 'node:assert/strict'

const AUT = process.env.AUT_BASE_URL || 'https://automation-exercise.daisyladybug.com'

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  await page.go(`${AUT}/products`)

  const search = await page.find({ placeholder: 'Search products...' })
  await search.fill('headphones')
  await page.find({ text: 'Showing 1 of 12 products' })
  console.log('Search works.')

  await search.fill('')
  const category = await page.find({ css: 'select:has(option[value="Electronics"])' })
  await category.selectOption('Electronics')
  await page.find({ text: 'Showing 3 of 12 products' })
  console.log('Category menu works.')

  const sort = await page.find({ css: 'select:has(option[value="price-low"])' })
  await sort.selectOption('Price: Low to High')
  const cheapest = await page.find({ css: 'a[href*="/products/prod_"] h3' })
  assert.equal(await cheapest.text(), 'USB-C Cable 6ft')
  console.log('Sort menu works.')
} finally {
  await browser.stop()
}
```

- **`fill()`** empties the box, then types. To add to what's already there, use `type()`.
- **`selectOption()`** picks from a menu. Use the words people see, or the option's value.
- **The "Showing 1 of 12 products" line** tells us the page has reacted. After each action, the script waits for it.

### Why those odd CSS selectors?

The Category and Sort menus have labels next to them, but the shop's code doesn't connect the labels to the menus. So `find({ label: 'Category' })` doesn't work. People who use screen readers have the same problem: they hear a menu with no name.

Instead, we ask for "the menu that contains an option called Electronics". It keeps working if the menus swap places.

This happens a lot. **If something is hard to find in a test, it's often hard to use for someone.** It's worth reporting.

## Test the mistakes first

What happens if you submit an empty order? Every field should complain:

<!-- code: src/ch04-forms/02-validation-errors.ts -->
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
  await page.go(`${AUT}/checkout`)

  await page.find({ role: 'button', text: 'Place Order' }).click()

  const messages = [
    '✗ First name required',
    '✗ Last name required',
    '✗ Valid email required',
    '✗ Valid phone required',
    '✗ Address required',
    '✗ City required',
    '✗ State required',
    '✗ Valid ZIP required',
    '✗ Cardholder name required',
    '✗ Valid card number required',
    '✗ Format MM/YY',
    '✗ Valid CVC required',
  ]

  for (const message of messages) {
    assert.ok(await page.find({ text: message }).isVisible(), message)
  }

  console.log(`All ${messages.length} error messages appear.`)
} finally {
  await browser.stop()
}
```

The test adds a product first, because the checkout form only appears when there's something in the cart. Each test sets up what it needs, and never counts on another test having run before it.

## Place an order

Twelve fields could mean 24 lines of code. Put the data in one place and use a loop:

<!-- code: src/ch04-forms/03-checkout-flow.ts -->
```typescript
import { browser as vibium } from 'vibium'
import assert from 'node:assert/strict'

const AUT = process.env.AUT_BASE_URL || 'https://automation-exercise.daisyladybug.com'

const customer = {
  firstName: 'Jane',
  lastName: 'Smith',
  email: 'jane@example.com',
  phone: '5551234567',
  address: '456 Oak Ave',
  city: 'Portland',
  state: 'OR',
  zipCode: '97201',
  cardName: 'Jane Smith',
  cardNumber: '4111111111111111',
  cardExpiry: '12/30',
  cardCvc: '999',
}

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  // The checkout form only appears when the cart has something in it
  await page.go(`${AUT}/products/prod_001`)
  await page.find({ role: 'button', text: 'Add to Cart' }).click()

  await page.go(`${AUT}/checkout`)
  for (const [name, value] of Object.entries(customer)) {
    await page.find({ css: `input[name=${name}]` }).fill(value)
  }
  assert.equal(await page.find({ css: 'input[name=email]' }).value(), customer.email)

  await page.find({ role: 'button', text: 'Place Order' }).click()
  await page.waitForURL('**/confirmation')

  console.log('Order placed.')
} finally {
  await browser.stop()
}
```

- The names on the left match the `name` of each field, so one line fills them all.
- To read what's in a box, use `value()`. Use `text()` for ordinary words on the page.
- `waitForURL()` waits for the confirmation page. We never guess how many seconds it takes.

The card number is a well-known test number, and the email uses `example.com`, which is reserved for examples. **Never put real personal or card details in a test.** They end up in your code, your logs and your recordings.

> **What this test misses.** It passes as soon as the address changes. It doesn't read the confirmation page. This shop once said "No order found" there after every order, and a test like this one stayed green. What would you add to catch that? Chapter 9 has an answer.

## Exercise

Write a test that:

1. Searches for `coffee` and opens the Coffee Maker.
2. Adds it to the cart and goes to checkout.
3. Fills in the form with a bad expiry date, `0630`, and checks that `✗ Format MM/YY` appears.
4. Corrects the date and places the order.

Stuck, or finished? Compare with [the solution](../exercises/ch04/solution.ts). It runs as it is: `npx tsx exercises/ch04/solution.ts`.

## Quiz

**1.** A box already says "ab". What’s in it after `fill("z")`?

- A. `abz`
- B. `z`
- C. `zab`
- D. Nothing: it fails

**2.** How do you read what someone typed in a box?

- A. `text()`
- B. `attr('text')`
- C. `read()`
- D. `value()`

**3.** Why does the checkout test add a product first?

- A. The form doesn’t appear with an empty cart
- B. To make the test longer
- C. Vibium needs a click before a form
- D. To test the product page

<details>
<summary>Show the answers</summary>

1. **B.** `fill()` empties the box first. `type("z")` would give `abz`.
2. **D.** `text()` is for words on the page.
3. **A.** A test creates the situation it needs.

</details>

---

Next: [Checking and waiting](05-assertions-waiting.md)
