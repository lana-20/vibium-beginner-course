# 3. Your first test

A script does things. A test also checks them. In this chapter you'll write your first test, then break it on purpose.

## Set up your own project

You can work inside the course folder, or start fresh:

```bash
mkdir my-tests
cd my-tests
npm init -y
npm pkg set type=module
npm install --save-exact vibium@26.11.16
npx vibium install
npm install --save-dev tsx typescript @types/node
```

- `--save-exact` keeps this version until you decide to change it.
- `type=module` lets you use `import`, and `await` at the top of a file.
- `npx vibium install` downloads a separate copy of Chrome for testing, if it isn't there yet. Your everyday browser isn't touched.
- `tsx` runs TypeScript files directly.

You may see a warning about install scripts. Older versions of npm let Vibium download Chrome during `npm install`. npm 12 blocks that. Running `npx vibium install` covers both.

## Step 1: open and read

Create `first.ts`:

<!-- code: src/ch03-first-test/01-navigate-and-read.ts -->
```typescript
import { browser as vibium } from 'vibium'

const AUT = process.env.AUT_BASE_URL || 'https://automation-exercise.daisyladybug.com'

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  await page.go(AUT)
  console.log('Title:', await page.title())

  const heading = await page.find({ role: 'heading', text: 'Featured Products' })
  console.log('Heading:', await heading.text())
} finally {
  await browser.stop()
}
```

```bash
npx tsx first.ts
```

```
Title: automation-exercise | E-commerce Testing Sandbox
Heading: Featured Products
```

It's useful, but it isn't a test. If the title were wrong, the script would print the wrong title and carry on happily.

## Step 2: check

Node.js comes with a checking tool called `assert`. If a check is true, nothing happens. If it's false, the script stops with an error.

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

Now it's a test. It can fail.

## Step 3: watch it fail

Never trust a test you haven't seen fail. Change the expected title to `'wrong title'` and run it again. In the middle of the output you'll find:

```
AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
+ actual - expected

+ 'automation-exercise | E-commerce Testing Sandbox'
- 'wrong title'

    at <anonymous> (first.ts:14:10)
```

Read it in this order:

1. **What went wrong:** two values should have been equal.
2. **The values:** `+` is what the page had. `-` is what you expected.
3. **Where:** line 14 of `first.ts`.

Node also ends with an error code when this happens. That's how other tools, such as GitHub, know the test failed. You don't have to add anything.

Now look at the other common failure. Ask for a heading that doesn't exist, such as `'Featured Items'`. After 30 seconds you'll see:

```
ElementNotFoundError: Element not found: timeout after 30s waiting for 'role=heading, text=Featured Items': element not found
```

It means Vibium looked for 30 seconds and never found it. Usually the text is slightly different, or you're on the wrong page. Capital letters count.

Put both lines back and check that the test passes.

## Step 4: a complete test

<!-- code: src/ch03-first-test/03-complete-test.ts -->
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

  const heading = await page.find({ role: 'heading', text: 'Featured Products' })
  assert.ok(await heading.isVisible(), 'Featured Products heading is visible')

  const product = await page.find({ role: 'link', text: 'Wireless Headphones' })
  assert.equal(await product.attr('href'), '/products/prod_001')

  const button = await page.find({ role: 'link', text: 'Explore Products' })
  assert.ok(await button.isVisible(), 'Explore Products link is visible')

  console.log('All checks passed.')
} finally {
  await browser.stop()
}
```

You need two kinds of check:

- **`assert.equal(actual, expected)`** compares two values. Leave out a message, because the difference it prints is more useful.
- **`assert.ok(value, message)`** checks that something is true. Always add a message here. "False is not true" doesn't help anyone.

Each check answers a different question. Is this the right page? Did the content load? Does the product link go to the right place? Can people start shopping?

## Exercise

Test the `/products` page. Check that:

1. The heading "All Products" is visible.
2. Wireless Headphones is listed.
3. The search box is enabled. Use `isEnabled()`.

Then break each check in turn and read the failure.

Stuck, or finished? Compare with [the solution](../exercises/ch03/solution.ts). It runs as it is: `npx tsx exercises/ch03/solution.ts`.

## Quiz

**1.** What turns a script into a test?

- A. It uses TypeScript
- B. It opens a browser
- C. It can fail when the result is wrong
- D. It prints a message

**2.** In a failed `assert.equal`, what does the `+` line show?

- A. What the page really had
- B. What you expected
- C. The line number
- D. A suggested fix

**3.** You see "Element not found: timeout after 30s". What should you check first?

- A. Your internet speed
- B. Whether to raise the timeout
- C. Your Node.js version
- D. The exact text, and which page you’re on

<details>
<summary>Show the answers</summary>

1. **C.** A script that can’t fail tells you nothing.
2. **A.** `+` is actual and `-` is expected.
3. **D.** Waiting longer rarely helps if you’re looking for the wrong thing.

</details>

---

Next: [Forms](04-forms.md)
