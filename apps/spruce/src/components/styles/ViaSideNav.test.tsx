import { ViaProvider } from "@via-ds/components/provider";
import {
  SideNavItem,
  SideNavSection,
  SideNavSectionHeader,
} from "@via-ds/components/side-nav";
import { Text } from "@via-ds/components/typography";
import { render, screen, userEvent } from "@evg-ui/lib/test_utils";
import { ViaSideNav } from "./ViaSideNav";

const setupNav = () => {
  const onClick = vi.fn();
  render(
    <ViaProvider locale="en-US" navigate={vi.fn()}>
      <ViaSideNav aria-label="Test nav">
        <SideNavSection id="section" isCollapsible={false}>
          <SideNavSectionHeader>
            <Text>Section</Text>
          </SideNavSectionHeader>
          <SideNavItem href="/alpha" onClick={onClick}>
            Alpha
          </SideNavItem>
        </SideNavSection>
      </ViaSideNav>
    </ViaProvider>,
  );
  return onClick;
};

describe("ViaSideNav", () => {
  it("calls an item's onClick once when it is clicked", async () => {
    const onClick = setupNav();
    await userEvent.click(screen.getByRole("link", { name: "Alpha" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("calls an item's onClick once when Enter is pressed on its row", async () => {
    const onClick = setupNav();
    screen.getByRole("row", { name: "Alpha" }).focus();
    await userEvent.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("collapses and expands from the toggle", async () => {
    setupNav();
    await userEvent.click(
      screen.getByRole("button", { name: "Collapse side navigation" }),
    );
    expect(
      screen.getByRole("button", { name: "Expand side navigation" }),
    ).toBeVisible();
  });
});
