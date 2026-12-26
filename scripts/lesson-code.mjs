// Copies each file named in a lesson into the code block below its marker:
//   <!-- code: src/ch03-first-test/03-complete-test.ts -->
// With --check it changes nothing and fails if a lesson is out of date.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'

const check = process.argv.includes('--check')
const lessons = [...readdirSync('chapters').filter(f => f.endsWith('.md')).map(f => `chapters/${f}`), 'reference/cheat-sheet.md']
const block = /(<!-- code: (\S+) -->\n```(\w+)\n)[\s\S]*?(\n?```\n)/g
let stale = 0
let blocks = 0

for (const lesson of lessons) {
  const before = readFileSync(lesson, 'utf8')
  const after = before.replace(block, (_, open, file) => {
    blocks++
    return `${open}${readFileSync(file, 'utf8').trimEnd()}\n\`\`\`\n`
  })
  if (after === before) continue
  stale++
  console.log(`${check ? 'Out of date' : 'Updated'}: ${lesson}`)
  if (!check) writeFileSync(lesson, after)
}

console.log(`${blocks} code blocks checked.`)
if (check && stale) process.exit(1)
