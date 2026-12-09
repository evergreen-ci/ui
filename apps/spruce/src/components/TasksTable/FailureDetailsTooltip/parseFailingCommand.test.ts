import { parseFailingCommand } from "./parseFailingCommand";

describe("parseFailingCommand", () => {
  it("should split step, block, and command from a full display name", () => {
    expect(
      parseFailingCommand(
        "'shell.exec' ('run tests') in function 'run-tests' (step 4.2 of 12) in block 'main'",
      ),
    ).toStrictEqual({
      location: "step 4.2 of 12 · block 'main'",
      command: "'shell.exec' ('run tests') in function 'run-tests'",
    });
  });

  it("should parse a block that precedes the step", () => {
    expect(
      parseFailingCommand(
        "'shell.exec' ('run tests') in block 'main' (step 4 of 12)",
      ),
    ).toStrictEqual({
      location: "block 'main' · step 4 of 12",
      command: "'shell.exec' ('run tests')",
    });
  });

  it("should ignore step-like text inside the command's display name", () => {
    expect(
      parseFailingCommand(
        "'shell.exec' ('compile (step 1 of 2)') (step 3 of 5)",
      ),
    ).toStrictEqual({
      location: "step 3 of 5",
      command: "'shell.exec' ('compile (step 1 of 2)')",
    });
  });

  it("should return an empty command when only location clauses are present", () => {
    expect(parseFailingCommand(" (step 3 of 5)")).toStrictEqual({
      location: "step 3 of 5",
      command: "",
    });
  });

  it("should return an empty location for a name without step or block", () => {
    expect(parseFailingCommand("background process")).toStrictEqual({
      location: "",
      command: "background process",
    });
  });
});
