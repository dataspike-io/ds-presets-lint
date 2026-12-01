import { defineConfig } from 'eslint/config';
import { configs, plugins } from 'eslint-config-airbnb-extended';
import prettierConfig from 'eslint-config-prettier/flat';

import { base } from './base.js';
import { reactRules } from './react.js';

const airbnbNextConfig = defineConfig([
    plugins.react,
    plugins.reactHooks,
    plugins.reactA11y,
    plugins.next,
    ...configs.next.recommended,
    ...configs.next.typescript,
]);

// Base + React + Next.js rules. Spread into the project config; put project overrides after it.
export const next = defineConfig([
    ...base,
    ...airbnbNextConfig,
    ...reactRules,
    {
        name: 'ds/next',
        // App Router and Pages Router entry files must use default exports.
        files: [
            '**/{app,pages}/**/{page,layout,template,loading,error,not-found,default,route}.{js,jsx,ts,tsx}',
            '**/pages/**/*.{js,jsx,ts,tsx}',
            '**/{next,middleware,instrumentation}.config.{js,mjs,ts}',
            '**/{middleware,instrumentation}.{js,ts}',
        ],
        rules: { 'import-x/no-default-export': 'off' },
    },
    prettierConfig,
]);
