# ds-presets-lint

Общие конфиги ESLint, Prettier и Stylelint для фронтовых проектов Dataspike.

- ESLint 9, flat config. Основа — [`eslint-config-airbnb-extended`](https://eslint-airbnb-extended.nishargshah.dev) (airbnb с TS-адаптацией) и `typescript-eslint` recommended.
- Форматирование только через Prettier: форматирующих правил в ESLint нет, `eslint-config-prettier` подключён последним.
- Плагины — зависимости пресета, ставить их в проект не нужно.

## Установка

```bash
yarn add -D ds-presets-lint@github:dataspike-io/ds-presets-lint.git#2.0.0 eslint@^9 prettier@^3 typescript
# для стилей в styled-components
yarn add -D stylelint@^18
```

Peer-зависимости: `eslint` ^9.22, `prettier` ^3, `typescript` >=4.8.4 <6.1, `stylelint` ^18 (опционально). Stylelint 18 требует Node ≥ 22.22.

## ESLint

| Экспорт                        | Что включает                                                                                                                |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| `ds-presets-lint/eslint`       | `base`: JS/TS, `import-x`, `simple-import-sort`, kebab-case файлов и папок (`check-file`), `importSort`, `importSortGroups` |
| `ds-presets-lint/eslint/react` | `react`: `base` + React, hooks (`rules-of-hooks`, `exhaustive-deps`), a11y                                                  |
| `ds-presets-lint/eslint/vite`  | `vite`: `react` + `react-refresh` для Fast Refresh                                                                          |
| `ds-presets-lint/eslint/next`  | `next`: `base` + React + `@next/eslint-plugin-next`; default-экспорты разрешены в файлах-точках входа Next                  |

`eslint.config.js` проекта:

```js
import { importSort } from 'ds-presets-lint/eslint';
import { vite } from 'ds-presets-lint/eslint/vite';
import { defineConfig, globalIgnores } from 'eslint/config';

// eslint-disable-next-line import-x/no-default-export
export default defineConfig([
    globalIgnores(['dist', 'coverage']),
    ...vite,
    // Алиасы из tsconfig paths — отдельным блоком импортов после пакетов.
    importSort({ aliases: ['@components', '@hooks', '@utils'] }),
    {
        languageOptions: {
            parserOptions: { tsconfigRootDir: import.meta.dirname },
        },
        rules: {
            // проектные переопределения
        },
    },
]);
```

Типизированный lint работает через `parserOptions.projectService`: файлы должны входить в `tsconfig.json`. Файлы вне него добавляются через `projectService.allowDefaultProject`.

### Соглашения, на которые опираются правила

- **Render-функции в пропах** называются `render*` или `*Renderer` (`renderOption`, `cellRenderer`). Остальные функции, возвращающие JSX и объявленные внутри рендера, `react/no-unstable-nested-components` считает компонентами.
- **`interface`** — только для declaration merging. В `*.d.ts` правило `consistent-type-definitions` выключено.
- **Правила React Compiler** из `eslint-plugin-react-hooks` 7 выключены, пока проекты не используют компилятор.

## Prettier

`package.json` проекта:

```json
{
    "prettier": "ds-presets-lint/prettier"
}
```

Значения: ширина 100, одинарные кавычки (и в JSX), отступ 4, trailing commas.

## Stylelint

Для CSS в styled-components: `stylelint-config-standard` + `stylelint-config-recess-order` (фиксированный порядок свойств) + `postcss-styled-syntax`.

`stylelint.config.js` проекта:

```js
import config from 'ds-presets-lint/stylelint';

// eslint-disable-next-line import-x/no-default-export
export default {
    ...config,
    ignoreFiles: ['dist/**'],
};
```

```json
{
    "scripts": {
        "lint:css": "stylelint \"src/**/*.{ts,tsx}\"",
        "lint:css:fix": "yarn lint:css --fix"
    }
}
```

Внутри CSS используйте `/* */`-комментарии: `//` ломает парсер. Typography-миксины (`${(p) => p.theme.typography.X}`) ставьте первыми в блоке, чтобы явные `line-height`/`font-*` после них продолжали их перебивать.

## Миграция с 1.x

1. Обновить `eslint` до 9, удалить `.eslintrc*` и создать `eslint.config.js` по примеру выше.
2. Удалить из `devDependencies` плагины и конфиги, которые теперь приходят из пресета: `eslint-config-airbnb*`, `eslint-plugin-*`, `eslint-config-prettier`, `eslint-plugin-prettier`, `@typescript-eslint/*`, а также `resolutions` для них.
3. В комментариях `eslint-disable` заменить `import/…` на `import-x/…`, `simple-import-sort/sort` на `simple-import-sort/imports`.
4. Удалить `--ext` из скриптов `eslint`.
5. Stylelint 13 и commitlint из пресета удалены: stylelint подключается заново по разделу выше.

## Разработка

```bash
nvm use
yarn install
yarn test   # eslint + prettier --check + stylelint на test/
```

Проверить изменения на проекте до выпуска тега: подключить пресет через `"ds-presets-lint": "file:../ds-presets-lint"` и выполнить `yarn install --check-files`.
