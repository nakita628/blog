// Lints every workflow under .github/workflows with actionlint, the same checker as the Go
// binary, loaded from the `actionlint` npm package (a WebAssembly build). The npm package ships
// no executable, so this is the command `bun run lint:actions` runs — on any machine with the
// dependencies installed, without a binary on PATH.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { createLinter } from 'actionlint'

const WORKFLOWS = '.github/workflows'

const lint = await createLinter()

const findings = readdirSync(WORKFLOWS)
  .filter((name) => name.endsWith('.yml') || name.endsWith('.yaml'))
  .toSorted()
  .flatMap((name) => {
    const file = join(WORKFLOWS, name)
    return lint(readFileSync(file, 'utf8'), file)
  })

if (findings.length > 0) {
  process.stderr.write(
    `${findings
      .map(
        (finding) =>
          `${finding.file}:${finding.line}:${finding.column}: ${finding.message} [${finding.kind}]`,
      )
      .join('\n')}\n`,
  )
  process.stderr.write(`\nactionlint: ${findings.length} problem(s) in ${WORKFLOWS}\n`)
  process.exit(1)
}
process.stdout.write(`actionlint: every workflow in ${WORKFLOWS} passes\n`)
