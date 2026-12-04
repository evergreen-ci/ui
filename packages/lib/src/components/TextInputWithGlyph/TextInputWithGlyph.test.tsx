import { createRef } from "react";
import { Button } from "@via-ds/components/button";
import { render, screen, userEvent } from "../../test_utils";
import { TextInputWithGlyph } from ".";

describe("TextInputWithGlyph", () => {
  it("lets callers focus the field and tab through its actions", async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLInputElement>();
    render(
      <TextInputWithGlyph
        ref={ref}
        label="Search logs"
        leading={<Button>Suggestions</Button>}
        persistentPlaceholder={<span role="note">Tab to complete</span>}
        trailing={<Button>Apply</Button>}
      />,
    );

    const input = screen.getByRole("textbox", { name: "Search logs" });
    ref.current?.focus();
    expect(input).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole("button", { name: "Suggestions" })).toHaveFocus();
    await user.tab();
    expect(input).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "Apply" })).toHaveFocus();
    expect(screen.getByText("Tab to complete")).toBeVisible();
    expect(screen.queryByRole("note")).not.toBeInTheDocument();
  });
});
