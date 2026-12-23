// Lint rules for the site's scripts and tools. Run with `npx --yes eslint@10.17.0 .`
// There is no package.json on purpose: Cloudflare Pages serves this folder as it is, and a package.json
// would make it install packages on every deploy. That is why the rules and globals are written out here
// instead of coming from @eslint/js and globals.
const readonly = names => Object.fromEntries(names.map(name => [name, 'readonly']));

export default [
  { ignores: ['vendor/'] },
  {
    files: ['**/*.{js,mjs}'],
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    rules: {
      'constructor-super': 'error',
      'eqeqeq': 'error',
      'no-const-assign': 'error',
      'no-constant-condition': 'error',
      'no-debugger': 'error',
      'no-dupe-args': 'error',
      'no-dupe-else-if': 'error',
      'no-dupe-keys': 'error',
      'no-duplicate-case': 'error',
      'no-empty': 'error',
      'no-fallthrough': 'error',
      'no-func-assign': 'error',
      'no-import-assign': 'error',
      'no-invalid-regexp': 'error',
      'no-loss-of-precision': 'error',
      'no-redeclare': 'error',
      'no-self-assign': 'error',
      'no-sparse-arrays': 'error',
      'no-undef': 'error',
      'no-unreachable': 'error',
      'no-unsafe-finally': 'error',
      'no-unsafe-negation': 'error',
      'no-unused-vars': 'error',
      'no-var': 'error',
      'prefer-const': ['error', { destructuring: 'all' }],
      'use-isnan': 'error',
      'valid-typeof': 'error',
    },
  },
  {
    files: ['js/**/*.js'],
    languageOptions: {
      globals: readonly([
        'addEventListener', 'devicePixelRatio', 'document', 'getSelection', 'innerHeight', 'innerWidth', 'localStorage',
        'matchMedia', 'navigator', 'performance', 'requestAnimationFrame', 'ResizeObserver', 'scrollY', 'setTimeout',
      ]),
    },
  },
  {
    files: ['tools/**/*.mjs'],
    languageOptions: { globals: readonly(['console', 'process', 'URL']) },
  },
];
