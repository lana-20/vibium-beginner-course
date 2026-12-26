# 10. GitHub Actions

*Bonus chapter. You need a GitHub account.*

In this chapter, GitHub runs your tests every time you push.

## The words

- A **workflow** is a file that says what to run, and when.
- A **job** runs on a fresh computer that GitHub lends you, called a **runner**.
- A **step** is one command, or a ready-made **action**.

## The whole file

Save this as `.github/workflows/tests.yml`:

<!-- code: .github/workflows/tests.yml -->
```yaml
name: Tests

on:
  push:
    branches: [main]
  pull_request:
  workflow_dispatch:

permissions:
  contents: read

jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v7

      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm

      - name: Install packages and Chrome
        run: |
          npm ci
          npx vibium install

      - name: Let Chrome use its sandbox
        run: echo 0 | sudo tee /proc/sys/kernel/apparmor_restrict_unprivileged_userns

      - name: Check types and lessons
        run: |
          npm run typecheck
          npm run lessons:check

      - name: Run the tests
        run: npm run test:ci
        env:
          AUT_BASE_URL: ${{ vars.AUT_BASE_URL }}

      - name: Save recordings of failed tests
        if: failure()
        uses: actions/upload-artifact@v7
        with:
          name: recordings
          path: recordings/
          if-no-files-found: ignore
```

That's all of it. Here are the parts that need explaining.

**`npm ci` brings the browser.** Installing Vibium also downloads the matching Chrome, as it did on your computer. The next step, `vibium install`, does nothing if Chrome is already there. If the download was skipped or failed, it tries again and shows you the error.

**The sandbox line.** Chrome keeps web pages in a sandbox, so a bad page can't touch the rest of the computer. Recent versions of Ubuntu block a feature the sandbox needs, and Chrome won't start. This line allows it again on the runner, which is thrown away afterwards. Many guides turn the sandbox off with `--no-sandbox` instead. Keep it on when you can.

**`if: failure()`** saves the recordings from chapter 9, but only when a test fails. You'll find them at the bottom of the run's page, under Artifacts.

**`vars.AUT_BASE_URL`** is optional. Set it in your repository under Settings → Secrets and variables → Actions → Variables. Passwords and keys go under Secrets, never Variables, because variables can appear in the logs.

## Watch it run

1. Commit the file and push.
2. Open your repository on GitHub and choose the **Actions** tab.
3. Click the run, then the job, to follow each step.

Now break a test on purpose and push that. Find the red step, read the message, download the recording and open it at [player.vibium.dev](https://player.vibium.dev). Then fix it and watch it go green.

## Good habits

- **Fix a red run before you add anything.** Once people get used to red, they stop looking.
- **Don't add retries to hide flaky tests.** Go back to chapter 5 and find the missing wait.
- **Keep it quick.** People wait for five minutes. They don't wait for forty.

## Exercise

Set this up in your own repository. You're done when you've seen a green run, a red run, and a recording from the red one.

## Quiz

**1.** Where does Chrome come from in this workflow?

- A. GitHub’s own copy
- B. `npm ci` downloads the version that goes with Vibium
- C. You upload it
- D. A Docker image

**2.** When are the recordings uploaded?

- A. On every run
- B. Once a week
- C. When a test fails
- D. Never: you copy them by hand

**3.** Your tests need a password for a test account. Where does it go?

- A. Secrets
- B. Variables
- C. The workflow file
- D. `package.json`

<details>
<summary>Show the answers</summary>

1. **B.** A runner starts empty, so this happens on every run.
2. **C.** That’s what `if: failure()` means.
3. **A.** GitHub hides secrets in the logs.

</details>

---

Next: [Docker](11-ci-docker.md)
