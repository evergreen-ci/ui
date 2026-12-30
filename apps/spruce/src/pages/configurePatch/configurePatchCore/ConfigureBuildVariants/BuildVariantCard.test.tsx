import { render, screen, userEvent } from "@evg-ui/lib/test_utils";
import BuildVariantCard from "./BuildVariantCard";

describe("BuildVariantCard", () => {
  it("filters by variant name and restores the list when the search is cleared", async () => {
    const user = userEvent.setup();
    render(
      <BuildVariantCard
        data-testid="build-variant"
        menuItems={[
          {
            displayName: "Linux [Debug]",
            name: "ubuntu-debug",
            taskCount: 1,
          },
          { displayName: "Windows", name: "windows", taskCount: 0 },
        ]}
        onClick={() => vi.fn()}
        searchLabel="Search build variants"
        selectedMenuItems={["ubuntu-debug"]}
        title="Select Build Variants"
      />,
    );

    const search = screen.getByRole("searchbox", {
      name: "Search build variants",
    });

    await user.type(search, "^ubuntu");
    expect(screen.queryByText("Windows")).not.toBeInTheDocument();
    expect(screen.getByTestId("task-count-badge")).toHaveTextContent("1");

    await user.clear(search);
    await user.type(search, "[[");
    expect(search).toHaveValue("[");
    expect(screen.getByText("Linux [Debug]")).toBeInTheDocument();
    expect(screen.queryByText("Windows")).not.toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(search).toHaveValue("");
    expect(screen.getAllByTestId("build-variant")).toHaveLength(2);
  });
});
