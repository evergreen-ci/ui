import { skipToken, useQuery } from "@apollo/client/react";
import {
  SideNavItem,
  SideNavSection,
  SideNavSectionHeader,
} from "@via-ds/components/side-nav";
import { Text } from "@via-ds/components/typography";
import ArrowRight from "@via-ds/icons/ArrowRight";
import LinkIcon from "@via-ds/icons/Link";
import { Navigate, useParams } from "react-router-dom";
import { useErrorToast } from "@evg-ui/lib/hooks";
import { usePageTitle } from "@evg-ui/lib/hooks/usePageTitle";
import { useDistroSettingsAnalytics } from "analytics";
import {
  SettingsPageContent,
  SideNavPageWrapper,
  ViaSideNav,
} from "components/styles";
import {
  DistroSettingsTabRoutes,
  ImageTabRoutes,
  getDistroSettingsRoute,
  getImageRoute,
  getTaskQueueRoute,
  slugs,
} from "constants/routes";
import { DistroQuery, DistroQueryVariables } from "gql/generated/types";
import { DISTRO } from "gql/queries";
import { DistroSettingsProvider } from "./Context";
import { DistroSelect } from "./DistroSelect";
import { getTabTitle } from "./getTabTitle";
import styles from "./index.module.css";
import { NewDistroButton } from "./NewDistro/NewDistroButton";
import { DistroSettingsTabs } from "./Tabs";

const DistroSettings: React.FC = () => {
  usePageTitle("Distro Settings");
  const { sendEvent } = useDistroSettingsAnalytics();
  const { [slugs.distroId]: distroId, [slugs.tab]: currentTab } = useParams<{
    [slugs.distroId]: string;
    [slugs.tab]: DistroSettingsTabRoutes;
  }>();

  const { data, error, loading } = useQuery<DistroQuery, DistroQueryVariables>(
    DISTRO,
    distroId
      ? {
          variables: { distroId },
        }
      : skipToken,
  );
  useErrorToast(error, `There was an error loading the distro ${distroId}`);

  // @ts-expect-error: FIXME. This comment was added by an automated script.
  if (!Object.values(DistroSettingsTabRoutes).includes(currentTab)) {
    return (
      <Navigate
        replace
        // @ts-expect-error: FIXME. This comment was added by an automated script.
        to={getDistroSettingsRoute(distroId, DistroSettingsTabRoutes.General)}
      />
    );
  }

  const imageId = data?.distro?.imageId ?? "";

  return (
    <DistroSettingsProvider key={distroId}>
      <SideNavPageWrapper>
        <ViaSideNav
          aria-label="Distro Settings"
          header={
            <div className={styles.buttonsContainer}>
              {/* @ts-expect-error: FIXME. This comment was added by an automated script. */}
              <DistroSelect selectedDistro={distroId} />
              <NewDistroButton />
            </div>
          }
          width={250}
        >
          {Object.values(DistroSettingsTabRoutes)
            .filter((v) => v !== DistroSettingsTabRoutes.SingleTaskDistros)
            .map((tab) => (
              <SideNavItem
                key={tab}
                href={getDistroSettingsRoute(distroId ?? "", tab)}
                isCurrent={tab === currentTab}
              >
                {getTabTitle(tab).title}
              </SideNavItem>
            ))}
          <SideNavSection id="resources" isCollapsible={false}>
            <SideNavSectionHeader>
              <LinkIcon role="presentation" />
              <Text>Resources</Text>
            </SideNavSectionHeader>
            <SideNavItem
              href={getDistroSettingsRoute(
                distroId ?? "",
                DistroSettingsTabRoutes.SingleTaskDistros,
              )}
              isCurrent={
                DistroSettingsTabRoutes.SingleTaskDistros === currentTab
              }
            >
              {getTabTitle(DistroSettingsTabRoutes.SingleTaskDistros).title}
            </SideNavItem>
            <SideNavItem
              // @ts-expect-error: FIXME. This comment was added by an automated script.
              href={getTaskQueueRoute(distroId)}
              // TODO(UXE-1832): switch to onPress once Via stops forwarding it to the row, see https://jira.mongodb.org/browse/UXE-1832
              onClick={() =>
                sendEvent({ name: "Clicked link", link: "Task Queue" })
              }
            >
              <Text className={styles.resourceLink}>
                Task Queue
                <ArrowRight role="presentation" />
              </Text>
            </SideNavItem>
            {imageId && (
              <SideNavItem
                href={getImageRoute(imageId, ImageTabRoutes.BuildInformation)}
                onClick={() =>
                  sendEvent({
                    name: "Clicked link",
                    link: "Image Build Information",
                  })
                }
              >
                <Text className={styles.resourceLink}>
                  Image Build Information
                  <ArrowRight role="presentation" />
                </Text>
              </SideNavItem>
            )}
            {imageId && (
              <SideNavItem
                href={getImageRoute(imageId, ImageTabRoutes.EventLog)}
                onClick={() =>
                  sendEvent({
                    name: "Clicked link",
                    link: "Image Event Log",
                  })
                }
              >
                <Text className={styles.resourceLink}>
                  Image Event Log
                  <ArrowRight role="presentation" />
                </Text>
              </SideNavItem>
            )}
          </SideNavSection>
        </ViaSideNav>
        <SettingsPageContent data-testid="distro-settings-page">
          {!loading && data?.distro && (
            <DistroSettingsTabs distro={data.distro} />
          )}
        </SettingsPageContent>
      </SideNavPageWrapper>
    </DistroSettingsProvider>
  );
};

export default DistroSettings;
