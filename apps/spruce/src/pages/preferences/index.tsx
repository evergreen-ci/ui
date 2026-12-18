import {
  SideNavItem,
  SideNavSection,
  SideNavSectionHeader,
} from "@via-ds/components/side-nav";
import { Text } from "@via-ds/components/typography";
import Settings from "@via-ds/icons/Settings";
import { useParams } from "react-router-dom";
import { usePageTitle } from "@evg-ui/lib/hooks/usePageTitle";
import { usePreferencesAnalytics } from "analytics";
import {
  SideNavPageContent,
  SideNavPageWrapper,
  ViaSideNav,
} from "components/styles";
import {
  PreferencesTabRoutes,
  getPreferencesRoute,
  slugs,
} from "constants/routes";
import { PreferencesTabs } from "pages/preferences/PreferencesTabs";

const Preferences: React.FC = () => {
  usePageTitle("Preferences");
  const { [slugs.tab]: tab } = useParams<{
    [slugs.tab]: PreferencesTabRoutes;
  }>();
  const { sendEvent } = usePreferencesAnalytics();

  return (
    <SideNavPageWrapper>
      <ViaSideNav aria-label="Preferences" width={184}>
        <SideNavSection id="preferences" isCollapsible={false}>
          <SideNavSectionHeader>
            <Settings role="presentation" />
            <Text>Preferences</Text>
          </SideNavSectionHeader>
          <SideNavItem
            href={getPreferencesRoute(PreferencesTabRoutes.Profile)}
            isCurrent={tab === PreferencesTabRoutes.Profile}
            // TODO(UXE-1832): switch to onPress once Via stops forwarding it to the row, see https://jira.mongodb.org/browse/UXE-1832
            onClick={() =>
              sendEvent({
                name: "Changed tab",
                tab: PreferencesTabRoutes.Profile,
              })
            }
          >
            Profile
          </SideNavItem>
          <SideNavItem
            href={getPreferencesRoute(PreferencesTabRoutes.Notifications)}
            isCurrent={tab === PreferencesTabRoutes.Notifications}
            onClick={() =>
              sendEvent({
                name: "Changed tab",
                tab: PreferencesTabRoutes.Notifications,
              })
            }
          >
            Notifications
          </SideNavItem>
          <SideNavItem
            href={getPreferencesRoute(PreferencesTabRoutes.CLI)}
            isCurrent={tab === PreferencesTabRoutes.CLI}
            onClick={() =>
              sendEvent({
                name: "Changed tab",
                tab: PreferencesTabRoutes.CLI,
              })
            }
          >
            CLI & API
          </SideNavItem>
          <SideNavItem
            href={getPreferencesRoute(PreferencesTabRoutes.PublicKeys)}
            isCurrent={tab === PreferencesTabRoutes.PublicKeys}
            onClick={() =>
              sendEvent({
                name: "Changed tab",
                tab: PreferencesTabRoutes.PublicKeys,
              })
            }
          >
            Public Keys
          </SideNavItem>
          <SideNavItem
            href={getPreferencesRoute(PreferencesTabRoutes.UISettings)}
            isCurrent={tab === PreferencesTabRoutes.UISettings}
            onClick={() =>
              sendEvent({
                name: "Changed tab",
                tab: PreferencesTabRoutes.UISettings,
              })
            }
          >
            UI Settings
          </SideNavItem>
          {/* TODO: DEVPROD-33674 - Restore SageBotSettings tab when GitHub OAuth credentials are implemented
          <SideNavItem
            isCurrent={tab === PreferencesTabRoutes.SageBotSettings}
            onClick={() =>
              sendEvent({
                name: "Changed tab",
                tab: PreferencesTabRoutes.SageBotSettings,
              })
            }
            href={getPreferencesRoute(PreferencesTabRoutes.SageBotSettings)}
          >
            Sage Bot Settings
          </SideNavItem>
          */}
        </SideNavSection>
      </ViaSideNav>
      <SideNavPageContent>
        <PreferencesTabs />
      </SideNavPageContent>
    </SideNavPageWrapper>
  );
};

export default Preferences;
