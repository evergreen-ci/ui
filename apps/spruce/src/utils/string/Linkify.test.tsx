import { render, screen, userEvent } from "@evg-ui/lib/test_utils";
import { githubPRLinkify, jiraLinkify } from "./Linkify";

describe("githubPRLinkify", () => {
  it("links to a GitHub pull request without forcing a new tab", () => {
    render(
      <span>
        {githubPRLinkify("https://github.com/evergreen-ci/ui/pull/413")}
      </span>,
    );
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute(
      "href",
      "https://github.com/evergreen-ci/ui/pull/413",
    );
    expect(link).not.toHaveAttribute("target");
  });

  it("does not linkify if not a GitHub pull request", () => {
    render(<span>{githubPRLinkify("https://evergreen.mongodb.com")}</span>);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});

describe("jiraLinkify", () => {
  it("links to Jira without forcing a new tab and reports keyboard activation", async () => {
    const user = userEvent.setup();
    const onPress = vi.fn();
    render(
      <span>
        {jiraLinkify("See DEVPROD-1234 for details", "jira", onPress)}
      </span>,
    );
    const link = screen.getByRole("link", { name: "DEVPROD-1234" });
    expect(link).toHaveAttribute("href", "https://jira/browse/DEVPROD-1234");
    expect(link).not.toHaveAttribute("target");
    await user.tab();
    await user.keyboard("{Enter}");
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it.each([null, undefined])(
    "keeps the ticket text when the Jira host is %s",
    (host) => {
      render(<span>{jiraLinkify("DEVPROD-1234", host)}</span>);
      expect(screen.getByText("DEVPROD-1234")).toBeInTheDocument();
      expect(screen.queryByRole("link")).not.toBeInTheDocument();
    },
  );

  it("does not linkify if not a JIRA ticket", () => {
    render(<span>{jiraLinkify("devprod-1234", "jira")}</span>);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});
