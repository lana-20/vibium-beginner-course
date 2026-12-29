# Vibium for beginners

A free course on testing websites with [Vibium](https://github.com/VibiumDev/vibium) and TypeScript. It has 129 short videos, 13 written chapters, code you can run, and one practice shop. You don't need any testing experience.

**[Watch the videos](https://www.daisyladybug.com/courses/browser-testing-with-vibium-typescript/)** · **[Start reading](chapters/00-intro.md)** · [Cheat sheet](reference/cheat-sheet.md) · [Practice shop](https://automation-exercise.daisyladybug.com)

## Run it

You need Node.js 22.12 or later.

```bash
npm install
npx vibium install      # makes sure Chrome for Testing is there
npm run ch03:complete   # one script, with a visible browser
CI=true npm test        # every Vitest suite, with no window
```

## Chapters

| | Read | Code |
|---|---|---|
| | [Introduction](chapters/00-intro.md) | |
| 1 | [The landscape](chapters/01-landscape.md) | |
| 2 | [How Vibium works](chapters/02-architecture.md) | [src/ch02-architecture](src/ch02-architecture) |
| 3 | [Your first test](chapters/03-first-test.md) | [src/ch03-first-test](src/ch03-first-test) |
| 4 | [Forms](chapters/04-forms.md) | [src/ch04-forms](src/ch04-forms) |
| 5 | [Checking and waiting](chapters/05-assertions-waiting.md) | [src/ch05-assertions](src/ch05-assertions) |
| 6 | [Organizing tests](chapters/06-organizing-tests.md) | [src/ch06-organizing](src/ch06-organizing) |
| 7 | [Events](chapters/07-captures.md) | [src/ch07-captures](src/ch07-captures) |
| 8 | [The network](chapters/08-network.md) | [src/ch08-network](src/ch08-network) |
| 9 | [Getting ready for CI](chapters/09-ci-local.md) | [src/ch09-ci](src/ch09-ci) |
| 10 | [GitHub Actions](chapters/10-ci-actions.md) | [tests.yml](.github/workflows/tests.yml) |
| 11 | [What’s next](chapters/11-whats-next.md) | |
| 12 | [Other CI tools, and Docker](chapters/12-ci-docker.md) (optional) | |
| 13 | [AI agents](chapters/13-ai-agents.md) (bonus) | [src/ch10-mcp](src/ch10-mcp) |

Exercise solutions are in [exercises](exercises). `package.json` has a script for each example, such as `npm run ch05:totals`.

## Settings

| Variable | Default | What it does |
|---|---|---|
| `CI` | not set | `true` hides the browser window |
| `AUT_BASE_URL` | the practice shop | The site to test |
| `TEST_TIMEOUT` | `60000` | Longest time for one Vitest test, in milliseconds |

## Changing a lesson

Complete examples in the lessons are copied from `src/`. Edit the file there, then run `npm run lessons`. CI runs `npm run lessons:check` and fails if a lesson is out of date.

## License

- **Code:** [MIT](LICENSE). Use it however you like, including the samples in the lessons.
- **Lessons:** [all rights reserved](LICENSE-LESSONS.md). Read them and learn from them, but please ask before you republish them.
