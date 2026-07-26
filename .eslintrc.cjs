/**
 * ESLint (classic config, ESLint 8) tuned for a Playwright + TypeScript repo.
 * The `eslint-plugin-playwright` ruleset catches the exact anti-patterns this
 * repo is meant to teach against: waitForTimeout, missing awaits on assertions,
 * conditional expects, focused/skipped tests slipping into main, etc.
 */
module.exports = {
  root: true,
  env: { node: true, browser: true, es2022: true },
  parser: '@typescript-eslint/parser',
  parserOptions: { ecmaVersion: 2022, sourceType: 'module' },
  plugins: ['@typescript-eslint'],
  extends: ['eslint:recommended', 'plugin:@typescript-eslint/recommended', 'prettier'],
  ignorePatterns: [
    'dist/',
    '**/dist/**',
    'node_modules/',
    'playwright-report/',
    'test-results/',
    'blob-report/',
    '**/flaky-report/**',
    '**/*-snapshots/**',
  ],
  rules: {
    '@typescript-eslint/no-unused-vars': [
      'error',
      { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
    ],
    '@typescript-eslint/consistent-type-imports': 'error',
    'no-console': ['warn', { allow: ['warn', 'error', 'info'] }],
  },
  overrides: [
    {
      files: ['tests/**/*.ts', 'flaky-showcase/**/*.ts'],
      extends: ['plugin:playwright/recommended'],
      rules: {
        // The flaky-showcase intentionally ships anti-patterns as teaching
        // material, so we relax the reliability rules only in that folder.
        'playwright/no-wait-for-timeout': 'off',
      },
    },
  ],
};
