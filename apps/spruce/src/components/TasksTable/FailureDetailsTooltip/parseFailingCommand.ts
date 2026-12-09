const LOCATION_CLAUSES = [
  {
    pattern: /(?:^|\s)\(step ([\d.]+) of (\d+)\)$/,
    format: (match: RegExpMatchArray) => `step ${match[1]} of ${match[2]}`,
  },
  {
    pattern: /(?:^|\s)in block '([^']+)'$/,
    format: (match: RegExpMatchArray) => `block '${match[1]}'`,
  },
];

/**
 * Splits a failing command name into its trailing step/block location and the command itself.
 * @param failingCommand - e.g. `'shell.exec' ('run tests') (step 4 of 12) in block 'main'`
 * @returns the location (empty if none) and the command
 */
export const parseFailingCommand = (
  failingCommand: string,
): { location: string; command: string } => {
  let command = failingCommand.trim();
  const locationParts: string[] = [];
  const remainingClauses = [...LOCATION_CLAUSES];

  let trailing = findTrailingClause(command, remainingClauses);
  while (trailing) {
    const { clause, match } = trailing;
    remainingClauses.splice(remainingClauses.indexOf(clause), 1);
    // Stripped from the end, so prepend to keep source order.
    locationParts.unshift(clause.format(match));
    command = command.slice(0, match.index).trimEnd();
    trailing = findTrailingClause(command, remainingClauses);
  }

  return { location: locationParts.join(" · "), command };
};

const findTrailingClause = (
  command: string,
  clauses: typeof LOCATION_CLAUSES,
) => {
  for (const clause of clauses) {
    const match = command.match(clause.pattern);
    if (match) {
      return { clause, match };
    }
  }
  return null;
};
