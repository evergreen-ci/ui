import { useState } from "react";
import { render, screen, userEvent, waitFor } from "@evg-ui/lib/test_utils";
import { TagFilterPopover } from "./TagFilterPopover";

const ControlledPopover: React.FC<
  React.ComponentProps<typeof TagFilterPopover>
> = ({ onConfirm, value, ...props }) => {
  const [tags, setTags] = useState(value);
  return (
    <TagFilterPopover
      {...props}
      onConfirm={(nextTags) => {
        setTags(nextTags);
        onConfirm(nextTags);
      }}
      value={tags}
    />
  );
};

describe("TagFilterPopover", () => {
  it("adds a literal tag and keeps the popover open", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(<ControlledPopover kind="task" onConfirm={onConfirm} value={[]} />);
    await user.click(
      screen.getByRole("button", { name: "Filter by Task Tag" }),
    );
    const input = screen.getByRole("textbox", { name: "Filter by Task Tag" });
    expect(input).toHaveFocus();
    await waitFor(() => {
      expect(
        screen.getByText("Enter an exact tag. Press enter to submit."),
      ).toBeVisible();
    });
    await user.type(input, "compile|test.*{enter}");
    expect(onConfirm).toHaveBeenCalledExactlyOnceWith(["compile|test.*"]);
    expect(input).toHaveValue("");
    expect(input).toBeVisible();
    expect(screen.getByText("compile|test.*")).toBeVisible();
  });

  it("adds one tag per submission and trims whitespace", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(
      <ControlledPopover
        kind="task"
        onConfirm={onConfirm}
        value={["compile"]}
      />,
    );
    await user.click(
      screen.getByRole("button", { name: "Filter by Task Tag" }),
    );
    const input = screen.getByRole("textbox", { name: "Filter by Task Tag" });
    await user.type(input, " lint {enter}");
    expect(onConfirm).toHaveBeenCalledExactlyOnceWith(["compile", "lint"]);
    await user.type(input, "test.*{enter}");
    expect(onConfirm).toHaveBeenLastCalledWith(["compile", "lint", "test.*"]);
    expect(screen.getAllByTestId("task-tag-filter-chip")).toHaveLength(3);
    expect(input).toHaveValue("");
  });

  it("removes chips including the last tag", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(
      <ControlledPopover
        kind="variant"
        onConfirm={onConfirm}
        value={["linux", "macos"]}
      />,
    );
    await user.click(
      screen.getByRole("button", { name: "Filter by Variant Tag" }),
    );
    await user.click(screen.getByRole("button", { name: /Remove linux/ }));
    expect(onConfirm).toHaveBeenLastCalledWith(["macos"]);
    expect(screen.queryByText("linux")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Remove macos/ }));
    expect(onConfirm).toHaveBeenLastCalledWith([]);
    expect(screen.queryAllByTestId("variant-tag-filter-chip")).toHaveLength(0);
    expect(
      screen.getByRole("textbox", { name: "Filter by Variant Tag" }),
    ).toBeVisible();
  });

  it("lets an outside clear action run while the popover is open", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const ClearAll: React.FC = () => {
      const [tags, setTags] = useState(["linux"]);
      return (
        <>
          <TagFilterPopover
            kind="variant"
            onConfirm={(nextTags) => {
              setTags(nextTags);
              onConfirm(nextTags);
            }}
            value={tags}
          />
          <button
            onClick={() => {
              setTags([]);
              onConfirm([]);
            }}
            type="button"
          >
            Clear all filters
          </button>
        </>
      );
    };

    render(<ClearAll />);
    await user.click(
      screen.getByRole("button", { name: "Filter by Variant Tag" }),
    );
    await waitFor(() => {
      expect(screen.getByTestId("variant-tag-filter-chip")).toBeVisible();
    });

    await user.click(screen.getByRole("button", { name: "Clear all filters" }));

    expect(onConfirm).toHaveBeenCalledExactlyOnceWith([]);
    expect(screen.queryByTestId("variant-tag-filter-chip")).toBeNull();
  });

  it("does not change the filters when only blank or existing tags are submitted", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(
      <ControlledPopover
        kind="task"
        onConfirm={onConfirm}
        value={["compile"]}
      />,
    );
    await user.click(
      screen.getByRole("button", { name: "Filter by Task Tag" }),
    );
    const input = screen.getByRole("textbox", { name: "Filter by Task Tag" });
    await user.type(input, "   {enter}");
    await user.type(input, "compile{enter}");
    expect(onConfirm).not.toHaveBeenCalled();
    expect(input).toHaveValue("");
  });

  it("trims long chip labels from the middle with a 30-character limit", async () => {
    const user = userEvent.setup();
    const tag = "shared_scons_whatever_very_long_tag";
    render(<ControlledPopover kind="task" onConfirm={vi.fn()} value={[tag]} />);
    await user.click(
      screen.getByRole("button", { name: "Filter by Task Tag" }),
    );
    const chipLabel = screen.getByText(`${tag.slice(0, 13)}…${tag.slice(-14)}`);
    await user.hover(chipLabel);
    await waitFor(() =>
      expect(screen.getByRole("tooltip")).toHaveTextContent(tag),
    );
  });
});
