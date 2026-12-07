export default {
  "**/*.{js,jsx,ts,tsx,mjs,cjs}": [
    "pnpm exec oxlint --no-error-on-unmatched-pattern",
    "pnpm exec oxfmt --no-error-on-unmatched-pattern",
  ],
  "src/gql/**/*.{graphql,ts}": [
    "pnpm exec eslint --max-warnings=0 --no-warn-ignored",
  ],
  "*.{ts,tsx}": () => ["pnpm check-types"], // For TypeScript files, run tsc, and gql schema check
};
