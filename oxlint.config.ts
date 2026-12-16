import { defineConfig } from 'oxlint'

// The rules follow the hekireki repository's lint/oxlint.ts: every category that finds bugs is an error, nothing
// is a warning, and the pedantic / style / restriction rules below are named one by one.
export default defineConfig({
  plugins: ['typescript', 'unicorn', 'import', 'promise', 'node', 'vue', 'jest'],
  options: {
    typeAware: true,
    typeCheck: true,
    // A rule that stops firing must have its `oxlint-disable` comment deleted with it, otherwise
    // the suppression silently outlives its reason.
    reportUnusedDisableDirectives: 'deny',
    // Nothing here is configured as a warning; this keeps a rule that defaults to `warn` from
    // slipping through unnoticed.
    denyWarnings: true,
  },
  categories: {
    correctness: 'error',
    suspicious: 'error',
    perf: 'error',
  },
  ignorePatterns: ['.vitepress/dist/**', '.vitepress/cache/**'],
  rules: {
    eqeqeq: 'error',
    'no-var': 'error',
    'prefer-const': 'error',
    'no-param-reassign': ['error', { props: true }],
    'no-plusplus': 'error',
    'typescript/no-explicit-any': 'error',
    'typescript/no-non-null-assertion': 'error',
    'typescript/consistent-type-imports': 'error',
    'typescript/consistent-type-assertions': ['error', { assertionStyle: 'never' }],
    'typescript/no-misused-promises': 'error',
    'typescript/require-await': 'error',
    'typescript/prefer-readonly': 'error',
    'typescript/prefer-nullish-coalescing': 'error',
    'typescript/switch-exhaustiveness-check': 'error',
    'typescript/no-unsafe-argument': 'error',
    'typescript/no-unsafe-assignment': 'error',
    'typescript/no-unsafe-member-access': 'error',
    'typescript/no-unsafe-call': 'error',
    'typescript/no-unsafe-return': 'error',
    'typescript/strict-void-return': 'error',
    'typescript/prefer-as-const': 'error',
    'typescript/return-await': 'error',
    'typescript/use-unknown-in-catch-callback-variable': 'error',
    // A condition is a boolean: `x !== undefined`, `s !== ''`, `n > 0`, never a value that
    // JavaScript coerces.
    'typescript/strict-boolean-expressions': ['error', { allowNullableObject: false }],
    // A `?.`, a `??` or an `if` the types say can only go one way is a wrong type or a leftover.
    'typescript/no-unnecessary-condition': 'error',
    'unicorn/no-array-for-each': 'error',
    'unicorn/prefer-array-some': 'error',
    'unicorn/prefer-spread': 'error',
    'unicorn/prefer-string-replace-all': 'error',
    'unicorn/prefer-string-slice': 'error',
    'unicorn/prefer-native-coercion-functions': 'error',
    'unicorn/prefer-import-meta-properties': 'error',
    'unicorn/no-lonely-if': 'error',
    'unicorn/no-instanceof-array': 'error',
    'unicorn/prefer-date-now': 'error',
    'unicorn/throw-new-error': 'error',
    // `xs.map(f)` hands `f` the index and the array as well.
    'unicorn/no-array-callback-reference': 'error',
    // A copy is asked for by name (`toSorted`, `toReversed`): `sort` and `reverse` write the
    // array they are called on.
    'unicorn/no-array-sort': 'error',
    'unicorn/no-array-reverse': 'error',
    'require-unicode-regexp': 'error',
    'import/no-cycle': 'error',
    'import/no-duplicates': 'error',
    'promise/param-names': 'error',
    'promise/no-return-wrap': 'error',
    'promise/no-nesting': 'error',
    'promise/prefer-await-to-then': 'error',
    'node/no-path-concat': 'error',
    'max-depth': ['error', { max: 3 }],
    complexity: ['error', { max: 15 }],
    'max-nested-callbacks': ['error', { max: 3 }],
    'no-nested-ternary': 'error',
    'no-alert': 'error',
    'symbol-description': 'error',
    // `__POSTS__` / `__TAGS__` are the constants Vite's `define` puts in the client bundle
    // (.vitepress/config.ts, declared in .vitepress/env.d.ts); the underscores are their names.
    'no-underscore-dangle': ['error', { allow: ['__POSTS__', '__TAGS__'] }],
    // A stylesheet is imported for what it does to the page, not for a value.
    'import/no-unassigned-import': ['error', { allow: ['**/*.css'] }],
    // The tests: strict equality, one spelling, no focused or skipped tests left behind.
    'jest/no-identical-title': 'error',
    'jest/no-disabled-tests': 'error',
    'jest/no-focused-tests': 'error',
    'jest/prefer-to-be': 'error',
    'jest/prefer-strict-equal': 'error',
    'jest/consistent-test-it': ['error', { fn: 'it', withinDescribe: 'it' }],
    'jest/require-top-level-describe': 'error',
  },
})
