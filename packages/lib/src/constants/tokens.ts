import tokens from "@via-ds/tokens";

const { duration, space } = tokens;

// Should be used for spacing such as margins and padding.
export const size = {
  xxs: space[100].$value,
  xs: space[200].$value,
  s: space[400].$value,
  m: space[600].$value,
  l: space[800].$value,
  xl: space[1600].$value,
  xxl: space[1800].$value,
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

export const transitionDuration = {
  faster: Number.parseInt(duration.faster.$value, 10),
  default: Number.parseInt(duration.default.$value, 10),
  slower: Number.parseInt(duration.slower.$value, 10),
  slowest: Number.parseInt(duration.slowest.$value, 10),
} as const;
