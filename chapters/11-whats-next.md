# 11. What’s next

You can now test a website with code, organize those tests, and have GitHub run them on every change. Here's what's worth remembering.

## The five habits

1. **Do, wait, check.** Wait for a sign on the page, not for the clock.
2. **See every test fail once.** Otherwise you don't know that it can.
3. **Give each test its own fresh start.** New context, own data, any order.
4. **Find things the way people do.** Use what they see: buttons, labels and text. If that's hard, the page may have a problem.
5. **Work out the right answer yourself.** Don't copy it from the page you're testing.

These are true in every tool.

## Practice

Pick a site you own, or a [public practice site](https://www.daisyladybug.com/vibium/research/), and write five tests:

- One that opens the main page and checks it works.
- One search, with a result.
- One search with no results.
- One form with a mistake in it.
- One complete journey, from start to finish.

Get permission before you test a site that isn't yours. Never load one with traffic.

## Go further

- **Try Playwright.** Rewrite two of your tests. You'll recognize nearly everything, and many jobs ask for it.
- **Test in Firefox.** Install it with `npx vibium install --engine firefox`, then run `VIBIUM_ENGINE=firefox npm test`. On Windows, Vibium can't download Firefox. Install it from [firefox.com](https://www.firefox.com), then run this in PowerShell:

  ```powershell
  $env:VIBIUM_ENGINE = 'firefox'; $env:VIBIUM_ENGINE_PATH = 'C:\Program Files\Mozilla Firefox\firefox.exe'
  npm test
  Remove-Item Env:VIBIUM_ENGINE, Env:VIBIUM_ENGINE_PATH
  ```

  The last line takes you back to Chrome.
- **Read the [Vibium JavaScript guide](https://www.daisyladybug.com/vibium/javascript/)** for the commands we skipped.
- **Learn about accessibility.** Testers who know it are rare and valuable.

Vibium changes quickly. If something here no longer works, first check that you have version 26.11.16. Then [open an issue](https://github.com/lana-20/vibium-beginner-course/issues) and say which chapter it's in.

---

That's the core of the course. Two extras are left, for when you need them.

Next: [Other CI tools, and Docker](12-ci-docker.md)
