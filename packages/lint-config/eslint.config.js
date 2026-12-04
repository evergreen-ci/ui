import graphqlPlugin from "@graphql-eslint/eslint-plugin";
import tsParser from "@typescript-eslint/parser";
import { defineConfig } from "eslint/config";

// ESLint only runs the GraphQL rules, since Oxlint can't parse GraphQL. Everything else is in oxlint.config.js.

// The processor extracts GraphQL from gql tagged template literals in .ts
// files and creates virtual .graphql documents that the rules config applies to.
const graphQLProcessorConfig = {
  name: "@graphql-eslint/processor",
  files: ["src/gql/**/*.ts"],
  ignores: ["**/*.test.ts", "**/*.test.tsx"],
  languageOptions: {
    parser: tsParser,
  },
  processor: graphqlPlugin.processor,
};

const graphQLConfig = {
  name: "@graphql-eslint/rules",
  // Matches virtual .graphql documents extracted by the processor from gql tagged templates.
  files: ["src/gql/**/*.graphql"],
  languageOptions: {
    parser: graphqlPlugin.parser,
  },
  plugins: {
    "@graphql-eslint": graphqlPlugin,
  },
  rules: {
    ...graphqlPlugin.configs["flat/operations-recommended"].rules,
    "@graphql-eslint/alphabetize": [
      "error",
      {
        selections: ["OperationDefinition", "FragmentDefinition"],
        groups: ["...", "id", "*"],
      },
    ],
    "@graphql-eslint/known-directives": [
      "error",
      { ignoreClientDirectives: ["client"] },
    ],
    "@graphql-eslint/no-deprecated": "error",
    "@graphql-eslint/selection-set-depth": ["error", { maxDepth: 8 }],

    // The following two rules are disabled because Spruce and Parsley could have
    // identical fragment and operation names.
    "@graphql-eslint/unique-operation-name": "off",
    "@graphql-eslint/unique-fragment-name": "off",
  },
};

export default defineConfig(graphQLProcessorConfig, graphQLConfig);
