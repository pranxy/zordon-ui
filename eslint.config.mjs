import eslint from '@eslint/js';
import angular from 'angular-eslint';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

/** Selector rules for one project; components are kebab-case elements, directives camelCase attributes. */
const selectorRules = prefix => ({
  '@angular-eslint/directive-selector': [
    'error',
    { type: 'attribute', prefix, style: 'camelCase' },
  ],
  '@angular-eslint/component-selector': ['error', { type: 'element', prefix, style: 'kebab-case' }],
});

// One root config keeps project prefixes active for both `ng lint` and direct `eslint` runs.
export default defineConfig([
  globalIgnores(['dist/', 'coverage/', 'temp/', 'tmp/', '.angular/', '.claude/']),
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommended,
      angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      ...selectorRules('zd'),
      // The Angular 22 migration added explicit `Eager` to preserve behavior. Enable this rule once
      // those components and test hosts have been reviewed for OnPush.
      '@angular-eslint/prefer-on-push-component-change-detection': 'off',
    },
  },
  { files: ['projects/docs/**/*.ts'], rules: selectorRules('docs') },
  { files: ['projects/ssr-example/**/*.ts'], rules: selectorRules('ssr') },
  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
  },
]);
