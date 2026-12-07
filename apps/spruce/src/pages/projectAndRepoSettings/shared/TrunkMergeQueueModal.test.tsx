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

  it("resets the checklist after cancelling", async () => {
    const user = userEvent.setup();
    const modal = (open: boolean) => (
      <TrunkMergeQueueModal
        id="spruce"
        isRepo={false}
        onCancel={() => {}}
        onConfirm={() => {}}
        open={open}
      />
    );
    const { rerender } = render(modal(true));

    const checkboxes = screen.getAllByRole("checkbox");
    await user.click(checkboxes[0]);
    await user.click(checkboxes[1]);
    await user.click(checkboxes[2]);
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    rerender(modal(false));
    rerender(modal(true));

    expect(screen.getByRole("button", { name: "Enable" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  });
});
