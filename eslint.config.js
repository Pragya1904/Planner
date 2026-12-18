import js from '@eslint/js';
import hooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

const restrict = (files, patterns) => ({
  files,
  rules: { 'no-restricted-imports': ['error', { patterns }] },
});
const firebase = {
  regex: '^firebase(/|$)',
  message: 'Use Firebase only in infrastructure.',
};
const upward = {
  group: ['@app/*', '@features/*', '@infrastructure/*'],
  message: 'Inner layers must not depend on outer ones.',
};

export default tseslint.config(
  { ignores: ['dist', 'coverage', 'playwright-report', 'test-results'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  hooks.configs.flat.recommended,
  restrict(['src/app/**'], [firebase]),
  restrict(['src/core/**', 'src/shared/**'], [firebase, upward]),
  restrict(
    ['src/features/**'],
    [
      firebase,
      {
        group: ['@app/*', '@features/*', '@infrastructure/*', '../../*'],
        message: 'Features must not depend on the app, infrastructure or other features.',
      },
    ],
  ),
  // Tests may use the in-memory adapters directly.
  { files: ['src/**/*.test.{ts,tsx}'], rules: { 'no-restricted-imports': 'off' } },
);
