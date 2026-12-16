import { render, screen, userEvent, waitFor } from "test_utils";
import IconWithTooltip from ".";

describe("icon with tooltip", () => {
  it("renders a tooltip when hovered", async () => {
    const user = userEvent.setup();
    render(
      <IconWithTooltip data-testid="Icon" glyph="Warning">
        Some Text
      </IconWithTooltip>,
    );
    expect(screen.queryByText("Some Text")).toBeNull();

    const trigger = await screen.findByTestId("Icon");
    await user.pointer({ target: document.body });
    await user.hover(trigger);
    await waitFor(() => {
      expect(screen.getByText("Some Text")).toBeVisible();
    });

    await user.unhover(trigger);
    await waitFor(() => {
      expect(screen.queryByText("Some Text")).toBeNull();
    });
  });

  it("opens pressable help without hovering first", async () => {
    const user = userEvent.setup();
    render(
      <IconWithTooltip glyph="Warning" pressLabel="Task error details">
        Task failed to start.
      </IconWithTooltip>,
    );

    const trigger = screen.getByRole("button", { name: "Task error details" });
    await user.pointer({ keys: "[TouchA]", target: trigger });
    const help = await screen.findByRole("dialog", {
      name: "Task error details",
    });
    expect(help).toHaveTextContent("Task failed to start.");
    expect(trigger).toHaveAccessibleDescription("Task failed to start.");
  });

  it("opens and dismisses pressable help from the keyboard", async () => {
    const user = userEvent.setup();
    render(
      <IconWithTooltip glyph="Warning" pressLabel="Task error details">
        Task failed to start.
      </IconWithTooltip>,
    );
    const trigger = screen.getByRole("button", { name: "Task error details" });

    await user.tab();
    await user.keyboard("{Enter}");
    expect(await screen.findByRole("dialog")).toHaveTextContent(
      "Task failed to start.",
    );
    await user.keyboard("{Escape}");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveFocus();
  });
});
