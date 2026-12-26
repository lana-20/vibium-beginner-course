# 9. Getting ready for CI

Tests only help if they run. **CI**, short for continuous integration, means a computer runs them for you each time the code changes. That computer has no screen, no settings of yours and no memory of last time. This chapter gets your tests ready for it.

## Let the environment decide

An environment variable is a setting that lives outside your code. Your `setup.ts` already reads two:

- **`CI`** is set to `true` by GitHub Actions and most other services. On your computer it isn't set, so you still see the browser.
- **`AUT_BASE_URL`** is the site to test. AUT means "application under test". Use it to point the same tests at a test copy of the site.

Use `||` for the address, not `??`. GitHub gives you an empty text when a variable isn't set. `||` treats that as missing. `??` doesn't, so your tests would try to open an address of nothing.

Try it:

```bash
CI=true npm test
```

On Windows, in PowerShell: `$env:CI='true'; npm test`

No windows appear. If a test passes with a window and fails without one, better to learn that now.

## Keep a recording of each failure

A test failed last night on a computer that no longer exists. What did the page look like?

Record every test, and keep only the failures. All your suites use `setup.ts`, so you only change one file:

<!-- code: src/ch09-ci/setup.ts -->
```typescript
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
```

Two parts are new. `beforeEach` starts a recording named after the test. `afterEach` asks Vitest how the test went. If it failed, it prints where the recording is. If it passed, it deletes it.

In your own project, replace your `setup.ts` with this one, and every suite records its failures. In the course folder, chapter 6 keeps the earlier version, so only the chapter 9 suites record.

Try it with this small suite. Save it as `smoke.test.ts`, next to `setup.ts`:

<!-- code: src/ch09-ci/smoke.test.ts -->
```typescript
import { describe, expect, it } from 'vitest'
import { AUT, useBrowser } from './setup'

describe('Smoke tests', () => {
  const app = useBrowser()

  it('shows the homepage', async () => {
    await app.page.go(AUT)
    expect(await app.page.find({ role: 'heading', text: 'Featured Products' }).isVisible()).toBe(true)
  })

  it('lists 12 products', async () => {
    await app.page.go(`${AUT}/products`)
    await app.page.find({ text: 'Showing 12 of 12 products' })
    expect(await app.page.findAll({ css: 'a[href*="/products/prod_"]' })).toHaveLength(12)
  })

  it('offers Add to Cart on a product page', async () => {
    await app.page.go(`${AUT}/products/prod_001`)
    expect(await app.page.find({ role: 'button', text: 'Add to Cart' }).isEnabled()).toBe(true)
  })
})
```

Change `12` to `11` in `toHaveLength(12)`, and run `npm test`. Then open `recordings/lists-12-products.zip` at [player.vibium.dev](https://player.vibium.dev).

## Test the journey that matters most

If people can't buy anything, nothing else on a shop matters. So checkout belongs in the suite. In chapter 4, the test stopped as soon as the address changed. This one reads the confirmation page. Save it as `checkout.test.ts`, also next to `setup.ts`:

<!-- code: src/ch09-ci/checkout.test.ts -->
```typescript
import { expect, it } from 'vitest'
import { AUT, useBrowser } from './setup'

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

const app = useBrowser()

it('buys one pair of headphones', async () => {
  const { page } = app
  await page.go(`${AUT}/products/prod_001`)
  await page.find({ role: 'button', text: 'Add to Cart' }).click()

  await page.go(`${AUT}/checkout`)
  for (const [name, value] of Object.entries(customer)) {
    await page.find({ css: `input[name=${name}]` }).fill(value)
  }
  await page.find({ role: 'button', text: 'Place Order' }).click()

  await page.find({ role: 'heading', text: 'Order Confirmed' })
  expect(await page.find({ css: '.receipt .name' }).text()).toBe('Wireless Headphones')
  expect(await page.find({ css: '.receipt .total span + span' }).text()).toBe('$97.98')
})
```

The total is `$79.99`, plus 10% tax, plus `$9.99` for shipping. Work it out yourself, as you did in chapter 5.

## Pass or fail

CI doesn't read your output. It looks at one number, the exit code: `0` means it passed, and anything else means it failed. Vitest and Node both set it for you.

```bash
npm test
echo $?
```

In PowerShell, use `echo $LASTEXITCODE`.

You can break this by catching an error and only printing it. Then the script ends normally, and CI shows green for a failed test. If you catch an error, throw it again.

## Pin your versions

Browsers and tools change every few weeks. The course lists `"vibium": "26.11.16"`, with no `^`, and each Vibium version goes with a particular version of Chrome. You decide when to upgrade. Your own project does the same, because you used `--save-exact` in chapter 3.

Commit `package-lock.json` too. In CI, use `npm ci` instead of `npm install`: it installs exactly what the lock file says.

## Check your types

`tsx` runs TypeScript without checking it. So a mistyped method name only shows up when that line runs. The TypeScript compiler finds it in seconds, without a browser. Create `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "types": ["node"],
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true
  }
}
```

Then add a command for it, and run it:

```bash
npm pkg set scripts.typecheck="tsc --noEmit"
npm run typecheck
```

No output means no mistakes.

## Exercise

Get your own tests ready:

1. Replace your `setup.ts` with the recording version, and add the checkout test.
2. Run `npm run typecheck`, then everything with `CI=true`.
3. Make one test fail, and find its recording.
4. Set `AUT_BASE_URL` to `https://example.com` and run again. The tests should fail. Can you tell why from the messages alone?

There's no solution file for this one. `src/ch09-ci/` is the finished version.

## Quiz

**1.** Why does the suite check `CI` instead of always hiding the browser?

- A. It’s faster
- B. So you can watch the browser on your computer, and CI doesn’t need a screen
- C. Vitest requires it
- D. Hidden browsers can’t click

**2.** A script catches an error and prints "Test failed". CI shows green. Why?

- A. CI ignores scripts
- B. The error was too small
- C. Printing is slow
- D. The script still ended with exit code 0

**3.** What does `npm ci` do that `npm install` may not?

- A. Installs exactly what’s in the lock file
- B. Runs the tests
- C. Downloads Firefox
- D. Updates your packages

<details>
<summary>Show the answers</summary>

1. **B.** The code is the same and the setting is different.
2. **D.** Throw the error again, or don’t catch it.
3. **A.** That gives everyone, and every run, the same versions.

</details>

---

Next: [GitHub Actions](10-ci-actions.md)
