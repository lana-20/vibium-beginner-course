# 7. Events

So far, you've told the browser what to do. Sometimes the browser has something to tell you: a dialog opened, a message was logged, a file arrived. In this chapter you'll listen.

These examples are small scripts again, so you can see one idea at a time. The same lines work inside a Vitest test.

There's one rule: **start listening before the thing happens.**

The shop has no dialogs or downloads, so these scripts make their own tiny pages with `page.setContent()`. That's also a handy way to try an idea in seconds.

## Dialogs

A dialog is a small box from the browser itself: `alert`, `confirm` or `prompt`. The page freezes until someone answers.

<!-- code: src/ch07-captures/01-dialog.ts -->
```typescript
import { browser as vibium } from 'vibium'
import assert from 'node:assert/strict'

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  await page.setContent(`
    <button onclick="result.textContent = confirm('Delete this item?') ? 'Deleted' : 'Kept'">Delete</button>
    <p id="result"></p>
  `)

  const button = await page.find({ role: 'button', text: 'Delete' })
  let click = Promise.resolve()

  // Press Cancel
  const first = await page.capture.dialog(async () => {
    click = button.click() // no await: the click can't finish while the dialog is open
  })
  assert.equal(first.type(), 'confirm')
  assert.equal(first.message(), 'Delete this item?')
  await first.dismiss()
  await click
  await page.find({ text: 'Kept' })

  // Press OK
  const second = await page.capture.dialog(async () => {
    click = button.click()
  })
  await second.accept()
  await click
  await page.find({ text: 'Deleted' })

  console.log('Both answers work.')
} finally {
  await browser.stop()
}
```

`capture.dialog()` starts listening, runs your function, and hands you the dialog. Then you answer with `accept()` or `dismiss()`.

**Why is there no `await` on the click?** The click can't finish while the dialog is open, and the dialog can't close until you answer it. If you wait for the click first, you're stuck, and Vibium stops with:

```
context is blocked by an open alert dialog; accept or dismiss it first
```

So we start the click, keep hold of it in a variable, answer the dialog, and only then `await` the click.

If you don't listen for a dialog, Vibium dismisses it for you. That's convenient, but a test for "Delete" would quietly press Cancel. When every dialog should get the same answer, set it once:

```typescript
page.onDialog(dialog => dialog.accept())
```

Many websites draw their own pop-ups. Those are ordinary elements: use `find` and `click`.

## Console messages

Pages write messages to the browser's console. Users don't see them, but errors there often explain what went wrong.

<!-- code: src/ch07-captures/02-console.ts -->
```typescript
import { browser as vibium } from 'vibium'
import assert from 'node:assert/strict'

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  page.onConsole('collect') // start before anything can log

  await page.setContent(`
    <button onclick="
      console.log('item added');
      console.warn('stock low: 1 left');
      result.textContent = 'Added';
    ">Add item</button>
    <p id="result"></p>
  `)
  await page.find({ role: 'button', text: 'Add item' }).click()
  await page.find({ text: 'Added' })

  const messages = page.consoleMessages() // returns the messages and empties the list
  const warnings = messages.filter(m => m.type === 'warn')
  const errors = messages.filter(m => m.type === 'error')

  assert.equal(warnings[0]?.text, 'stock low: 1 left')
  assert.equal(errors.length, 0)

  console.log('One warning, no errors.')
} finally {
  await browser.stop()
}
```

The types are `log`, `info`, `warn` and `error`. Reading the messages also empties the list, so save them in a variable if you need them twice.

A useful test for any page: open it, use it, and expect no errors.

## Downloads

<!-- code: src/ch07-captures/03-download.ts -->
```typescript
import { browser as vibium } from 'vibium'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'downloads-'))
const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  await page.setContent(`
    <a href="data:text/csv,id%2Cname%0A1%2CWireless%20Headphones" download="products.csv">Download CSV</a>
  `)

  const download = await page.capture.download(async () => {
    await page.find({ role: 'link', text: 'Download CSV' }).click()
  })
  assert.equal(download.suggestedFilename(), 'products.csv')

  const file = path.join(folder, 'products.csv')
  await download.saveAs(file) // waits until the download is complete
  assert.match(fs.readFileSync(file, 'utf8'), /Wireless Headphones/)

  console.log('Downloaded and checked.')
} finally {
  await browser.stop()
}
```

Don't stop at "a file arrived". Open it and check what's inside. An empty file has a good name too.

## Exercise

Make a page with a button that asks "Your name?" using `prompt()`, then shows "Hello, " and the name. Answer the prompt from your test and check the greeting. `accept('Ada')` types an answer and presses OK.

Stuck, or finished? Compare with [the solution](../exercises/ch07/solution.ts). It runs as it is: `npx tsx exercises/ch07/solution.ts`.

## Quiz

**1.** Why must you listen before you click?

- A. Vibium runs code from bottom to top
- B. Listening is slow
- C. The event could be over before you start listening
- D. You don’t have to

**2.** Your test awaits a click that opens a `confirm`, inside `capture.dialog()`. What happens?

- A. An error says the page is blocked by an open dialog
- B. The dialog is accepted
- C. The dialog never appears
- D. The browser closes

**3.** A test clicks Delete and nobody handles the `confirm`. What does the page get?

- A. OK
- B. An error
- C. No answer, forever
- D. Cancel

<details>
<summary>Show the answers</summary>

1. **C.** Events don’t wait for you.
2. **A.** The click can’t finish until the dialog is answered.
3. **D.** Vibium dismisses dialogs nobody is listening for.

</details>

---

Next: [The network](08-network.md)
