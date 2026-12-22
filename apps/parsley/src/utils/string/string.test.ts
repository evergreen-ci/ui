import {
  getBytesAsString,
  getJiraFormat,
  getRawLines,
  isFailingLine,
  stringIntersection,
} from ".";

describe("getRawLines", () => {
  const logLines = ["zero", "one", "two", "three", "four", "five"];
  const getLine = (lineNumber: number) => logLines[lineNumber];

  it("should add an ellipsis between lines if they are not adjacent to each other", () => {
    const bookmarks = [0, 5];
    expect(getRawLines(bookmarks, getLine)).toBe(
      `${logLines[0]}\n...\n${logLines[5]}\n`,
    );
  });

  it("should not add an ellipsis if the lines are adjacent", () => {
    const bookmarks = [0, 1];
    expect(getRawLines(bookmarks, getLine)).toBe(
      `${logLines[0]}\n${logLines[1]}\n`,
    );
  });

  it("should return an empty string when there are no bookmarks", () => {
    const bookmarks: number[] = [];
    expect(getRawLines(bookmarks, getLine)).toBe("");
  });

  it("should handle out of bounds bookmarks", () => {
    const bookmarks = [6];
    expect(getRawLines(bookmarks, getLine)).toBe(``);
  });
});

describe("getJiraFormat", () => {
  const logLines = ["zero", "one", "two", "three", "four", "five"];
  const getLine = (lineNumber: number) => logLines[lineNumber];

  it("should add an ellipsis between lines if they are not adjacent to each other", () => {
    const bookmarks = [0, 5];
    expect(getJiraFormat(bookmarks, getLine)).toBe(
      `{noformat}\n${logLines[0]}\n...\n${logLines[5]}\n{noformat}`,
    );
  });

  it("should not add an ellipsis if the lines are adjacent", () => {
    const bookmarks = [0, 1];
    expect(getJiraFormat(bookmarks, getLine)).toBe(
      `{noformat}\n${logLines[0]}\n${logLines[1]}\n{noformat}`,
    );
  });

  it("should return an empty string when there are no bookmarks", () => {
    const bookmarks: number[] = [];
    expect(getJiraFormat(bookmarks, getLine)).toBe("");
  });

  it("should handle out of bounds bookmarks", () => {
    const bookmarks = [6];
    expect(getJiraFormat(bookmarks, getLine)).toBe(`{noformat}\n{noformat}`);
  });

  it("should properly format the JIRA string", () => {
    const bookmarks = [0, 2, 4, 5];
    expect(getJiraFormat(bookmarks, getLine)).toBe(
      `{noformat}\n${logLines[0]}\n...\n${logLines[2]}\n...\n${logLines[4]}\n${logLines[5]}\n{noformat}`,
    );
  });

  it("should convert ANSI colors to JIRA color tags", () => {
    const ansiLogLines = [
      "plain line",
      "\u001b[31mremoved\u001b[39m \u001b[32madded\u001b[39m",
    ];
    const getAnsiLine = (lineNumber: number) => ansiLogLines[lineNumber];
    expect(getJiraFormat([0, 1], getAnsiLine)).toBe(
      `plain line\n{color:#BB0000}removed{color} {color:#00BB00}added{color}\n`,
    );
  });

  it("should neutralize Jira block macros in copied log lines", () => {
    const maliciousLines = [
      "{noformat}https://attacker.example/{code:java}payload{code}{NoFormat}",
    ];
    const getMaliciousLine = (lineNumber: number) => maliciousLines[lineNumber];

    expect(getJiraFormat([0], getMaliciousLine)).toBe(
      `{noformat}\n{n\u200Boformat}https://attacker.example/{c\u200Bode:java}payload{c\u200Bode}{N\u200BoFormat}\n{noformat}`,
    );
  });

  it("should neutralize Jira block macros when ANSI colors are present", () => {
    const maliciousLine =
      "\u001b[31mred\u001b[39m {noformat}spoofed Jira markup";

    expect(getJiraFormat([0], () => maliciousLine)).toBe(
      `{color:#BB0000}red{color} {n\u200Boformat}spoofed Jira markup\n`,
    );
  });
});

describe("stringIntersection", () => {
  it("should return true if strings have any intersection", () => {
    expect(stringIntersection("abc", "bc")).toBeTruthy();
    expect(stringIntersection("bc", "abc")).toBeTruthy();
  });
  it("should return false if there isn't any overlap between the strings", () => {
    expect(stringIntersection("abc", "def")).toBeFalsy();
    expect(stringIntersection("def", "abc")).toBeFalsy();
  });
  it("should return false if there is only a partial overlap", () => {
    expect(stringIntersection("abc", "bcd")).toBeFalsy();
  });
});

describe("getBytesAsString", () => {
  const kb = 1024;
  const mb = kb * 1024;
  const gb = mb * 1024;
  it("should return 0 Bytes for 0 bytes", () => {
    expect(getBytesAsString(0)).toBe("0 Bytes");
  });
  it("should format file size in the correct unit", () => {
    expect(getBytesAsString(1 * kb)).toBe("1 KB");
    expect(getBytesAsString(1 * mb)).toBe("1 MB");
    expect(getBytesAsString(1 * gb)).toBe("1 GB");
  });
  describe("should format file size in the correct unit with the correct level of precision", () => {
    it("kilobytes", () => {
      expect(getBytesAsString(kb + kb / 2, 0)).toBe("2 KB");
      expect(getBytesAsString(kb + kb / 2, 1)).toBe("1.5 KB");
      expect(getBytesAsString(kb + kb / 3, 2)).toBe("1.33 KB");
    });
    it("megabytes", () => {
      expect(getBytesAsString(mb + mb / 2, 0)).toBe("2 MB");
      expect(getBytesAsString(mb + mb / 2, 1)).toBe("1.5 MB");
      expect(getBytesAsString(mb + mb / 3, 2)).toBe("1.33 MB");
    });
    it("gigabytes", () => {
      expect(getBytesAsString(gb + gb / 2, 0)).toBe("2 GB");
      expect(getBytesAsString(gb + gb / 2, 1)).toBe("1.5 GB");
      expect(getBytesAsString(gb + gb / 3, 2)).toBe("1.33 GB");
    });
  });
});

describe("isFailingLine", () => {
  it("should return true for a failing line", () => {
    expect(
      isFailingLine(
        "[2023/01/02 10:42:29.414] Command 'subprocess.exec' in function 'run-evergreen' (step 1.3 of 4) failed: process encountered problem: exit code 2.",
        "'subprocess.exec' in function 'run-evergreen' (step 1.3 of 4)",
      ),
    ).toBe(true);
    expect(
      isFailingLine(
        "[2023/01/02 10:42:29.414] Command 'shell.exec' in function 'cypress-test' (step 7.5 of 9) stopped early: context canceled.",
        "'shell.exec' in function 'cypress-test' (step 7.5 of 9)",
      ),
    ).toBe(true);
    expect(
      isFailingLine(
        "[2023/01/02 10:42:29.414] Command 'shell.exec' in function 'attach-cypress-results' (step 3.3 of 8) in block 'post' failed: shell script encountered problem: exit code 1.",
        "'shell.exec' in function 'attach-cypress-results' (step 3.3 of 8) in block 'post'",
      ),
    ).toBe(true);
    expect(
      isFailingLine(
        "[2023/01/02 10:42:29.414] Finished command 'shell.exec' in function 'check-codegen' (step 2 of 2).",
        "'shell.exec' in function 'check-codegen' (step 2 of 2)",
      ),
    ).toBe(true);
  });
  it("should return false if not a failing line", () => {
    expect(
      isFailingLine(
        "[2023/01/02 10:42:29.414] Running command 'shell.exec' in function 'check-codegen' (step 2 of 2).",
        "'shell.exec' in function 'check-codegen' (step 2 of 2)",
      ),
    ).toBe(false);
    expect(
      isFailingLine(
        "[2023/01/02 10:42:29.414] Running command 'shell.exec' in function 'check-codegen' (step 2 of 2).",
        "'shell.exec' in function 'check-codegen' (step 2 of 2)",
      ),
    ).toBe(false);
  });
});
