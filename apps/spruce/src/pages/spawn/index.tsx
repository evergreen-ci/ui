import {
  SideNavItem,
  SideNavSection,
  SideNavSectionHeader,
} from "@via-ds/components/side-nav";
import { Text } from "@via-ds/components/typography";
import Cloud from "@via-ds/icons/Cloud";
import { Navigate, Route, Routes, useParams } from "react-router-dom";
import { useSpawnAnalytics } from "analytics";
import {
  SideNavPageContent,
  SideNavPageWrapper,
  ViaSideNav,
} from "components/styles";
import { SpawnTab, routes, slugs } from "constants/routes";
import { SpawnHost } from "./SpawnHost";
import { SpawnVolume } from "./SpawnVolume";

const Spawn: React.FC = () => {
  const { [slugs.tab]: tab } = useParams<{ [slugs.tab]: SpawnTab }>();
  const spawnAnalytics = useSpawnAnalytics();

  return (
    <SideNavPageWrapper>
      <ViaSideNav aria-label="Hosts & Volumes" width={184}>
        <SideNavSection id="hosts-and-volumes" isCollapsible={false}>
          <SideNavSectionHeader>
            <Cloud role="presentation" />
            <Text>Hosts & Volumes</Text>
          </SideNavSectionHeader>
          <SideNavItem
            href={routes.spawnHost}
            isCurrent={tab === SpawnTab.Host}
            // TODO(UXE-1832): switch to onPress once Via stops forwarding it to the row, see https://jira.mongodb.org/browse/UXE-1832
            onClick={() =>
              spawnAnalytics.sendEvent({
                name: "Changed tab",
                tab: SpawnTab.Host,
              })
            }
          >
            Hosts
          </SideNavItem>
          <SideNavItem
            href={routes.spawnVolume}
            isCurrent={tab === SpawnTab.Volume}
            onClick={() =>
              spawnAnalytics.sendEvent({
                name: "Changed tab",
                tab: SpawnTab.Volume,
              })
            }
          >
            Volumes
          </SideNavItem>
        </SideNavSection>
      </ViaSideNav>
      <SideNavPageContent>
        <Routes>
          <Route element={<SpawnHost />} path={SpawnTab.Host} />
          <Route element={<SpawnVolume />} path={SpawnTab.Volume} />
          <Route
            element={
              <Navigate replace to={`${routes.spawn}/${SpawnTab.Host}`} />
            }
            path="*"
          />
        </Routes>
      </SideNavPageContent>
    </SideNavPageWrapper>
  );
};

export default Spawn;
