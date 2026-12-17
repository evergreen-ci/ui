import config, { leafygreenImportWarning } from "@evg-ui/lint-config/oxlint";

export default {
  ...config,
  // LeafyGreen warnings would fail lint with denyWarnings on; UXE-1823 restores it once the Via migration clears them.
  options: { ...config.options, denyWarnings: false },
  overrides: [...(config.overrides ?? []), leafygreenImportWarning],
};
