import { render, screen, userEvent, waitFor } from "@evg-ui/lib/test_utils";
import { TagFilterPopover } from "./TagFilterPopover";

describe("TagFilterPopover", () => {
  it("submits a single literal tag", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(<TagFilterPopover kind="task" onConfirm={onConfirm} value="" />);
    await user.click(
      screen.getByRole("button", { name: "Filter by task tag" }),
    );
    const input = screen.getByRole("textbox", { name: "Task tag" });
    expect(input).toHaveFocus();
    await waitFor(() => {
      expect(
        screen.getByText("Enter one exact tag. Press enter to filter."),
      ).toBeVisible();
    });
    await user.type(input, "compile|test.*{enter}");
    expect(onConfirm).toHaveBeenCalledExactlyOnceWith("compile|test.*");
    await waitFor(() => expect(input).not.toBeInTheDocument());
  });

  it("does not accept a comma-separated list of tags", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(<TagFilterPopover kind="task" onConfirm={onConfirm} value="" />);
    await user.click(
      screen.getByRole("button", { name: "Filter by task tag" }),
    );
    const input = screen.getByRole("textbox", { name: "Task tag" });
    await user.type(input, "compile,lint{enter}");
    expect(input).toBeInvalid();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("clears a tag by submitting an empty input", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(
      <TagFilterPopover kind="variant" onConfirm={onConfirm} value="linux" />,
    );
    await user.click(
      screen.getByRole("button", { name: "Filter by variant tag" }),
    );
    const input = screen.getByRole("textbox", { name: "Variant tag" });
    expect(input).toHaveValue("linux");
    await user.clear(input);
    await user.keyboard("{enter}");
    expect(onConfirm).toHaveBeenCalledExactlyOnceWith("");
  });
});
