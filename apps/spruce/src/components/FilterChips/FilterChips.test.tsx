import { useState } from "react";
import { render, screen, userEvent, within } from "@evg-ui/lib/test_utils";
import FilterChips from ".";

describe("filterChips", () => {
  const chips = [
    { key: "test1", value: "value1", title: "Test 1" },
    { key: "test2", value: "value2", title: "Test 2" },
    { key: "test3", value: "value3", title: "Test 3" },
    { key: "test4", value: "value4", title: "Test 4" },
    { key: "test5", value: "value5", title: "Test 5" },
    { key: "test6", value: "value6", title: "Test 6" },
    { key: "test7", value: "value7", title: "Test 7" },
    { key: "test8", value: "value8", title: "Test 8" },
    { key: "test9", value: "value9", title: "Test 9" },
    { key: "test10", value: "value10", title: "Test 10" },
  ];
  const StatefulFilters = () => {
    const [items, setItems] = useState(chips);
    return (
      <FilterChips
        chips={items}
        onClearAll={() => setItems([])}
        onRemove={(chip) =>
          setItems((current) => current.filter((item) => item !== chip))
        }
      />
    );
  };
  it("should not render any chips if there are none passed in", () => {
    const onRemove = vi.fn();
    const onClearAll = vi.fn();
    render(
      <FilterChips chips={[]} onClearAll={onClearAll} onRemove={onRemove} />,
    );
    expect(screen.queryAllByTestId("filter-chip")).toHaveLength(0);
  });

  it("should render chips if there are some passed in", () => {
    render(
      <FilterChips
        chips={chips.slice(0, 1)}
        onClearAll={vi.fn()}
        onRemove={vi.fn()}
      />,
    );
    expect(screen.queryAllByTestId("filter-chip")).toHaveLength(1);
    expect(screen.getByText("Test 1: value1")).toBeInTheDocument();
  });

  it("should render a chip for each key/value pair passed in", () => {
    render(
      <FilterChips
        chips={chips.slice(0, 2)}
        onClearAll={vi.fn()}
        onRemove={vi.fn()}
      />,
    );
    expect(screen.queryAllByTestId("filter-chip")).toHaveLength(2);
    expect(screen.getByText("Test 1: value1")).toBeInTheDocument();
    expect(screen.getByText("Test 2: value2")).toBeInTheDocument();
  });

  it("only renders chips up to the limit", () => {
    render(
      <FilterChips chips={chips} onClearAll={vi.fn()} onRemove={vi.fn()} />,
    );
    expect(screen.queryAllByTestId("filter-chip")).toHaveLength(8);
    expect(screen.getByText("Test 1: value1")).toBeInTheDocument();
    expect(screen.getByText("Test 8: value8")).toBeInTheDocument();
    expect(screen.getByText("see 2 more")).toBeInTheDocument();
  });

  it("clicking see more should display a modal with all of the chips", async () => {
    const user = userEvent.setup();
    render(
      <FilterChips chips={chips} onClearAll={vi.fn()} onRemove={vi.fn()} />,
    );
    await user.click(screen.getByText("see 2 more"));
    expect(screen.getByTestId("see-more-modal")).toBeInTheDocument();
    expect(
      within(screen.getByTestId("see-more-modal")).queryAllByTestId(
        "filter-chip",
      ),
    ).toHaveLength(10);
    for (let i = 0; i < 10; i++) {
      expect(
        within(screen.getByTestId("see-more-modal")).getByText(
          `Test ${i + 1}: value${i + 1}`,
        ),
      ).toBeInTheDocument();
    }
  });

  it("clicking clear all should call the clear all callback", async () => {
    const user = userEvent.setup();
    const onClearAll = vi.fn();
    render(
      <FilterChips chips={chips} onClearAll={onClearAll} onRemove={vi.fn()} />,
    );
    await user.click(screen.getByRole("button", { name: "Clear all" }));
    expect(onClearAll).toHaveBeenCalledTimes(1);
  });

  it("clicking a chip should call the remove callback", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    render(
      <FilterChips chips={chips} onClearAll={vi.fn()} onRemove={onRemove} />,
    );
    const closeChip = screen.getByRole("button", {
      name: "Remove Test 1: value1",
    });
    expect(closeChip).toBeInTheDocument();
    await user.click(closeChip);
    expect(onRemove).toHaveBeenCalledWith({
      key: "test1",
      value: "value1",
      title: "Test 1",
    });
  });

  it("removes the matching chip when keys repeat", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    const sameKey = [
      { key: "task", title: "Task", value: "lint" },
      { key: "task", title: "Task", value: "test" },
    ];
    render(<FilterChips chips={sameKey} onRemove={onRemove} />);
    await user.click(screen.getByRole("button", { name: "Remove Task: test" }));
    expect(onRemove).toHaveBeenCalledExactlyOnceWith(sameKey[1]);
  });

  it("keeps full values in keyboard removal callbacks after truncation", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    const chip = {
      key: "task",
      glyph: "String" as const,
      title: "Task",
      value: "integration tests with a long name",
    };
    render(<FilterChips chips={[chip]} onRemove={onRemove} />);
    expect(
      screen.getByRole("group", { name: `Task: ${chip.value}` }),
    ).toHaveTextContent("…");
    await user.tab();
    await user.keyboard("{Delete}");
    expect(onRemove).toHaveBeenCalledExactlyOnceWith(chip);
    expect(
      screen.getByRole("button", { name: `Remove Task: ${chip.value}` }),
    ).toBeInTheDocument();
  });

  it("removes and clears from the overflow dialog", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    const onClearAll = vi.fn();
    render(
      <FilterChips chips={chips} onClearAll={onClearAll} onRemove={onRemove} />,
    );
    await user.click(screen.getByRole("button", { name: "see 2 more" }));
    const dialog = screen.getByRole("dialog", { name: "Applied Filters" });
    await user.click(
      within(dialog).getByRole("button", { name: "Remove Test 10: value10" }),
    );
    expect(onRemove).toHaveBeenCalledExactlyOnceWith(chips[9]);
    await user.click(within(dialog).getByRole("button", { name: "Clear all" }));
    expect(onClearAll).toHaveBeenCalledTimes(1);
  });

  it("removes only the chosen chip when a filter appears twice in the dialog", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    const repeatedChip = { ...chips[0] };
    render(
      <FilterChips chips={[...chips, repeatedChip]} onRemove={onRemove} />,
    );
    await user.click(screen.getByRole("button", { name: "see 3 more" }));
    const dialog = screen.getByRole("dialog", { name: "Applied Filters" });
    const duplicateButtons = within(dialog).getAllByRole("button", {
      name: "Remove Test 1: value1",
    });
    expect(duplicateButtons).toHaveLength(2);
    await user.click(duplicateButtons[1]);
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(onRemove.mock.calls[0][0]).toBe(repeatedChip);
  });

  it("keeps keyboard focus on the next filter after repeated deletion", async () => {
    const user = userEvent.setup();
    render(<StatefulFilters />);
    await user.tab();
    await user.keyboard("{Delete}");
    expect(screen.queryByText("Test 1: value1")).not.toBeInTheDocument();
    expect(screen.getByRole("row", { name: "Test 2: value2" })).toHaveFocus();
    await user.keyboard("{Delete}");
    expect(screen.queryByText("Test 2: value2")).not.toBeInTheDocument();
    expect(screen.getByRole("row", { name: "Test 3: value3" })).toHaveFocus();
  });

  it("closes the overflow dialog when the list falls to eight, and clears all", async () => {
    const user = userEvent.setup();
    render(<StatefulFilters />);
    await user.click(screen.getByRole("button", { name: "see 2 more" }));
    const dialog = screen.getByRole("dialog", { name: "Applied Filters" });
    await user.click(
      within(dialog).getByRole("button", { name: "Remove Test 10: value10" }),
    );
    expect(within(dialog).getAllByTestId("filter-chip")).toHaveLength(9);
    await user.click(
      within(dialog).getByRole("button", { name: "Remove Test 9: value9" }),
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /see.*more/ }),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Clear all" }));
    expect(screen.queryByTestId("filter-chip")).not.toBeInTheDocument();
  });
});
