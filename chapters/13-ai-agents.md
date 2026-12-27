# 13. AI agents

*Bonus chapter. You need Claude Desktop, or another app that supports MCP.*

You've written every step yourself. Now you'll describe a goal and let an AI agent work out the steps, using the same Vibium underneath.

## What MCP is

**MCP**, the Model Context Protocol, is a standard way to give an AI app new tools. Vibium's MCP server offers it 92: open a page, click, type, take a screenshot and so on. The agent chooses which to use.

## Set it up

1. In Claude Desktop, open **Settings → Developer → Edit Config**.
2. Add Vibium. If other servers are listed, keep them:

```json
{
  "mcpServers": {
    "vibium": {
      "command": "npx",
      "args": ["-y", "vibium@26.11.16", "mcp"]
    }
  }
}
```

3. Quit Claude Desktop completely, then open it again.

If something doesn't work, see [Vibium's guide for Claude Desktop](https://github.com/VibiumDev/vibium/blob/main/docs/how-to-guides/using-vibium-with-claude-desktop.md).

Then ask:

> Use Vibium to open automation-exercise.daisyladybug.com/products. Choose Electronics in the Category menu. How many products are there, and what are they called?

A browser opens, and you can watch it work.

## The same job in code

<!-- code: src/ch10-mcp/typescript-vs-mcp.ts -->
```typescript
import { browser as vibium } from 'vibium'
import assert from 'node:assert/strict'

const AUT = process.env.AUT_BASE_URL || 'https://automation-exercise.daisyladybug.com'

const browser = await vibium.start({ headless: process.env.CI === 'true' })

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  await page.go(`${AUT}/products`)
  await page.find({ css: 'select:has(option[value="Electronics"])' }).selectOption('Electronics')
  await page.find({ text: 'Showing 3 of 12 products' })

  const names = await page.findAll({ css: 'a[href*="/products/prod_"] h3' })
  assert.equal(names.length, 3)
  for (const name of names) console.log(await name.text())
} finally {
  await browser.stop()
}
```

| | Code | Agent |
|---|---|---|
| You provide | Every step | The goal |
| Same steps each time? | Yes | No |
| Costs | Nothing per run | AI usage each time |
| When the page changes | The test fails and tells you | It may find another way, and not mention it |
| Best for | Checking the same thing on every push | Exploring something new |

Look at the fourth row. An agent that works around a problem is helpful when you're exploring. In a test, it can hide a bug.

## Explore with the agent, keep the code

Ask the agent to look around and draft a test. Then treat the draft like code from a new colleague:

1. **Run it.**
2. **Break it.** Change an expected value. Does it fail? If not, it isn't testing anything.
3. **Check the waits.** Is there one after each action?
4. **Check the facts.** Did the agent work out what *should* happen, or just copy what it saw? If the page has a bug, a copied value makes the bug look correct.

Here's a mistake to look for. The draft searches for coffee, then checks that headphones are gone:

```typescript
const headphones = await page.find({ text: 'Wireless Headphones' })
assert.ok(!(await headphones.isVisible()))
```

It reads well, but it can't pass. The search removes headphones from the page, so `find` waits 30 seconds and fails. You know the right way from chapter 5: `findAll`, then expect zero.

## Stay safe

- An agent can click anything you can. Use test sites and test accounts, never your bank.
- Web pages can contain text written to trick an agent. Watch what it does on sites you don't control.
- Don't type passwords into the chat.

## Exercise

Ask your agent:

> Explore the search on automation-exercise.daisyladybug.com/products. Then write a Vibium TypeScript test that searches for coffee, checks that Coffee Maker is listed, and checks that Wireless Headphones isn't.

Go through the four steps above and fix what you find. No agent? Write the test yourself.

Stuck, or finished? Compare with [the solution](../exercises/ch13/solution.ts). It runs as it is: `npx tsx exercises/ch13/solution.ts`.

## Quiz

**1.** Which job suits an agent best?

- A. Running the same check on every push
- B. Looking around a new page to see what’s worth testing
- C. Measuring speed
- D. Storing passwords

**2.** An agent wrote a test, and it passes. What’s next?

- A. Publish it
- B. Delete it
- C. Ask for ten more
- D. Break it on purpose and see if it fails

**3.** Why can it be bad if an agent works around a problem?

- A. A real bug can go unnoticed
- B. It uses more memory
- C. It closes the browser
- D. It changes your code

<details>
<summary>Show the answers</summary>

1. **B.** Once you know what to check, code is cheaper and gives the same steps every time.
2. **D.** A test that can’t fail tells you nothing.
3. **A.** A customer might not find the way around.

</details>

---

That's the last chapter. Back to [all the chapters](../README.md#chapters).
