import {
  render,
  screen,
  stubGetClientRects,
  userEvent,
} from "@evg-ui/lib/test_utils";
import { TrunkMergeQueueModal } from "./TrunkMergeQueueModal";

const renderModal = (
  props: Partial<React.ComponentProps<typeof TrunkMergeQueueModal>> = {},
) =>
  render(
    <TrunkMergeQueueModal
      id="spruce"
      isRepo={false}
      onCancel={() => {}}
      onConfirm={() => {}}
      open
      {...props}
    />,
  );

describe("TrunkMergeQueueModal", () => {
  beforeAll(() => {
    stubGetClientRects();
  });

  it("disables confirming until every checklist item is checked", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    renderModal({ onConfirm });

    const confirmButton = screen.getByRole("button", { name: "Enable" });
    const checkboxes = screen.getAllByRole("checkbox");
    expect(checkboxes).toHaveLength(3);
    expect(confirmButton).toHaveAttribute("aria-disabled", "true");

    await user.click(checkboxes[0]);
    await user.click(checkboxes[1]);
    expect(confirmButton).toHaveAttribute("aria-disabled", "true");

    await user.click(checkboxes[2]);
    expect(confirmButton).toHaveAttribute("aria-disabled", "false");

    await user.click(confirmButton);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("shows the project's merge queue external ID", () => {
    renderModal();
    expect(screen.getByText("spruce-github_merge_request")).toBeInTheDocument();
    expect(screen.queryByText(/every branch project/)).not.toBeInTheDocument();
  });

  it("warns that a repo setting applies to branch projects", () => {
    renderModal({ id: "repo_id", isRepo: true });
    expect(screen.getByText(/every branch project/)).toBeInTheDocument();
    expect(
      screen.getByText("<project ID>-github_merge_request"),
    ).toBeInTheDocument();
  });
});
