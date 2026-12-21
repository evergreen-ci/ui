// Mirrors Evergreen's GetFullDisplayName, which appends the step and then the block.
const FAILING_COMMAND_PATTERN =
  /^(.*?)(?:(?:^|\s)\(step ([\d.]+) of (\d+)\))?(?:(?:^|\s)in block '([^']+)')?$/s;

/**
 * Splits a failing command name into its trailing step/block location and the command itself.
 * @param failingCommand - e.g. `'shell.exec' ('run tests') (step 4 of 12) in block 'main'`
 * @returns the location (empty if none) and the command
 */
export const parseFailingCommand = (
  failingCommand: string,
): { location: string; command: string } => {
  const [, command = "", step, totalSteps, block] =
    FAILING_COMMAND_PATTERN.exec(failingCommand.trim()) ?? [];

  const location = [
    step && `step ${step} of ${totalSteps}`,
    block && `block '${block}'`,
  ]
    .filter(Boolean)
    .join(" · ");

  return { location, command };
};
