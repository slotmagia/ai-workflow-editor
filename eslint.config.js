import js from '@eslint/js'
import globals from 'globals'
import vuePlugin from 'eslint-plugin-vue'
import vueParser from 'vue-eslint-parser'
import tsParser from '@typescript-eslint/parser'
import tsPlugin from '@typescript-eslint/eslint-plugin'
import importPlugin from 'eslint-plugin-import'
import prettier from 'eslint-config-prettier'

/**
 * ESLint v9 默认使用 Flat Config（eslint.config.*）。
 * 这里直接提供 Flat Config，避免 legacy `.eslintrc.*` 与 v9 的兼容问题。
 *
 * 规则来源：之前的 `.eslintrc.cjs`（已手动迁移到 flat config）。
 */
export default [
  { ignores: ['dist/**', 'node_modules/**', 'coverage/**'] },
  js.configs.recommended,
  prettier,
  {
    files: ['**/*.{js,jsx,ts,tsx,vue,cjs,mjs,cts,mts}'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.node,
        ...globals.es2022,
      },
    },
    plugins: {
      import: importPlugin,
    },
    rules: {
      // 代码质量
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'no-debugger': 'error',
      'no-alert': 'error',
      'no-var': 'error',
      'prefer-const': 'error',
      'no-unused-vars': 'off', // 使用 TypeScript 版本
      // 命名规范
      camelcase: ['error', { properties: 'never' }],
      // switch/case 内声明在 TS 中很常见（尤其是 demo 执行逻辑）
      'no-case-declarations': 'off',
      // 导入规范（当前代码库历史原因：暂不强制，否则会产生大量无关改动）
      'import/order': 'off',
    },
  },
  {
    files: ['**/*.{ts,tsx,vue,cts,mts}'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: 2022,
        sourceType: 'module',
      },
    },
    plugins: {
      '@typescript-eslint': tsPlugin,
    },
    rules: {
      // TypeScript 规范
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      // 当前项目存在较多 any（含旧代码与第三方数据结构），先不强制
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-non-null-assertion': 'warn',
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/explicit-module-boundary-types': 'off',
    },
  },
  {
    files: ['**/*.vue'],
    languageOptions: {
      parser: vueParser,
      parserOptions: {
        ecmaVersion: 2022,
        sourceType: 'module',
        parser: tsParser,
      },
    },
    plugins: {
      vue: vuePlugin,
    },
    rules: {
      // Vue 规范
      'vue/multi-word-component-names': 'error',
      'vue/component-definition-name-casing': ['error', 'PascalCase'],
      'vue/component-name-in-template-casing': ['error', 'PascalCase'],
      'vue/define-props-declaration': ['error', 'type-based'],
      'vue/define-emits-declaration': ['error', 'type-based'],
      'vue/no-unused-vars': 'error',
      'vue/require-default-prop': 'off',
      'vue/require-prop-types': 'off',
      'vue/prop-name-casing': ['error', 'camelCase'],
      'vue/custom-event-name-casing': ['error', 'kebab-case'],
      // Vue 文件特定规则
      'vue/block-order': ['error', { order: ['script', 'template', 'style'] }],
      'vue/component-tags-order': ['error', { order: ['script', 'template', 'style'] }],
      // 与 TS switch case 配合时常见，这里不强制（避免影响旧代码）
      'no-case-declarations': 'off',
    },
  },
  {
    files: ['**/*.test.ts', '**/*.spec.ts'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
    },
  },
]

