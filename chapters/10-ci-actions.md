# 10. GitHub Actions

*You need [Git](https://git-scm.com) and a free GitHub account.*

In this chapter, GitHub runs your tests before each change goes in, and stops the ones that break something.

## The words

- A **commit** is a saved version of your project. To **push** is to send your commits to GitHub.
- A **branch** is a separate line of work. The main one is called `main`.
- A **pull request** asks to bring a branch into `main`. It's where people, and tests, check the change.
- A **workflow** is a file that says what to run, and when.
- A **job** runs on a fresh computer that GitHub lends you, called a **runner**.
- A **step** is one command, or a ready-made **action**.

## The workflow

In your project from chapter 9, save this as `.github/workflows/tests.yml`:

<!-- code: .github/workflows/tests.yml -->
```yaml
name: Tests

on:
  pull_request:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read

concurrency:
  group: ${{ github.workflow }}-${{ github.head_ref || github.run_id }}
  cancel-in-progress: true

jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7

      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm

      - name: Install packages
        run: npm ci

      - name: Install Chrome
        run: npx vibium install

      - name: Let Chrome use its sandbox
        run: echo 0 | sudo tee /proc/sys/kernel/apparmor_restrict_unprivileged_userns

      - name: Check types
        run: npm run typecheck

      - name: Run the tests
        run: npm test
        env:
          AUT_BASE_URL: ${{ vars.AUT_BASE_URL }}

      - name: Save recordings of failed tests
        if: failure()
        uses: actions/upload-artifact@v7
        with:
          name: recordings
          path: recordings/
          if-no-files-found: ignore
          retention-days: 7
```

Here are the parts that need explaining.

**`on`** says when it runs: when a pull request is opened or changed, and when something reaches `main`. A push to another branch doesn't start it until there's a pull request. `workflow_dispatch` adds a button, so you can also start it by hand.

**`permissions`** lets the workflow read your code and nothing else. Give it only what it needs.

**`concurrency`** stops an old run when you push again to the same pull request. You only care about the newest one.

**`timeout-minutes`** ends a run that hangs. Without it, GitHub waits six hours.

**The install steps.** `npm ci` installs exactly what's in your lock file. `npx vibium install` downloads the Chrome that goes with your Vibium version. In this course's own runs, the two take 5 to 8 seconds together, so there's no need to save Chrome between runs.

**The sandbox line.** Chrome keeps web pages in a sandbox, so a bad page can't touch the rest of the computer. Recent versions of Ubuntu block a feature the sandbox needs, and Chrome won't start. This line allows it again on the runner, which is thrown away afterwards. Many guides turn the sandbox off with `--no-sandbox` instead. Keep it on when you can.

**`if: failure()`** saves the recordings from chapter 9, but only when something fails. You'll find them at the bottom of the run's page, under Artifacts.

**`vars.AUT_BASE_URL`** is optional. Set it in your repository under Settings → Secrets and variables → Actions → Variables. Passwords and keys go under Secrets, never Variables, because variables can appear in the logs.

## Put it on GitHub

First, tell Git what to leave out. Create a file named `.gitignore`:

```
node_modules/
recordings/
```

Then save your first version:

```bash
git init -b main
git add .
git commit -m "Add my first tests"
```

On GitHub, create a new, empty repository. It then shows you two commands, `git remote add` and `git push`. Run them.

Open the **Actions** tab, click the run, then the job. You can follow each step, and the summary lists how many tests passed.

## See it catch a mistake

Now do what a team does every day. Make a change on a branch:

```bash
git switch -c change-a-price
```

In `checkout.test.ts`, change `$97.98` to `$90.00`. Then:

```bash
git commit -am "Expect a different total"
git push -u origin change-a-price
```

GitHub offers to open a pull request. Accept, and watch the check go red. Then:

1. Open the failed run and read the message. It shows both values.
2. Download the recording and open it at [player.vibium.dev](https://player.vibium.dev).
3. Change the price back, commit and push. The same pull request goes green.

## Make it count

A red check is only a warning. By default, anyone can still merge. To stop that:

1. Go to Settings → Rules → Rulesets, and create a branch ruleset.
2. Set it to **Active** and target the default branch.
3. Turn on **Require a pull request before merging**. If you work alone, set the required approvals to 0.
4. Turn on **Require status checks to pass**, and add the check named `test`.

Now a change can't go in until the tests pass. On a free account, this works for public repositories.

## What are we really testing?

Our tests check a practice shop that's already online. The shop's code lives somewhere else, so changing your tests never changes the shop. That's fine for learning, and for a regular check of a live site.

At work, you'd usually keep the tests next to the app's code, and test the **new** version before anyone sees it. The workflow starts the app on the runner, or puts it on a preview address first. Then `AUT_BASE_URL` points the same tests at that copy.

## Good habits

- **Fix a red run before you add anything.** Once people get used to red, they stop looking.
- **Don't add retries to hide flaky tests.** Go back to chapter 5 and find the missing wait.
- **Keep it quick.** People wait for five minutes. They don't wait for forty.
- **Keep actions up to date.** `@v7` means "the newest version 7". Teams with stricter rules pin an exact commit instead.

## Exercise

Set this up in your own repository. You're done when you've seen a green run, a red one with its recording, and a merge button that stays blocked while the check is red.

## Quiz

**1.** Where does Chrome come from in this workflow?

- A. GitHub’s own copy
- B. Vibium downloads the version that goes with it
- C. You upload it
- D. A Docker image

**2.** When are the recordings uploaded?

- A. On every run
- B. Once a week
- C. When a test fails
- D. Never: you copy them by hand

**3.** The check is red, but someone merges anyway. What was missing?

- A. A longer timeout
- B. A rule that requires the check to pass
- C. A faster runner
- D. More tests

**4.** Your tests need a password for a test account. Where does it go?

- A. Secrets
- B. Variables
- C. The workflow file
- D. `package.json`

<details>
<summary>Show the answers</summary>

1. **B.** A runner starts empty, so this happens on every run.
2. **C.** That’s what `if: failure()` means.
3. **B.** Without the rule, a red check is only a warning.
4. **A.** GitHub hides secrets in the logs.

</details>

---

Next: [Other CI tools, and Docker](11-ci-docker.md)
