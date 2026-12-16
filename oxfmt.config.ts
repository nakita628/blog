import { defineConfig } from 'oxfmt'

export default defineConfig({
  ignorePatterns: ['**/node_modules/**', '**/dist/**', '**/.vitepress/cache/**'],
  printWidth: 100,
  singleQuote: true,
  semi: false,
  sortTailwindcss: {
    stylesheet: '.vitepress/theme/tailwind.css',
    functions: ['clsx', 'cn', 'cva', 'tw'],
  },
  sortImports: {},
})
