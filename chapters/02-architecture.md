# 2. How Vibium works

By the end of this chapter you'll know the four things every script uses, and how to point at something on a page.

## Meet the shop

Open [the practice shop](https://automation-exercise.daisyladybug.com) and click around for two minutes. You can't test what you haven't used.

| Page | What's there |
|---|---|
| `/` | A heading, an Explore Products link and some featured products |
| `/products` | 12 products, a search box, a Category menu and a Sort menu |
| `/products/prod_001` | One product, with an Add to Cart button |
| `/cart` | Your items, plus and minus buttons, and the totals |
| `/checkout` | A form with 12 required fields. It only appears if your cart has something in it |
| `/confirmation` | Where you land after a good order |

## Three ways in

- **Code.** You write a script. This is what the course uses.
- **The command line.** You type one command at a time. It's great for a quick look: `npx vibium go https://example.com` opens a page, and `npx vibium stop` closes the browser.
- **MCP.** An AI agent uses Vibium as a tool. That's chapter 13.

All three use the same small program underneath. That program starts the browser and passes messages back and forth.

## Four things, one inside another

```
Browser
└── Context    a separate, private session
    └── Page       one tab
        └── Element    one thing on the page
```

- A **browser** is the running app.
- A **context** is like a private window. It has its own cookies and its own cart. Two contexts never see each other's data.
- A **page** is a tab.
- An **element** is a button, a heading, a box to type in.

Here they are in a complete script:

<!-- code: src/ch02-architecture/01-browser-hierarchy.ts -->
```typescript
import { browser as vibium } from 'vibium'

const AUT = process.env.AUT_BASE_URL || 'https://automation-exercise.daisyladybug.com'

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  await page.go(AUT)

  const heading = await page.find({ role: 'heading', text: 'Featured Products' })
  console.log('Found:', await heading.text())
} finally {
  await browser.stop()
}
```

Run it:

```bash
npm run ch02:hierarchy
```

```
Found: Featured Products
```

Three things to notice:

- **`await` is everywhere.** Each step takes time, and `await` says "finish this before the next line".
- **`try` and `finally` close the browser.** The `finally` part runs even if something goes wrong. Without it, a failed script can leave a browser running.
- **`headless` decides whether you see the window.** On your computer you do. In CI, which you'll meet in chapter 9, you don't.

## Finding things

`page.find()` finds one element. You describe it the way a person would:

```typescript
await page.find({ role: 'button', text: 'Add to Cart' })     // what it is, and what it says
await page.find({ placeholder: 'Search products...' })       // the gray hint in a box
await page.find({ text: 'Showing 12 of 12 products' })       // any text on the page
```

Start with these. They keep working when a designer changes the colors or the layout.

Some elements show a symbol but have a hidden name for screen readers. The shop's plus button shows only `+`. Use `name` for those:

```typescript
await page.find({ role: 'button', name: 'Increase Wireless Headphones quantity' })
```

When nothing else fits, use a CSS selector:

```typescript
await page.find({ css: 'input[name=email]' })
```

> **Always write `{ css: ... }`.** A plain string, like `page.find('the search box')`, is treated as a description in English. If you put a CSS selector there, Vibium stops with an error that tells you what to write.

**`find` waits.** If the element isn't there yet, Vibium keeps looking for up to 30 seconds. **`findAll` gives you a list**, so you can count things.

**You can chain.** These do the same thing:

```typescript
const button = await page.find({ role: 'button', text: 'Add to Cart' })
await button.click()

await page.find({ role: 'button', text: 'Add to Cart' }).click()
```

## Do, wait, check

Nearly every test repeats the same three steps:

1. **Do** something: open a page, click, type.
2. **Wait** for the page to react.
3. **Check** the result.

This script does the first two:

<!-- code: src/ch02-architecture/02-actions-captures-waits.ts -->
```typescript
import { browser as vibium } from 'vibium'

const AUT = process.env.AUT_BASE_URL || 'https://automation-exercise.daisyladybug.com'

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  // Action: open the shop and click a product
  await page.go(AUT)
  await page.find({ role: 'link', text: 'Wireless Headphones' }).click()

  // Wait: the address changes to the product page
  await page.waitForURL('**/products/prod_001')
  console.log('Now at:', await page.url())

  // Action, then wait: the button's own text tells us it worked
  await page.find({ role: 'button', text: 'Add to Cart' }).click()
  await page.find({ text: '✓ Added to Cart' })
  console.log('Added to the cart.')
} finally {
  await browser.stop()
}
```

In `'**/products/prod_001'`, the two stars mean "anything can come before this".

## Exercise

Work in the course folder you set up in the introduction. Save your script there as `practice.ts` and run it with `npx tsx practice.ts`. In chapter 3 you'll make a project of your own.

Write a script that:

1. Opens the shop and prints the page title.
2. Finds the Products link and prints where it goes. Use `attr('href')`.
3. Clicks it and waits for the address to change.
4. Prints the name of the first product. You'll need CSS: `a[href*="/products/prod_"] h3`.

Stuck, or finished? Compare with [the solution](../exercises/ch02/solution.ts). It runs as it is: `npx tsx exercises/ch02/solution.ts`.

## Quiz

**1.** Two contexts in the same browser share:

- A. Cookies, but not carts
- B. Everything
- C. Nothing
- D. Only the current page

**2.** Which line finds an element with a CSS selector?

- A. `page.find({ css: '.price' })`
- B. `page.find('.price')`
- C. `page.css('.price')`
- D. `page.find({ text: '.price' })`

**3.** The element you want appears two seconds after the page loads. What does `find` do?

- A. Fails right away
- B. Returns `null`
- C. Reloads the page
- D. Keeps looking until it appears

**4.** Why is `browser.stop()` inside `finally`?

- A. It runs faster there
- B. It runs even when a step fails
- C. Vibium requires it
- D. It saves a recording

<details>
<summary>Show the answers</summary>

1. **C.** Each context is separate, like two private windows.
2. **A.** A plain string is read as an English description.
3. **D.** By default it looks for up to 30 seconds.
4. **B.** Otherwise a failure would skip it and leave the browser open.

</details>

---

Next: [Your first test](03-first-test.md)
