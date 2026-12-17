import { useRef } from "react";
import Cookies from "js-cookie";
import { MockInstance } from "vitest";
import { render, screen, userEvent, waitFor } from "@evg-ui/lib/test_utils";
import { SEEN_GITHUB_NAV_GUIDE_CUE } from "constants/cookies";
import { GithubNavGuideCue } from "./GithubNavGuideCue";

vi.mock("js-cookie");
const mockedGet = vi.spyOn(Cookies, "get") as MockInstance;
const mockedSet = vi.spyOn(Cookies, "set") as MockInstance;

const GuideCueWithAnchor = () => {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <>
      <div ref={ref}>GitHub</div>
      <GithubNavGuideCue refEl={ref} />
    </>
  );
};

describe("githubNavGuideCue", () => {
  beforeEach(() => {
    mockedGet.mockImplementation(() => undefined);
    mockedSet.mockClear();
  });

  it("does not render if the cookie is set", () => {
    mockedGet.mockImplementation(() => "true");
    render(<GuideCueWithAnchor />);
    expect(
      screen.queryByText("New: GitHub settings group"),
    ).not.toBeInTheDocument();
  });

  it("sets the cookie and closes when clicking Got it", async () => {
    const user = userEvent.setup();
    render(<GuideCueWithAnchor />);
    await user.click(await screen.findByRole("button", { name: "Got it" }));
    expect(mockedSet).toHaveBeenCalledWith(SEEN_GITHUB_NAV_GUIDE_CUE, "true", {
      expires: 365,
    });
    await waitFor(() => {
      expect(
        screen.queryByText("New: GitHub settings group"),
      ).not.toBeInTheDocument();
    });
  });

  it("sets the cookie and closes when pressing Escape", async () => {
    const user = userEvent.setup();
    render(<GuideCueWithAnchor />);
    await screen.findByRole("button", { name: "Got it" });
    await user.keyboard("{Escape}");
    expect(mockedSet).toHaveBeenCalledWith(SEEN_GITHUB_NAV_GUIDE_CUE, "true", {
      expires: 365,
    });
    await waitFor(() => {
      expect(
        screen.queryByText("New: GitHub settings group"),
      ).not.toBeInTheDocument();
    });
  });
});
