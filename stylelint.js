import { fileURLToPath } from 'node:url';

import postcssStyledSyntax from 'postcss-styled-syntax';

// Resolve shared configs from the preset itself, not from the consuming project.
const resolveConfig = (name) => fileURLToPath(import.meta.resolve(name));

/** @type {import('stylelint').Config} */
const config = {
    extends: [
        resolveConfig('stylelint-config-standard'),
        resolveConfig('stylelint-config-recess-order'),
    ],
    customSyntax: postcssStyledSyntax,
    rules: {
        'no-invalid-double-slash-comments': null,
        'selector-class-pattern': null,
        'property-no-vendor-prefix': null,
        // styled-components: empty wrappers (styled(X)``) and interpolated media queries are valid.
        'no-empty-source': null,
        'media-query-no-invalid': null,
        // Nested component styles do not follow a global cascade order.
        'no-descending-specificity': null,
        // postcss-styled-syntax counts blank lines inside ${...} as CSS whitespace, so --fix strips them from JS.
        'declaration-empty-line-before': null,
    },
};

// eslint-disable-next-line import-x/no-default-export
export default config;
