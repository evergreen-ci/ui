import {
  MockedProvider,
  fireEvent,
  renderWithRouterMatch,
  screen,
  userEvent,
} from "@evg-ui/lib/test_utils";
import { getSpruceConfigMock } from "gql/mocks/getSpruceConfig";
import { BasedOnVersion } from "./BasedOnVersion";

type BaseVersion = React.ComponentProps<typeof BasedOnVersion>["baseVersion"];

const baseVersion: BaseVersion = {
  id: "base_version_id",
  createTime: new Date("2026-11-01T12:00:00Z"),
  message: "SERVER-12345 Upstream change",
  revision: "abcdef1234567890",
  projectMetadata: { id: "project", owner: "mongodb", repo: "mongo" },
  user: { id: "upstream.user", displayName: "Upstream User" },
};

const renderBasedOnVersion = () =>
  renderWithRouterMatch(
    <MockedProvider mocks={[getSpruceConfigMock]}>
      <BasedOnVersion baseVersion={baseVersion} />
    </MockedProvider>,
  );

describe("basedOnVersion", () => {
  it("links the revision to the base version", () => {
    renderBasedOnVersion();
    expect(screen.getByRole("link", { name: "abcdef1" })).toHaveAttribute(
      "href",
      "/version/base_version_id/tasks",
    );
  });

  it("exposes a single focusable trigger for the definition", () => {
    renderBasedOnVersion();
    const basedOn = screen.getByTestId("based-on-version");
    expect(basedOn.querySelectorAll("dfn")).toHaveLength(0);
    expect(basedOn.querySelectorAll("[tabindex]")).toHaveLength(1);
  });

  it("shows the base version details on hover", async () => {
    const user = userEvent.setup();
    renderBasedOnVersion();
    fireEvent.pointerMove(document.body);
    await user.hover(screen.getByRole("link", { name: "abcdef1" }));
    const tooltip = await screen.findByTestId("based-on-version-tooltip");
    expect(tooltip).toHaveTextContent("Upstream User");
    expect(tooltip).toHaveTextContent("SERVER-12345 Upstream change");
  });
});
