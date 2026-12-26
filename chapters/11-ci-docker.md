# 11. Docker

*Bonus chapter. Most small projects can skip it.*

A Docker **image** is a computer in a box: an operating system, some tools and your settings, packed so they're the same everywhere. A **container** is that box, running.

You could pack Chrome and Vibium into an image. Should you?

## "Isn't the browser already part of Vibium?"

Almost. Vibium itself is a small program, about 17 MB, with no browser inside. It fetches one for you:

| Browser | When it's downloaded |
|---|---|
| Chrome | When you run `npx vibium install`, or the first time your code starts Chrome. Before npm 12, `npm install vibium` downloads it too |
| Firefox | When you run `vibium install --engine firefox`, or the first time your code starts Firefox. On Windows, you install Firefox yourself |

On your computer, that happens once. A CI runner starts empty, so it happens on every run. That's the download people hope to avoid with Docker.

## Does Docker make it faster?

We measured it with this course's own tests, in June 2026:

| | Time for the whole job |
|---|---|
| Without Docker (2 runs) | 96 and 107 seconds |
| With Docker (17 runs) | 98 to 114 seconds |

**It made no real difference.** The image has to be downloaded too, and it's bigger: 399 MB, compared with about 224 MB for Chrome and its driver.

There was a second problem. GitHub changes the home folder inside a container. Vibium looks for Chrome in the home folder, so `npm ci` didn't see the copy in the image and downloaded another one. We paid for Chrome twice.

Two lessons: **measure before you optimize**, and check that your shortcut is actually being used.

## Good reasons to use it

- **Everyone gets the same machine.** "It works on mine" goes away, because there's only one machine.
- **You control when it changes.** GitHub updates its runners on its own schedule.
- **Your CI isn't GitHub.** Some services only run containers, and theirs may not have the system files Chrome needs.
- **Your runners keep images.** If your company runs its own machines, the image is downloaded once and reused. Then Docker really can be faster.

If none of these sounds like you, stay with chapter 10.

## The image

<!-- code: Dockerfile.ci -->
```dockerfile
FROM node:24-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 \
    libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 \
    libxrandr2 libgbm1 libasound2 libnspr4 libnss3 \
    libcairo2 libpango-1.0-0 libpangocairo-1.0-0 \
    libx11-6 libx11-xcb1 libxcb1 libxcursor1 libxext6 \
    libxi6 libxrender1 libxtst6 libdbus-1-3 \
    fonts-liberation ca-certificates \
    && rm -rf /var/lib/apt/lists/*

ENV XDG_CACHE_HOME=/opt/cache
ENV VIBIUM_CHROME_ARGS=--no-sandbox

RUN npm install -g vibium@26.11.16 && vibium install
```

- **`apt-get install`** adds system files that Chrome needs. `node:24-slim` leaves them out to stay small.
- **`XDG_CACHE_HOME`** tells Vibium where to keep browsers. It doesn't depend on the home folder, so it fixes the double download.
- **`--no-sandbox`** turns off Chrome's sandbox. Chrome refuses to start as `root` with it on, and containers usually run as `root`. That's a real loss of protection, so use this image for sites you trust, like your own.
- **The Vibium version** matches `package.json`. If they differ, `npm ci` may download a different Chrome.

## Build it, test it, then publish it

<!-- code: .github/workflows/build-ci-image.yml -->
```yaml
name: Build CI image

on:
  push:
    branches: [main]
    paths: [Dockerfile.ci]
  workflow_dispatch:

permissions:
  contents: read
  packages: write

env:
  IMAGE: ghcr.io/${{ github.repository_owner }}/vibium-ci

jobs:
  build:
    runs-on: ubuntu-latest
    timeout-minutes: 20
    steps:
      - uses: actions/checkout@v7

      - name: Build
        run: docker build -f Dockerfile.ci -t "$IMAGE:26.11.16" -t "$IMAGE:latest" .

      - name: Run the tests inside the new image
        run: docker run --rm -e CI=true -v "$PWD:/work" -w /work "$IMAGE:26.11.16" sh -c "npm ci && npm test"

      - uses: docker/login-action@v4
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - name: Publish
        run: docker push --all-tags "$IMAGE"
```

The middle step runs the course's tests inside the new image. If they fail, nothing is published. The image gets a version number as well as `latest`, so you can go back to an old one.

To use it, add one line to the job in `tests.yml` and remove the sandbox step:

```yaml
jobs:
  test:
    runs-on: ubuntu-latest
    container: ghcr.io/YOUR-NAME/vibium-ci:26.11.16
```

## Exercise

1. Look at three of your runs from chapter 10. How long does "Install packages and Chrome" take, compared with the tests?
2. Decide whether an image is worth it for your project. Write down your reason in one sentence.
3. If you have Docker, build the image and run the tests in it:

```bash
docker build -f Dockerfile.ci -t vibium-ci .
docker run --rm -v "$PWD:/work" -w /work vibium-ci sh -c "npm ci && CI=true npm test"
```

On a Mac or Windows computer, copy the project to a separate folder first. Running `npm ci` in the container replaces `node_modules` with the Linux version.

On a computer with an ARM chip, such as an Apple silicon Mac, add `--platform linux/amd64` to both commands.

## Quiz

**1.** What’s inside the Vibium package itself?

- A. Chrome and Firefox
- B. Chrome only
- C. A small program that downloads browsers
- D. A Docker image

**2.** Why wasn’t the course faster with Docker?

- A. Docker can’t run Chrome
- B. The image is a big download too, and Chrome was downloaded again anyway
- C. The tests were too short
- D. GitHub slows containers down

**3.** What’s the best reason to use your own image?

- A. You need the exact same machine everywhere
- B. It looks professional
- C. It’s required by GitHub
- D. Your tests are flaky

<details>
<summary>Show the answers</summary>

1. **C.** The browsers are separate downloads.
2. **B.** Measure before you optimize.
3. **A.** Docker won’t fix a missing wait.

</details>

---

Next: [AI agents](12-mcp.md)
