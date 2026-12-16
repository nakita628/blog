import type { KnipConfig } from 'knip'

// Knip (https://knip.dev) reports the files, exports and dependencies nothing reaches. A finding
// is fixed where it is found: the export keyword goes, the file is deleted, the dependency leaves
// package.json. What is listed here is only what Knip cannot see from the imports, each with its
// reason; `--treat-config-hints-as-errors` reports a list that no longer matches anything, so an
// exception does not outlive its reason.
const SCRIPT_BLOCK = /<script\b[^>]*>([\s\S]*?)<\/script>/gu
const CSS_IMPORT = /@import\s+['"]([^'"]+)['"]/gu

const config: KnipConfig = {
  // Dot-directories are skipped by default, and the theme, the data layer and the config all live
  // in .vitepress/. The lint scripts and the tests are run by package.json, by path.
  entry: ['**/*.paths.ts', 'lint/*.ts', '.vitepress/**/*.test.ts'],
  project: ['.vitepress/**/*.{ts,vue,css}', 'lint/**/*.ts', '**/*.paths.ts'],
  compilers: {
    // What a single-file component imports is in its <script> blocks.
    vue: (text: string) =>
      [...text.matchAll(SCRIPT_BLOCK)].map((match) => match[1] ?? '').join('\n'),
    // A stylesheet reaches Tailwind through `@import 'tailwindcss/...'`.
    css: (text: string) =>
      [...text.matchAll(CSS_IMPORT)].map((match) => `import '${match[1] ?? ''}'`).join('\n'),
  },
}

export default config
