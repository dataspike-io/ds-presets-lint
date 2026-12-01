import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import { configs, plugins } from 'eslint-config-airbnb-extended';
import prettierConfig from 'eslint-config-prettier/flat';
import checkFile from 'eslint-plugin-check-file';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const TEST_FILES = '**/*.{test,tests,spec,e2e,stories}.{js,jsx,ts,tsx}';
const TS_FILES = ['**/*.{ts,tsx,mts,cts}'];
// typescript-eslint `recommended`, scoped to TS files below.
const tsRecommendedRules = Object.assign(
    {},
    ...tseslint.configs.recommended.map((config) => config.rules ?? {}),
);
const ONLY_MESSAGE = "Did you forget to remove 'only' from this test?";

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * `simple-import-sort` groups. Project path aliases (e.g. `['@components', '@utils']`) get their own
 * block between packages and relative imports.
 */
export const importSortGroups = ({ aliases = [] } = {}) => [
    // Node.js builtins.
    [
        '^node:',
        '^(assert|buffer|child_process|cluster|console|constants|crypto|dgram|dns|domain|events|fs|http|https|module|net|os|path|punycode|querystring|readline|repl|stream|string_decoder|sys|timers|tls|tty|url|util|vm|zlib|freelist|v8|process|async_hooks|http2|perf_hooks)(/.*|$)',
    ],
    // Packages, `react` related first.
    ['^react', '^redux', '^@?\\w'],
    // Project aliases; the longest match wins, so `@components/x` beats the package group.
    // The lookahead also accepts the `\u0000` suffix simple-import-sort adds to type imports.
    ...(aliases.length ? [[`^(${aliases.map(escapeRegExp).join('|')})(?![\\w-])`]] : []),
    ['^#'],
    // Parent imports, `..` last.
    ['^\\.\\.(?!/?$)', '^\\.\\./?$'],
    // Same-folder imports, `.` last.
    ['^\\./(?=.*/)(?!/?$)', '^\\.(?!/?$)', '^\\./?$'],
    ['^.+\\.s?css$'],
];

/** Config entry that sorts project path aliases into their own block. Put it after the preset. */
export const importSort = ({ aliases = [] } = {}) => ({
    name: 'ds/import-sort',
    rules: { 'simple-import-sort/imports': ['warn', { groups: importSortGroups({ aliases }) }] },
});

const airbnbConfig = defineConfig([
    { name: 'js/config', ...js.configs.recommended },
    plugins.stylistic,
    plugins.importX,
    ...configs.base.recommended,
    plugins.typescriptEslint,
    ...configs.base.typescript,
]);

const dsConfig = defineConfig([
    {
        name: 'ds/base',
        languageOptions: {
            globals: { ...globals.browser, ...globals.node },
        },
        linterOptions: {
            reportUnusedDisableDirectives: 'error',
        },
        plugins: {
            'simple-import-sort': simpleImportSort,
            'check-file': checkFile,
        },
        rules: {
            '@stylistic/padding-line-between-statements': [
                'warn',
                { blankLine: 'always', prev: ['const', 'let', 'var'], next: '*' },
                { blankLine: 'always', prev: '*', next: 'return' },
                { blankLine: 'any', prev: ['const', 'let', 'var'], next: ['const', 'let', 'var'] },
            ],
            'no-plusplus': ['error', { allowForLoopAfterthoughts: true }],
            'no-negated-condition': 'warn',
            'default-case': 'off',
            'no-use-before-define': ['error', { functions: false, classes: true, variables: true }],
            complexity: ['warn', 20],
            'max-nested-callbacks': 'warn',
            'no-restricted-properties': [
                'error',
                ...['it', 'describe', 'context', 'test'].map((object) => ({
                    object,
                    property: 'only',
                    message: ONLY_MESSAGE,
                })),
            ],

            'import-x/no-default-export': 'error',
            'import-x/prefer-default-export': 'off',
            'import-x/no-extraneous-dependencies': ['error', { devDependencies: [TEST_FILES] }],
            'import-x/no-cycle': 'off',
            'import-x/no-unresolved': 'off',
            'import-x/extensions': 'off',
            'import-x/no-useless-path-segments': ['error', { noUselessIndex: true }],
            // Sorting is owned by simple-import-sort.
            'import-x/order': 'off',
            'sort-imports': 'off',
            'simple-import-sort/imports': ['warn', { groups: importSortGroups() }],

            'check-file/filename-naming-convention': [
                'error',
                { '**/*.{js,jsx,ts,tsx,mjs,cjs,mts,cts}': 'KEBAB_CASE' },
                { ignoreMiddleExtensions: true },
            ],
            'check-file/folder-naming-convention': ['error', { '**/': 'KEBAB_CASE' }],
        },
    },
    {
        name: 'ds/typescript',
        files: TS_FILES,
        rules: {
            ...tsRecommendedRules,
            'no-shadow': 'off',
            'no-use-before-define': 'off',
            '@typescript-eslint/no-shadow': 'warn',
            '@typescript-eslint/no-use-before-define': [
                'error',
                { functions: false, classes: true, variables: true },
            ],
            '@typescript-eslint/no-unused-vars': ['error', { ignoreRestSiblings: true }],
            '@typescript-eslint/array-type': [
                'error',
                { default: 'array-simple', readonly: 'array-simple' },
            ],
            '@typescript-eslint/consistent-type-assertions': 'error',
            '@typescript-eslint/consistent-type-imports': 'warn',
            '@typescript-eslint/no-empty-object-type': 'error',
            '@typescript-eslint/only-throw-error': 'error',
            '@typescript-eslint/explicit-module-boundary-types': 'off',
            '@typescript-eslint/explicit-function-return-type': 'off',
            '@typescript-eslint/naming-convention': 'off',
            '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
        },
    },
    {
        name: 'ds/typescript-declarations',
        // Augmenting globals and third-party types relies on interface declaration merging.
        files: ['**/*.d.ts'],
        rules: { '@typescript-eslint/consistent-type-definitions': 'off' },
    },
]);

// Spread into the project config; put project overrides after it.
export const base = defineConfig([...airbnbConfig, ...dsConfig, prettierConfig]);
