# 1. The landscape

Four open-source tools come up again and again in browser testing: Selenium, Playwright, Cypress and Vibium. They all make a browser do what a person would do. They differ in how they talk to it.

This chapter has no code. Ten minutes here will make job ads, blog posts and team debates easier to follow.

## Two ways to talk to a browser

A test runs outside the browser, so it needs a language the browser understands.

- **WebDriver** is a web standard, like HTML. Every major browser supports it. The original version works like a walkie-talkie: you send one command, then wait for the answer. The browser can't speak first.
- **Chrome DevTools Protocol (CDP)** is what Chrome's own developer tools use. It works in both directions, so the browser can say "a message was just logged". But it belongs to Chrome, not to everyone.

**WebDriver BiDi** brings the two ideas together. BiDi is short for bidirectional: a standard that lets both sides speak. Chrome, Edge and Firefox support it. Safari has only the first pieces, though work is under way in WebKit, the engine behind it. The standard itself is still being finished.

## The four tools

**Selenium** is the oldest of the four. Jason Huggins created it at ThoughtWorks in 2004. It works with every major browser and many languages, and large companies rely on it. You often add your own test runner and waiting logic. Selenium 4 is gradually adding BiDi, and you turn it on yourself.

**Playwright** came from Microsoft in 2020. It waits for elements automatically, and includes a test runner and good debugging tools. It drives Chrome through CDP, and uses its own builds of Firefox and WebKit. It's a very common choice for new projects.

**Cypress** runs your test inside the browser, next to your app. Front-end developers like its quick feedback. That design also limits it: tests are JavaScript or TypeScript only, and a second tab needs a plugin that only works in the Chrome family.

**Vibium** is the newest. Its first public release was in December 2025, and it was also created by Jason Huggins. It's built on WebDriver BiDi and runs Chrome and Firefox. It's designed for coding agents as well as people, so you can use it three ways: from code, from the terminal, or through an AI agent.

| | Selenium | Playwright | Cypress | Vibium |
|---|---|---|---|---|
| Talks to the browser with | WebDriver, some BiDi | CDP and its own builds | Runs inside; CDP or BiDi | WebDriver BiDi |
| Languages | Java, Python, C#, Ruby, JavaScript | JavaScript, Python, Java, .NET | JavaScript | JavaScript, Python, Java |
| Browsers | All major ones | Chromium, Firefox, WebKit | Chrome family, Firefox, experimental WebKit | Chrome, Firefox |
| Test runner included | No | Yes, for JavaScript | Yes | No |
| Tools for AI agents | Yes, new | Yes | Yes | Yes, from the start |
| Best for | Many browsers and languages | Most new web projects | Front-end teams | Agents, and small readable tests |

TypeScript works wherever JavaScript does.

## So why Vibium?

It has a small set of commands, so you spend your time on testing ideas instead of tool details. The same commands also work when an AI agent is driving, which is where a lot of testing is heading.

Be realistic, though. Vibium is young and changes quickly. Few job ads mention it yet, and many ask for Playwright or Selenium. The skills here carry over: finding elements, waiting properly, isolating tests and running them in CI work much the same way in all of them.

## Exercise

Find two job ads: one for a QA engineer and one for a test automation engineer. For each, write down:

1. Which testing tools it names.
2. Which languages it asks for.
3. Any words you don't know yet, such as CI or flaky.

Keep the list. By chapter 10 you should be able to explain most of it.

## Quiz

**1.** What does BiDi add to classic WebDriver?

- A. Support for more languages
- B. The browser can send messages first
- C. A test runner
- D. Support for mobile apps

**2.** Which tool runs your test inside the browser?

- A. Selenium
- B. Playwright
- C. Vibium
- D. Cypress

**3.** A team needs to test in Safari itself, using a web standard. Which tool fits best?

- A. Selenium
- B. Cypress
- C. Vibium
- D. Playwright

<details>
<summary>Show the answers</summary>

1. **B.** With classic WebDriver, the browser only answers. With BiDi, it can report events as they happen.
2. **D.** The others control the browser from outside.
3. **A.** Safari supports classic WebDriver. Playwright tests WebKit, the engine behind Safari, but not Safari itself.

</details>

---

Next: [How Vibium works](02-architecture.md)
