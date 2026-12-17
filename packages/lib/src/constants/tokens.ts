// Should be used for spacing such as margins and padding.
export const size = {
  xxs: "var(--via-space-100)",
  xs: "var(--via-space-200)",
  s: "var(--via-space-400)",
  m: "var(--via-space-600)",
  l: "var(--via-space-800)",
  xl: "var(--via-space-1600)",
  xxl: "var(--via-space-1800)",
} as const;

export const fontSize = {
  l: "18px",
  m: "14px",
  s: "8px",
} as const;

export const textInputHeight = "36px";

/**
 * The LeafyGreen table header columns have a default left padding of 32px.
 * This constant can be used to achieve alignment with the header columns.
 */
export const tableColumnOffset = size.l;
