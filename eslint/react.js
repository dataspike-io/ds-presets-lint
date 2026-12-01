import { defineConfig } from 'eslint/config';
import { configs, plugins } from 'eslint-config-airbnb-extended';
import prettierConfig from 'eslint-config-prettier/flat';

import { base } from './base.js';

const CLASSIC_HOOKS_RULES = new Set(['rules-of-hooks', 'exhaustive-deps']);

// react-hooks v7 also ships React Compiler rules; off until the apps adopt the compiler.
const compilerHooksRulesOff = Object.fromEntries(
    Object.keys(plugins.reactHooks.plugins['react-hooks'].rules)
        .filter((rule) => !CLASSIC_HOOKS_RULES.has(rule))
        .map((rule) => [`react-hooks/${rule}`, 'off']),
);

export const reactRules = defineConfig([
    {
        name: 'ds/react',
        settings: {
            react: { version: 'detect' },
        },
        rules: {
            'react/jsx-fragments': ['warn', 'element'],
            'react/jsx-boolean-value': ['error', 'always'],
            'react/static-property-placement': ['error', 'static public field'],
            'react/state-in-constructor': ['error', 'never'],
            'react/prop-types': 'off',
            'react/sort-comp': 'off',
            'react/require-default-props': 'off',
            'react/jsx-props-no-spreading': 'off',
            'react/prefer-stateless-function': 'off',
            'react/destructuring-assignment': 'off',
            'react/function-component-definition': 'off',
            'react/jsx-filename-extension': ['warn', { extensions: ['.jsx', '.tsx'] }],
            // Props named render*/ *Renderer are called as functions, not rendered as <Component />.
            'react/no-unstable-nested-components': [
                'error',
                { propNamePattern: '{render*,*Renderer}' },
            ],
            ...compilerHooksRulesOff,

            'jsx-a11y/anchor-is-valid': ['warn', { aspects: ['invalidHref'] }],
            'jsx-a11y/label-has-associated-control': [
                'error',
                { labelComponents: ['label'], assert: 'either' },
            ],
        },
    },
]);

const airbnbReactConfig = defineConfig([
    plugins.react,
    plugins.reactHooks,
    plugins.reactA11y,
    ...configs.react.recommended,
    ...configs.react.typescript,
]);

// Base + React, hooks and a11y. Spread into the project config; put project overrides after it.
export const react = defineConfig([...base, ...airbnbReactConfig, ...reactRules, prettierConfig]);
