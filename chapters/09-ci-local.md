# 9. Getting ready for CI

Tests only help if they run. **CI**, short for continuous integration, means a computer runs them for you each time the code changes. That computer has no screen, no settings of yours and no memory of last time. This chapter gets your tests ready for it.

## Let the environment decide

An environment variable is a setting that lives outside your code. Two are enough:

<!-- code: src/ch09-ci/setup.ts -->
```typescript
import { browser as vibium } from 'vibium'

export const AUT = process.env.AUT_BASE_URL || 'https://automation-exercise.daisyladybug.com'

export function startBrowser() {
  return vibium.start({ headless: process.env.CI === 'true' })
}
```

- **`CI`** is set to `true` by GitHub Actions and most other services. On your computer it isn't set, so you still see the browser.
- **`AUT_BASE_URL`** is the site to test. AUT means "application under test". Use it to point the same tests at a test copy of the site.

Use `||` here, not `??`. GitHub gives you an empty text when a variable isn't set. `||` treats that as missing. `??` doesn't, so your tests would try to open an address of nothing.

Try it:

```bash
CI=true npm test
```

On Windows, in PowerShell: `$env:CI='true'; npm test`

No windows appear. If a test passes with a window and fails without one, better to learn that now.

## Keep a recording of each failure

A test failed last night on a computer that no longer exists. What did the page look like?

This suite records every test and keeps only the failures:

<!-- code: src/ch09-ci/ci-example.test.ts -->
```typescript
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
```

Look at `afterEach`. It asks Vitest how the test went. If it failed, it prints where the recording is. If it passed, it deletes it. In the next chapter, GitHub will save the recordings for you.

Try it: change `12` to `11` in "lists 12 products" and run `npm run ch09:smoke`. Then open the zip at [player.vibium.dev](https://player.vibium.dev).

## Pass or fail

CI doesn't read your output. It looks at one number, the exit code: `0` means it passed, and anything else means it failed. Vitest and Node both set it for you.

```bash
npm test
echo $?
```

You can break this by catching an error and only printing it. Then the script ends normally, and CI shows green for a failed test. If you catch an error, throw it again.

## Pin your versions

Browsers and tools change every few weeks. The course lists `"vibium": "26.11.16"`, with no `^`, and each Vibium version goes with a particular version of Chrome. You decide when to upgrade.

Commit `package-lock.json` too. In CI, use `npm ci` instead of `npm install`: it installs exactly what the lock file says.

## Exercise

Get your own tests ready:

1. Move the browser start and the address into one `setup.ts`.
2. Run everything with `CI=true`.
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
