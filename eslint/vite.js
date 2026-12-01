import { defineConfig } from 'eslint/config';
import reactRefresh from 'eslint-plugin-react-refresh';

import { react } from './react.js';

// React + Fast Refresh rules for Vite apps.
export const vite = defineConfig([
    ...react,
    {
        name: 'ds/vite',
        files: ['**/*.{jsx,tsx}'],
        plugins: { 'react-refresh': reactRefresh },
        rules: {
            'react-refresh/only-export-components': [
                'warn',
                // styled(Component) returns a component.
                { allowConstantExport: true, extraHOCs: ['styled'] },
            ],
        },
    },
]);
