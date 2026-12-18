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
  const sendEvent = vi.fn();
  render(
    <ViaProvider locale="en-US" navigate={vi.fn()}>
      <ViaSideNav aria-label="Test nav">
        <SideNavSection id="section" isCollapsible={false}>
          <SideNavSectionHeader>
            <Text>Section</Text>
          </SideNavSectionHeader>
          <SideNavItem
            href="/alpha"
            onClick={() => sendEvent({ name: "Changed tab", tab: "alpha" })}
          >
            Alpha
          </SideNavItem>
        </SideNavSection>
      </ViaSideNav>
    </ViaProvider>,
  );
  return sendEvent;
};

describe("ViaSideNav", () => {
  it("sends one analytics event when it is clicked", async () => {
    const sendEvent = setupNav();
    await userEvent.click(screen.getByRole("link", { name: "Alpha" }));
    expect(sendEvent).toHaveBeenCalledTimes(1);
  });

  it("sends one analytics event when Enter is pressed on its row", async () => {
    const sendEvent = setupNav();
    screen.getByRole("row", { name: "Alpha" }).focus();
    await userEvent.keyboard("{Enter}");
    expect(sendEvent).toHaveBeenCalledTimes(1);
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
