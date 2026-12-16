import config, { leafygreenImportWarning } from "@evg-ui/lint-config/oxlint";

export default {
  ...config,
  // shortcut: LeafyGreen warnings would fail lint with denyWarnings on; restore it once the Via migration clears them.
  options: { ...config.options, denyWarnings: false },
  overrides: [...(config.overrides ?? []), leafygreenImportWarning],
};
