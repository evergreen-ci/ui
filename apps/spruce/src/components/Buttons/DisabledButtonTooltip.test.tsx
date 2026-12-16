import { Button } from "@via-ds/components/button";
import { render, screen, userEvent } from "@evg-ui/lib/test_utils";
import { DisabledButtonTooltip } from "./DisabledButtonTooltip";

describe("DisabledButtonTooltip", () => {
  it("makes the wrapper a tab stop described by the reason while disabled", async () => {
    const user = userEvent.setup();
    render(
      <DisabledButtonTooltip isDisabled reason="Not allowed.">
        <Button isDisabled>Restart</Button>
      </DisabledButtonTooltip>,
    );
    await user.tab();
    const wrapper = screen.getByRole("button", {
      name: "Restart",
    }).parentElement;
    expect(wrapper).toHaveFocus();
    expect(wrapper).toHaveAccessibleDescription("Not allowed.");
    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "Not allowed.",
    );
  });

  it("adds no tab stop or tooltip while enabled", async () => {
    const user = userEvent.setup();
    render(
      <DisabledButtonTooltip isDisabled={false} reason="Not allowed.">
        <Button>Restart</Button>
      </DisabledButtonTooltip>,
    );
    await user.tab();
    expect(screen.getByRole("button", { name: "Restart" })).toHaveFocus();
    await user.hover(screen.getByRole("button", { name: "Restart" }));
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });
});
