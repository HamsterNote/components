import eslint from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      'painting/**',
      'docs/implementation/evidence/**',
      'archive/**',
      'native/**',
      'tsup.config.ts',
      'examples/native/**',
      'artifacts/**',
      'dist',
      'dist-native',
      'demo-dist',
      'coverage',
      'node_modules',
      'playwright-report',
      'test-results',
      '.omo',
      'apps/demo/demo-dist',
      'packages/*/dist',
      'packages/*/node_modules',
    ],
  },
  eslint.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      globals: globals.browser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.flat.recommended.rules,
      ...reactRefresh.configs.vite.rules,
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-import-type-side-effects': 'error',
      '@typescript-eslint/no-unnecessary-condition': 'error',
      '@typescript-eslint/prefer-readonly': 'error',
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      // Confirm.tsx 同时导出 Confirm 组件、ConfirmProvider 组件与 useConfirm hook：
      // hook 是 React 通用模式，与组件共存于同一文件是常见做法，且本库不为该文件做 fast refresh
      // 优化（库模式构建），故放行此规则的 hook 导出。allowExportNames 仍保持组件专用名洁净。
      'react-refresh/only-export-components': [
        'error',
        {
          allowConstantExport: true,
          allowExportNames: ['useConfirm'],
        },
      ],
    },
  },
  {
    files: ['**/*.{js,mjs,cjs}'],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: {
      globals: globals.node,
    },
  },
);
