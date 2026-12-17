import {
  SideNavItem,
  SideNavSection,
  SideNavSectionHeader,
} from "@via-ds/components/side-nav";
import { Text } from "@via-ds/components/typography";
import LinkIcon from "@via-ds/icons/Link";
import Settings from "@via-ds/icons/Settings";
import { userEvent, within } from "storybook/test";
import { CustomMeta, CustomStoryObj } from "@evg-ui/lib/test_utils/types";
import { ViaSideNav } from "./ViaSideNav";

export default {
  component: ViaSideNav,
  decorators: [
    (Story) => (
      <div style={{ display: "flex", height: "480px" }}>
        <Story />
        <div style={{ flexGrow: 1, padding: "var(--via-space-600)" }}>
          <Text>Page content</Text>
        </div>
      </div>
    ),
  ],
} satisfies CustomMeta<typeof ViaSideNav>;

export const Default: CustomStoryObj<typeof ViaSideNav> = {
  args: {
    "aria-label": "Preferences",
  },
  render: (args) => (
    <ViaSideNav {...args}>
      <SideNavSection id="preferences" isCollapsible={false}>
        <SideNavSectionHeader>
          <Settings role="presentation" />
          <Text>Preferences</Text>
        </SideNavSectionHeader>
        <SideNavItem href="#" isCurrent>
          Profile
        </SideNavItem>
        <SideNavItem href="#">Notifications</SideNavItem>
        <SideNavItem href="#">CLI & API</SideNavItem>
      </SideNavSection>
    </ViaSideNav>
  ),
};

export const WithHeader: CustomStoryObj<typeof ViaSideNav> = {
  args: {
    "aria-label": "Distro Settings",
    width: 250,
  },
  render: (args) => (
    <ViaSideNav {...args} header={<Text>Distro</Text>}>
      <SideNavItem href="#" isCurrent>
        General Settings
      </SideNavItem>
      <SideNavItem href="#">Provider Settings</SideNavItem>
      <SideNavSection id="resources" isCollapsible={false}>
        <SideNavSectionHeader>
          <LinkIcon role="presentation" />
          <Text>Resources</Text>
        </SideNavSectionHeader>
        <SideNavItem href="#">Single Task Distros</SideNavItem>
      </SideNavSection>
    </ViaSideNav>
  ),
};

const collapse = async (canvasElement: HTMLElement) => {
  await userEvent.click(
    within(canvasElement).getByRole("button", {
      name: "Collapse side navigation",
    }),
  );
};

export const Collapsed: CustomStoryObj<typeof ViaSideNav> = {
  ...WithHeader,
  play: async ({ canvasElement }) => {
    await collapse(canvasElement);
  },
};

export const CollapsedAndHovered: CustomStoryObj<typeof ViaSideNav> = {
  ...WithHeader,
  play: async ({ canvasElement }) => {
    await collapse(canvasElement);
    await userEvent.hover(
      within(canvasElement).getByRole("navigation", {
        name: "Distro Settings",
      }),
    );
  },
};
