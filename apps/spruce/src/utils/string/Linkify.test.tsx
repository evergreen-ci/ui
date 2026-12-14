import { render, screen, userEvent } from "@evg-ui/lib/test_utils";
import { githubPRLinkify, jiraLinkify } from "./Linkify";

describe("githubPRLinkify", () => {
  it("linkifies a GitHub pull request link", () => {
    render(
      <span>
        {githubPRLinkify("https://github.com/evergreen-ci/ui/pull/413")}
      </span>,
    );
    expect(screen.getByRole("link")).toBeInTheDocument();
  });

  it("does not linkify if not a GitHub pull request", () => {
    render(<span>{githubPRLinkify("https://evergreen.mongodb.com")}</span>);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});

describe("jiraLinkify", () => {
  it("opens the Jira ticket in a new tab and reports keyboard activation", async () => {
    const user = userEvent.setup();
    const onPress = vi.fn();
    render(
      <span>
        {jiraLinkify("See DEVPROD-1234 for details", "jira", onPress)}
      </span>,
    );
    const link = screen.getByRole("link", { name: "DEVPROD-1234" });
    expect(link).toHaveAttribute("href", "https://jira/browse/DEVPROD-1234");
    expect(link).toHaveAttribute("target", "_blank");
    await user.tab();
    await user.keyboard("{Enter}");
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("keeps the ticket text when Jira is not configured", () => {
    render(<span>{jiraLinkify("DEVPROD-1234", undefined)}</span>);
    expect(screen.getByText("DEVPROD-1234")).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("does not linkify if not a JIRA ticket", () => {
    render(<span>{jiraLinkify("devprod-1234", "jira")}</span>);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});
