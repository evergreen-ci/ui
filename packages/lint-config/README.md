# About linting

Oxlint runs almost all of our lint rules, configured in `oxlint.config.js`. Each app and package has an `oxlint.config.ts` that uses it. Rules from ESLint plugins that Oxlint doesn't implement natively run through Oxlint's [JS plugins](https://oxc.rs/docs/guide/usage/linter/js-plugins.html).

ESLint only runs the GraphQL rules in `eslint.config.js`, since Oxlint can't parse GraphQL. It's used by the packages that have a `src/gql` directory.

Formatting is handled by Oxfmt, configured in `.oxfmtrc.json` at the root of the repo. It also sorts imports.

## Reviewing lint changes

From within an app or package (such as `apps/spruce`), run:

```bash
pnpm exec oxlint --print-config
```

This prints the config Oxlint resolves, so you can confirm your changes were picked up.
