# Vibium for beginners

Learn to test a website with code. You'll write small programs that open a browser, click, type and check the result. By the end, GitHub will run your tests for you before each change goes in.

## Is this for you?

Yes, if you can read basic JavaScript or TypeScript: variables, functions, `async` and `await`. You don't need any testing experience.

For chapter 10 you'll also need [Git](https://git-scm.com) and a free GitHub account. That chapter shows you each command.

Would you rather watch? The [video course](https://www.daisyladybug.com/courses/browser-testing-with-vibium-typescript/) follows the same chapters, and goes further. It's free, too.

If you already test with Playwright, Selenium or Cypress, read chapter 2, then pick what you need from chapters 5, 7 and 8.

## Try it now

You need [Node.js](https://nodejs.org) 22.12 or later. Version 24 is a good choice. Then:

```bash
git clone https://github.com/lana-20/vibium-beginner-course
cd vibium-beginner-course
npm install
npx vibium install
npm run ch03:complete
```

The first time, this downloads Chrome for Testing, about 220 MB, so give it a minute. npm may warn you about install scripts. You can ignore that, because `npx vibium install` makes sure Chrome is there. The last command opens a browser, visits a practice shop, checks four things and closes. You should see:

```
All checks passed.
```

That's a real browser test. In chapter 3 you'll write it yourself.

## What you'll make

Everything runs against one practice shop: [automation-exercise.daisyladybug.com](https://automation-exercise.daisyladybug.com). You can't break it, and no order is real.

| Chapter | You'll be able to |
|---|---|
| [1. The landscape](01-landscape.md) | Say what the main testing tools do and how they differ |
| [2. How Vibium works](02-architecture.md) | Find things on a page and explain browser, context, page and element |
| [3. Your first test](03-first-test.md) | Write a test, break it, and read the failure |
| [4. Forms](04-forms.md) | Search, use menus and complete a checkout |
| [5. Checking and waiting](05-assertions-waiting.md) | Write tests that don't fail at random |
| [6. Organizing tests](06-organizing-tests.md) | Turn scripts into a tidy test suite |
| [7. Events](07-captures.md) | Handle dialogs, console messages and downloads |
| [8. The network](08-network.md) | Test what happens when a server fails |
| [9. Getting ready for CI](09-ci-local.md) | Run without a visible window and keep a recording of each failure |
| [10. GitHub Actions](10-ci-actions.md) | Run the suite on every change, and stop a broken one from going in |
| [11. What’s next](11-whats-next.md) | Take the habits to a site of your own |
| [12. Other CI tools, and Docker](12-ci-docker.md) (optional) | Recognize the same steps in GitLab and Jenkins, and know when Docker helps |
| [13. AI agents](13-ai-agents.md) (bonus) | Let an agent explore, then keep the test |

## How to use it

- **Type the code.** Copying teaches much less.
- **Do the exercise before you open the solution.** Every solution is a real file you can run.
- **Break things on purpose.** Reading failures is half the job.
- **Keep the [cheat sheet](../reference/cheat-sheet.md) open.**

The code uses Vibium 26.11.16. Every script and solution was run against the live shop with that version.

## Who wrote this

Lana Begunova has worked in test automation for eight years, on the web and on mobile. Lana contributes to Vibium and is thanked in its [v26.5.31 release notes](https://github.com/VibiumDev/vibium/releases/tag/v26.5.31). More at [daisyladybug.com](https://www.daisyladybug.com).

---

Next: [The landscape](01-landscape.md)
