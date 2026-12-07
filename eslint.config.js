import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    // docs/engineering/RULES.md §2: hard limit of 120 lines per source file.
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/shared/ui/[a-z]*.tsx', 'src/**/*.test.ts'],
    rules: { 'max-lines': ['error', { max: 120 }] },
  },
])
