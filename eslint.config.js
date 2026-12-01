import { defineConfig, globalIgnores } from 'eslint/config';

import { vite } from './eslint/vite.js';

// eslint-disable-next-line import-x/no-default-export
export default defineConfig([
    globalIgnores(['node_modules']),
    ...vite,
    {
        languageOptions: {
            parserOptions: { tsconfigRootDir: import.meta.dirname },
        },
    },
    {
        files: ['eslint/**/*.js', 'test/**', 'eslint.config.js'],
        rules: { 'import-x/no-extraneous-dependencies': 'off' },
    },
]);
