import {
  renderWithRouterMatch as render,
  screen,
  userEvent,
  waitFor,
} from "@evg-ui/lib/test_utils";
import { NavDropdown } from ".";

const menuItems = [
  {
    "data-testid": "item-1",
    text: "Item 1",
    href: "/item1",
  },
  {
    "data-testid": "item-2",
    text: "Item 2",
    href: "/item2",
  },
];
describe("navDropdown", () => {
  it("renders the dropdown", () => {
    render(<NavDropdown menuItems={menuItems} title="Dropdown" />);

    expect(screen.getByText("Dropdown")).toBeInTheDocument();
  });
  it("opening the dropdown renders all of the buttons", async () => {
    const user = userEvent.setup();
    render(<NavDropdown menuItems={menuItems} title="Dropdown" />);
    await user.click(screen.getByText("Dropdown"));
    expect(screen.getByText("Item 1")).toBeInTheDocument();
    expect(screen.getByText("Item 2")).toBeInTheDocument();
  });
  it("should link menu items", async () => {
    const user = userEvent.setup();
    render(<NavDropdown menuItems={menuItems} title="Dropdown" />);
    await user.click(screen.getByText("Dropdown"));
    expect(screen.getByText("Item 1")).toBeInTheDocument();
    expect(screen.getByText("Item 1").closest("a")).toHaveAttribute(
      "href",
      "/item1",
    );
    expect(screen.getByText("Item 2").closest("a")).toHaveAttribute(
      "href",
      "/item2",
    );
    expect(screen.getByTestId("item-1")).toHaveAttribute("href", "/item1");
  });
  it("closes the menu after an item is selected", async () => {
    const user = userEvent.setup();
    render(
      <NavDropdown
        menuItems={[{ text: "Log out", onClick: vi.fn() }]}
        title="Dropdown"
      />,
    );
    await user.click(screen.getByText("Dropdown"));
    await user.click(screen.getByText("Log out"));
    await waitFor(() => {
      expect(screen.queryByText("Log out")).not.toBeInTheDocument();
    });
  });
  it("clicking on a link triggers a callback", async () => {
    const user = userEvent.setup();
    const mockCallback = vi.fn();
    render(
      <NavDropdown
        menuItems={[
          {
            "data-testid": "item-1",
            text: "Item 1",
            href: "/item1",
            onClick: mockCallback,
          },
        ]}
        title="Dropdown"
      />,
    );
    await user.click(screen.getByText("Dropdown"));
    expect(screen.getByText("Item 1")).toBeInTheDocument();
    await user.click(screen.getByText("Item 1"));
    expect(mockCallback).toHaveBeenCalledWith();
  });
  it("renders groups with a heading and item descriptions", async () => {
    const user = userEvent.setup();
    render(
      <NavDropdown
        menuItems={[
          { text: "Top", href: "/top" },
          {
            text: "Project Pages",
            items: [
              {
                "data-testid": "grouped-item",
                description: "Recent commits",
                text: "Commit History",
                href: "/commits",
              },
            ],
          },
        ]}
        title="Dropdown"
      />,
    );
    await user.click(screen.getByText("Dropdown"));
    expect(screen.getByText("Project Pages")).toBeInTheDocument();
    expect(screen.getByText("Recent commits")).toBeInTheDocument();
    expect(screen.getByTestId("grouped-item")).toHaveAttribute(
      "href",
      "/commits",
    );
  });
  it("flips the caret while the menu is open", async () => {
    const user = userEvent.setup();
    render(<NavDropdown menuItems={menuItems} title="Dropdown" />);
    const trigger = screen.getByText("Dropdown");
    expect(trigger.closest("button")).toHaveAttribute("aria-expanded", "false");
    await user.click(trigger);
    expect(trigger.closest("button")).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("menu", { name: "Dropdown" })).toBeInTheDocument();
  });
});
