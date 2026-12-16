import { fileURLToPath } from "url";

// Plugins that Oxlint doesn't implement natively run as JS plugins. They're resolved from this package so that
// apps and packages don't each need to depend on them.
const jsPlugin = (name, specifier) => ({
  name,
  specifier: fileURLToPath(import.meta.resolve(specifier)),
});

const plugins = {
  jsdoc: jsPlugin("jsdoc-js", "eslint-plugin-jsdoc"),
  playwright: jsPlugin("playwright", "eslint-plugin-playwright"),
  react: jsPlugin("react-js", "eslint-plugin-react"),
  sortDestructureKeys: jsPlugin(
    "sort-destructure-keys",
    "eslint-plugin-sort-destructure-keys",
  ),
  storybook: jsPlugin("storybook", "eslint-plugin-storybook"),
  stylistic: jsPlugin("@stylistic", "@stylistic/eslint-plugin"),
  testingLibrary: jsPlugin("testing-library", "eslint-plugin-testing-library"),
  viaDs: jsPlugin("via-ds", "@via-ds/eslint-plugin"),
};

// ESLint core rules (eslint:recommended plus our own).
const eslintRules = {
  "constructor-super": "error",
  "for-direction": "error",
  "getter-return": "error",
  "no-async-promise-executor": "error",
  "no-case-declarations": "error",
  "no-class-assign": "error",
  "no-compare-neg-zero": "error",
  "no-cond-assign": "error",
  "no-const-assign": "error",
  "no-constant-binary-expression": "error",
  "no-constant-condition": "error",
  "no-control-regex": "error",
  "no-debugger": "error",
  "no-delete-var": "error",
  "no-dupe-class-members": "error",
  "no-dupe-else-if": "error",
  "no-dupe-keys": "error",
  "no-duplicate-case": "error",
  "no-empty": ["error", { allowEmptyCatch: true }],
  "no-empty-character-class": "error",
  "no-empty-pattern": "error",
  "no-empty-static-block": "error",
  "no-ex-assign": "error",
  "no-extra-boolean-cast": "error",
  "no-fallthrough": "error",
  "no-func-assign": "error",
  "no-global-assign": "error",
  "no-import-assign": "error",
  "no-invalid-regexp": "error",
  "no-irregular-whitespace": "error",
  "no-loss-of-precision": "error",
  "no-misleading-character-class": "error",
  "no-new-native-nonconstructor": "error",
  "no-nonoctal-decimal-escape": "error",
  "no-obj-calls": "error",
  "no-prototype-builtins": "error",
  "no-redeclare": "error",
  "no-regex-spaces": "error",
  "no-self-assign": "error",
  "no-setter-return": "error",
  "no-shadow-restricted-names": "error",
  "no-sparse-arrays": "error",
  "no-this-before-super": "error",
  "no-unassigned-vars": "error",
  "no-unreachable": "error",
  "no-unreachable-loop": "error",
  "no-unsafe-finally": "error",
  "no-unsafe-negation": "error",
  "no-unsafe-optional-chaining": "error",
  "no-unused-labels": "error",
  "no-unused-private-class-members": "error",
  "no-useless-backreference": "error",
  "no-useless-catch": "error",
  "no-useless-assignment": "error",
  "no-useless-escape": "error",
  "no-with": "error",
  "preserve-caught-error": "error",
  "require-yield": "error",
  "use-isnan": "error",
  "valid-typeof": "error",

  "array-callback-return": ["error", { allowImplicit: true }],
  "arrow-body-style": [
    "error",
    "as-needed",
    { requireReturnForObjectLiteral: false },
  ],
  curly: ["error", "multi-line"],
  "default-case": "error",
  "default-param-last": "error",
  eqeqeq: ["error", "always", { null: "ignore" }],
  "no-await-in-loop": "error",
  "no-else-return": "error",
  "no-lonely-if": "error",
  "no-nested-ternary": "error",
  "no-new-wrappers": "error",
  "no-plusplus": ["error", { allowForLoopAfterthoughts: true }],
  "no-unneeded-ternary": "error",
  "no-useless-concat": "error",
  "no-var": "error",
  "operator-assignment": ["error", "always"],
  "prefer-const": ["error", { destructuring: "all" }],
  "prefer-destructuring": [
    "error",
    {
      VariableDeclarator: { array: false, object: true },
      AssignmentExpression: { array: true, object: false },
    },
    { enforceForRenamedProperties: false },
  ],
  "prefer-regex-literals": ["error", { disallowRedundantWrapping: true }],
  "prefer-template": "error",
  radix: "error",
  // Oxfmt sorts import declarations, so this only sorts the members within an import.
  "sort-imports": ["error", { ignoreDeclarationSort: true }],
  yoda: "error",
};

// Stylistic rules that Oxfmt doesn't cover.
const stylisticRules = {
  "@stylistic/jsx-function-call-newline": ["error", "multiline"],
  "@stylistic/lines-between-class-members": [
    "error",
    "always",
    { exceptAfterSingleLine: true },
  ],
  "@stylistic/spaced-comment": ["error", "always", { markers: ["/"] }],
};

// typescript-eslint recommended rules plus our own.
const typescriptRules = {
  "typescript/ban-ts-comment": "error",
  "typescript/dot-notation": ["error", { allowKeywords: true }],
  "typescript/no-array-constructor": "error",
  "typescript/no-deprecated": "error",
  "typescript/no-duplicate-enum-values": "error",
  "typescript/no-empty-object-type": "error",
  "typescript/no-explicit-any": "error",
  "typescript/no-extra-non-null-assertion": "error",
  "typescript/no-misused-new": "error",
  "typescript/no-non-null-asserted-optional-chain": "error",
  "typescript/no-require-imports": "error",
  "typescript/no-shadow": "error",
  "typescript/no-this-alias": "error",
  "typescript/no-unnecessary-type-constraint": "error",
  "typescript/no-unsafe-declaration-merging": "error",
  "typescript/no-unsafe-function-type": "error",
  "typescript/no-unused-expressions": "error",
  "typescript/no-unused-vars": [
    "error",
    {
      args: "after-used",
      argsIgnorePattern: "^_",
      ignoreRestSiblings: true,
      vars: "all",
      caughtErrors: "none",
    },
  ],
  "typescript/no-use-before-define": [
    "error",
    { functions: false, variables: false },
  ],
  "typescript/no-wrapper-object-types": "error",
  "typescript/prefer-as-const": "error",
  "typescript/prefer-namespace-keyword": "error",
  "typescript/triple-slash-reference": "error",
};

// Rules from eslint-config-typescript's eslint-recommended, which turns off core rules that TypeScript already checks.
const typescriptOverrides = {
  files: ["**/*.{ts,tsx,mts,cts}"],
  rules: {
    "constructor-super": "off",
    "getter-return": "off",
    "no-class-assign": "off",
    "no-const-assign": "off",
    "no-dupe-class-members": "off",
    "no-dupe-keys": "off",
    "no-func-assign": "off",
    "no-import-assign": "off",
    "no-new-native-nonconstructor": "off",
    "no-obj-calls": "off",
    "no-redeclare": "off",
    "no-setter-return": "off",
    "no-this-before-super": "off",
    "no-unreachable": "off",
    "no-unsafe-negation": "off",
    "no-with": "off",
    "prefer-rest-params": "error",
    "prefer-spread": "error",
  },
};

const importRules = {
  "import/default": "error",
  "import/export": "error",
  "import/first": "error",
  "import/namespace": "error",
  "import/newline-after-import": "error",
  "import/no-duplicates": ["error", { "prefer-inline": true }],
  "import/no-dynamic-require": "error",
  "import/no-named-as-default": "error",
  "import/no-named-as-default-member": "error",
};

// eslint-plugin-jsdoc's recommended-typescript-error rules. The ones Oxlint doesn't implement yet run through the
// JS plugin.
const jsdocRules = {
  "jsdoc/check-access": "error",
  "jsdoc/check-property-names": "error",
  "jsdoc/check-tag-names": ["error", { typed: true }],
  "jsdoc/empty-tags": "error",
  "jsdoc/implements-on-classes": "error",
  "jsdoc/no-defaults": "error",
  "jsdoc/require-param": "error",
  "jsdoc/require-param-description": "error",
  "jsdoc/require-param-name": "error",
  "jsdoc/require-property": "error",
  "jsdoc/require-property-description": "error",
  "jsdoc/require-property-name": "error",
  "jsdoc/require-returns": "error",
  "jsdoc/require-returns-description": "error",
  "jsdoc/require-throws-type": "error",
  "jsdoc/require-yields": "error",
  "jsdoc/require-yields-type": "error",
  "jsdoc-js/check-alignment": "error",
  "jsdoc-js/check-param-names": "error",
  "jsdoc-js/check-types": "error",
  "jsdoc-js/check-values": "error",
  "jsdoc-js/escape-inline-tags": "error",
  "jsdoc-js/multiline-blocks": "error",
  "jsdoc-js/no-multi-asterisks": "error",
  "jsdoc-js/no-types": "error",
  "jsdoc-js/reject-any-type": "error",
  "jsdoc-js/reject-function-type": "error",
  "jsdoc-js/require-jsdoc": "error",
  "jsdoc-js/require-next-type": "error",
  "jsdoc-js/require-returns-check": "error",
  "jsdoc-js/require-yields-check": "error",
  "jsdoc-js/tag-lines": "error",
  "jsdoc-js/ts-no-empty-object-type": "error",
  "jsdoc-js/valid-types": "error",
};

const reactRules = {
  // eslint-plugin-react recommended and jsx-runtime rules.
  "react/display-name": "error",
  "react/jsx-key": "error",
  "react/jsx-no-comment-textnodes": "error",
  "react/jsx-no-duplicate-props": "error",
  "react/jsx-no-target-blank": "error",
  "react/jsx-no-undef": "error",
  "react/no-children-prop": "error",
  "react/no-danger-with-children": "error",
  "react/no-direct-mutation-state": "error",
  "react/no-find-dom-node": "error",
  "react/no-is-mounted": "error",
  "react/no-render-return-value": "error",
  "react/no-string-refs": "error",
  "react/no-unescaped-entities": "error",
  "react/require-render-return": "error",

  "react/button-has-type": "error",
  "react/function-component-definition": [
    "error",
    {
      namedComponents: "arrow-function",
      unnamedComponents: ["arrow-function", "function-expression"],
    },
  ],
  "react/jsx-boolean-value": ["error", "never", { always: [] }],
  "react/jsx-curly-brace-presence": [
    "error",
    { props: "never", children: "never", propElementValues: "always" },
  ],
  "react/jsx-filename-extension": ["error", { extensions: [".tsx"] }],
  "react/jsx-no-constructed-context-values": "error",
  "react/jsx-no-useless-fragment": "error",
  // Sort props alphabetically except for "key" and "ref", which should come first.
  "react-js/jsx-sort-props": [
    "error",
    { ignoreCase: true, reservedFirst: ["key", "ref"] },
  ],
  "react/no-array-index-key": "error",
  "react/no-unknown-property": ["error", { ignore: ["css"] }],
  "react/no-unstable-nested-components": [
    "error",
    {
      // This pattern matches prop names like "itemRenderer", "contentRenderer", etc.
      // It must be written to satisfy glob patterns, not regex.
      propNamePattern: "{*Renderer,itemContent}",
    },
  ],
  "react/self-closing-comp": "error",
  "react/style-prop-object": "error",

  // eslint-plugin-react-hooks recommended rules.
  "react/error-boundaries": "error",
  "react/exhaustive-deps": "error",
  "react/globals": "error",
  "react/immutability": "error",
  "react/incompatible-library": "error",
  "react/preserve-manual-memoization": "error",
  "react/purity": "error",
  "react/refs": "error",
  "react/rules-of-hooks": "error",
  "react/set-state-in-effect": "error",
  "react/set-state-in-render": "error",
  "react/static-components": "error",
  "react/unsupported-syntax": "error",
  "react/use-memo": "error",
};

// eslint-plugin-jsx-a11y recommended rules plus our own.
const jsxA11yRules = {
  "jsx-a11y/alt-text": "error",
  "jsx-a11y/anchor-has-content": "error",
  "jsx-a11y/anchor-is-valid": "error",
  "jsx-a11y/aria-activedescendant-has-tabindex": "error",
  "jsx-a11y/aria-props": "error",
  "jsx-a11y/aria-proptypes": "error",
  "jsx-a11y/aria-role": "error",
  "jsx-a11y/aria-unsupported-elements": "error",
  "jsx-a11y/autocomplete-valid": "error",
  "jsx-a11y/click-events-have-key-events": "error",
  "jsx-a11y/heading-has-content": "error",
  "jsx-a11y/html-has-lang": "error",
  "jsx-a11y/iframe-has-title": "error",
  "jsx-a11y/img-redundant-alt": "error",
  "jsx-a11y/interactive-supports-focus": [
    "error",
    {
      tabbable: [
        "button",
        "checkbox",
        "link",
        "searchbox",
        "spinbutton",
        "switch",
        "textbox",
      ],
    },
  ],
  "jsx-a11y/label-has-associated-control": [
    "error",
    { some: ["nesting", "id"] },
  ],
  "jsx-a11y/media-has-caption": "error",
  "jsx-a11y/mouse-events-have-key-events": "error",
  "jsx-a11y/no-access-key": "error",
  "jsx-a11y/no-autofocus": "error",
  "jsx-a11y/no-distracting-elements": "error",
  "jsx-a11y/no-interactive-element-to-noninteractive-role": [
    "error",
    { tr: ["none", "presentation"], canvas: ["img"] },
  ],
  "jsx-a11y/no-noninteractive-element-interactions": [
    "error",
    {
      handlers: [
        "onClick",
        "onError",
        "onLoad",
        "onMouseDown",
        "onMouseUp",
        "onKeyPress",
        "onKeyDown",
        "onKeyUp",
      ],
      alert: ["onKeyUp", "onKeyDown", "onKeyPress"],
      body: ["onError", "onLoad"],
      dialog: ["onKeyUp", "onKeyDown", "onKeyPress"],
      iframe: ["onError", "onLoad"],
      img: ["onError", "onLoad"],
    },
  ],
  "jsx-a11y/no-noninteractive-element-to-interactive-role": [
    "error",
    {
      ul: [
        "listbox",
        "menu",
        "menubar",
        "radiogroup",
        "tablist",
        "tree",
        "treegrid",
      ],
      ol: [
        "listbox",
        "menu",
        "menubar",
        "radiogroup",
        "tablist",
        "tree",
        "treegrid",
      ],
      li: [
        "menuitem",
        "menuitemradio",
        "menuitemcheckbox",
        "option",
        "row",
        "tab",
        "treeitem",
      ],
      table: ["grid"],
      td: ["gridcell"],
      fieldset: ["radiogroup", "presentation"],
    },
  ],
  "jsx-a11y/no-noninteractive-tabindex": [
    "error",
    { tags: [], roles: ["tabpanel"], allowExpressionValues: true },
  ],
  "jsx-a11y/no-redundant-roles": "error",
  "jsx-a11y/no-static-element-interactions": [
    "error",
    {
      allowExpressionValues: true,
      handlers: [
        "onClick",
        "onMouseDown",
        "onMouseUp",
        "onKeyPress",
        "onKeyDown",
        "onKeyUp",
      ],
    },
  ],
  "jsx-a11y/role-has-required-aria-props": "error",
  "jsx-a11y/role-supports-aria-props": "error",
  "jsx-a11y/scope": "error",
  "jsx-a11y/tabindex-no-positive": "error",
};

// eslint-plugin-testing-library's flat/react rules.
const testingLibraryRules = {
  "testing-library/await-async-events": ["error", { eventModule: "userEvent" }],
  "testing-library/await-async-queries": "error",
  "testing-library/await-async-utils": "error",
  "testing-library/no-await-sync-events": [
    "error",
    { eventModules: ["fire-event"] },
  ],
  "testing-library/no-await-sync-queries": "error",
  "testing-library/no-container": "error",
  "testing-library/no-debugging-utils": "error",
  "testing-library/no-dom-import": ["error", "react"],
  "testing-library/no-global-regexp-flag-in-query": "error",
  "testing-library/no-manual-cleanup": "error",
  "testing-library/no-node-access": "error",
  "testing-library/no-render-in-lifecycle": "error",
  "testing-library/no-unnecessary-act": "error",
  "testing-library/no-wait-for-multiple-assertions": "error",
  "testing-library/no-wait-for-side-effects": "error",
  "testing-library/no-wait-for-snapshot": "error",
  "testing-library/prefer-find-by": "error",
  "testing-library/prefer-presence-queries": "error",
  "testing-library/prefer-user-event": "error",
  "testing-library/prefer-query-by-disappearance": "error",
  "testing-library/prefer-screen-queries": "error",
  "testing-library/render-result-naming-convention": "error",
};

// eslint-plugin-storybook's flat/recommended rules.
const storybookRules = {
  "react/rules-of-hooks": "off",
  "storybook/await-interactions": "error",
  "storybook/context-in-play-function": "error",
  "storybook/default-exports": "error",
  "storybook/hierarchy-separator": "error",
  "storybook/no-redundant-story-name": "error",
  "storybook/no-renderer-packages": "error",
  "storybook/no-stories-of": "error",
  "storybook/prefer-pascal-case": "error",
  "storybook/story-exports": "error",
  "storybook/use-storybook-expect": "error",
  "storybook/use-storybook-testing-library": "error",
};

// eslint-plugin-playwright's recommended rules plus our own.
const playwrightRules = {
  "no-await-in-loop": "off",
  "no-empty-pattern": "off",
  "playwright/consistent-spacing-between-blocks": "error",
  "playwright/expect-expect": [
    "error",
    {
      assertFunctionNames: [
        "validateToast",
        "expectSaveButtonEnabled",
        "assertValueCopiedToClipboard",
      ],
    },
  ],
  "playwright/max-nested-describe": "error",
  "playwright/missing-playwright-await": "error",
  "playwright/no-conditional-expect": "error",
  "playwright/no-conditional-in-test": "error",
  "playwright/no-duplicate-hooks": "error",
  "playwright/no-duplicate-slow": "error",
  "playwright/no-element-handle": "error",
  "playwright/no-eval": "error",
  "playwright/no-focused-test": "error",
  "playwright/no-force-option": "error",
  "playwright/no-identical-title": "error",
  "playwright/no-nested-step": "error",
  "playwright/no-networkidle": "error",
  "playwright/no-page-pause": "error",
  "playwright/no-skipped-test": "error",
  "playwright/no-standalone-expect": "error",
  "playwright/no-unnecessary-assertions": "error",
  "playwright/no-unsafe-references": "error",
  "playwright/no-unused-locators": "error",
  "playwright/no-useless-await": "error",
  "playwright/no-useless-not": "error",
  "playwright/no-wait-for-navigation": "error",
  "playwright/no-wait-for-selector": "error",
  "playwright/no-wait-for-timeout": "error",
  "playwright/prefer-hooks-in-order": "error",
  "playwright/prefer-hooks-on-top": "error",
  "playwright/prefer-locator": "error",
  "playwright/prefer-to-have-count": "error",
  "playwright/prefer-to-have-length": "error",
  "playwright/prefer-web-first-assertions": "error",
  "playwright/valid-describe-callback": "error",
  "playwright/valid-expect": "error",
  "playwright/valid-expect-in-promise": "error",
  "playwright/valid-test-tags": "error",
  "playwright/valid-title": "error",
};

// Opt-in for workspaces migrating to Via, so LeafyGreen usage stays visible until it's gone.
/** @type {NonNullable<import("oxlint").OxlintConfig["overrides"]>[number]} */
export const leafygreenImportWarning = {
  files: ["src/**/*.{ts,tsx}"],
  rules: {
    "no-restricted-imports": [
      "warn",
      {
        patterns: [
          {
            group: [
              "@leafygreen-ui/*",
              "@lg-chat/*",
              "@lg-charts/*",
              "@lg-tools/*",
            ],
            message:
              "LeafyGreen dependency — use the Via equivalent where available.",
          },
        ],
      },
    ],
  },
};

/** @type {import("oxlint").OxlintConfig} */
export default {
  // Only run the rules configured below, like ESLint.
  categories: {
    correctness: "off",
  },
  options: {
    denyWarnings: true,
    reportUnusedDisableDirectives: "warn",
    typeAware: true,
  },
  plugins: ["import", "jsdoc", "jsx-a11y", "react", "typescript"],
  jsPlugins: [plugins.jsdoc, plugins.stylistic],
  ignorePatterns: [
    "**/bin",
    "**/build",
    "**/coverage",
    "**/dist",
    "**/public",
    "**/sdlschema",
    "**/gql/generated/types.ts",
    "**/storybook-static",
  ],
  settings: {
    jsdoc: {
      ignoreInternal: true,
    },
    react: {
      version: "18.3.1",
    },
  },
  rules: {
    ...eslintRules,
    ...stylisticRules,
    ...typescriptRules,
    ...importRules,
    ...jsdocRules,
  },
  overrides: [
    typescriptOverrides,
    {
      files: [".storybook/**", "**/*.config.ts", "config/**", "playwright/**"],
      rules: {
        "typescript/no-deprecated": "off",
        "typescript/no-shadow": "off",
        "typescript/no-use-before-define": "off",
      },
    },
    {
      files: ["src/**/*.{ts,tsx}"],
      jsPlugins: [plugins.react, plugins.sortDestructureKeys, plugins.viaDs],
      rules: {
        ...reactRules,
        ...jsxA11yRules,
        "sort-destructure-keys/sort-destructure-keys": [
          "error",
          { caseSensitive: true },
        ],
        "via-ds/no-full-icon-set-imports": "error",
      },
    },
    {
      files: ["src/**/*.test.{ts,tsx}"],
      jsPlugins: [plugins.testingLibrary],
      rules: testingLibraryRules,
    },
    {
      files: [
        "**/*.stories.{ts,tsx,js,jsx,mjs,cjs}",
        "**/*.story.{ts,tsx,js,jsx,mjs,cjs}",
      ],
      jsPlugins: [plugins.storybook],
      rules: {
        ...storybookRules,
        "react/jsx-no-constructed-context-values": "off",
      },
    },
    {
      files: [".storybook/main.{js,cjs,mjs,ts}"],
      jsPlugins: [plugins.storybook],
      rules: {
        "storybook/no-uninstalled-addons": "error",
      },
    },
    {
      files: ["playwright/**/*.ts"],
      jsPlugins: [plugins.playwright],
      rules: playwrightRules,
    },
    {
      // Playwright setup files don't need to follow the same rules as test files.
      files: [
        "playwright/**/auth.setup.ts",
        "playwright/**/global-setup.ts",
        "playwright/**/global-teardown.ts",
      ],
      jsPlugins: [plugins.playwright],
      rules: {
        "playwright/expect-expect": "off",
      },
    },
  ],
};
