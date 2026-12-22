import {
  render,
  screen,
  stubGetClientRects,
  userEvent,
} from "@evg-ui/lib/test_utils";
import { PromoteVariablesModalButton } from "./PromoteVariablesModal";

vi.mock("hooks", () => ({
  useHasProjectOrRepoEditPermission: () => ({ canEdit: true }),
}));

describe("PromoteVariablesModalButton", () => {
  beforeAll(() => {
    stubGetClientRects();
  });

  it("explains that the button opens a confirmation modal", async () => {
    const user = userEvent.setup();
    render(
      <PromoteVariablesModalButton projectId="evergreen" variables={[]} />,
    );

    await user.tab();

    expect(
      screen.getByRole("button", { name: "Select variables to move to repo" }),
    ).toHaveFocus();
    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "Opens a confirmation modal where you can select which variables to move to the repo.",
    );
  });
});
