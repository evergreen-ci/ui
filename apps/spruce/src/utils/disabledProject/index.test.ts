import { Requester } from "constants/requesters";
import { isProjectDisabled } from ".";

describe("isProjectDisabled", () => {
  it.each([
    { enabled: false, hidden: false, requester: undefined, expected: true },
    { enabled: false, hidden: true, requester: undefined, expected: true },
    {
      enabled: false,
      hidden: false,
      requester: Requester.GitHubPR,
      expected: true,
    },
    {
      enabled: false,
      hidden: true,
      requester: Requester.GitHubPR,
      expected: false,
    },
    { enabled: true, hidden: false, requester: undefined, expected: false },
  ])(
    "returns $expected when enabled is $enabled, hidden is $hidden and the requester is $requester",
    ({ enabled, expected, hidden, requester }) => {
      expect(isProjectDisabled({ enabled, hidden }, requester)).toBe(expected);
    },
  );

  it("returns false when the project has not loaded", () => {
    expect(isProjectDisabled(undefined)).toBe(false);
  });
});
