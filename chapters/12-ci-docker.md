# 12. Other CI tools, and Docker

*Optional. Read it when your team uses something other than GitHub Actions.*

## The same steps, in other words

Companies use many CI tools. GitLab CI and Jenkins are two you're likely to meet. The names change, but the job doesn't:

| | GitHub Actions | GitLab CI | Jenkins |
|---|---|---|---|
| The file | `.github/workflows/tests.yml` | `.gitlab-ci.yml` | `Jenkinsfile` |
| The computer | `runs-on` | `image` | `agent` |
| A command | `run` | `script` | `sh` |
| Keep files | `upload-artifact` | `artifacts` | `archiveArtifacts` |

The commands are the ones you already know:

```bash
npm ci
npx vibium install
npm test
```

That's why we kept everything in `npm` commands, and the settings in environment variables. Check that `CI` is `true` in your tool. If it isn't, set it yourself.

GitLab and Jenkins can also show your results as a list of tests. They read a file format called JUnit, and Vitest can write it:

```bash
npx vitest run --reporter=default --reporter=junit --outputFile=results.xml
```

## Do you need Docker?

Probably not yet.

A Docker **image** is a computer in a box: an operating system, some tools and your settings, packed so they're the same everywhere. A **container** is that box, running.

People often use one to save time, so Chrome is already there. This course tried that in June 2026:

| | Time for the whole job |
|---|---|
| Without Docker (4 runs) | 96 to 113 seconds |
| With Docker (15 runs) | 101 to 114 seconds |

It saved nothing, because the image has to be downloaded too. It also took ten failed runs to get working. Today, installing Vibium and Chrome takes 5 to 8 seconds. **Measure before you optimize.**

Docker does help when:

- **Your CI tool only runs containers.** GitLab's shared runners work this way.
- **Everyone needs the same machine,** down to the system files.
- **Your company runs its own CI computers.** They can keep the image, so it's downloaded once.

If that's you, know that Chrome needs system files that small images leave out. It also won't start as `root` with its sandbox on, and containers usually run as `root`.

## Exercise

Look at three of your runs from chapter 10. How long do the two install steps take, compared with the tests? Write down, in one sentence, whether Docker would help your project.

## Quiz

**1.** Your new team uses Jenkins. What changes in your tests?

- A. Everything
- B. The selectors
- C. Nothing: the pipeline file changes
- D. You need a different browser

**2.** Why didn't Docker make this course's tests faster?

- A. The image has to be downloaded too
- B. Docker can't run Chrome
- C. The tests were too short
- D. GitHub slows containers down

**3.** What's a good reason to use your own image?

- A. It looks professional
- B. Your tests are flaky
- C. GitHub requires it
- D. Everyone needs exactly the same machine

<details>
<summary>Show the answers</summary>

1. **C.** The tests only need `npm` commands and a few settings.
2. **A.** Measure before you optimize.
3. **D.** Docker won't fix a missing wait.

</details>

---

Next: [AI agents](13-ai-agents.md)
