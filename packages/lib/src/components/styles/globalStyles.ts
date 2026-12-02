import tokens from "@via-ds/tokens";

export const resetStyles = `
  /* Reset styles, usage recommended by LeafyGreen. */
  *,
  *:before,
  *:after {
    box-sizing: border-box;
  }
`;

export const bodyStyles = `
  font-family: 'Euclid Circular A', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  font-size: ${tokens.fontSize.base.$value};
  margin: 0;
`;
