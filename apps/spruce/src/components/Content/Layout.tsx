import { useQuery } from "@apollo/client/react";
import { AppLayout } from "@via-ds/components/app-layout";
import { BottomPanelGroup } from "@via-ds/components/bottom-panel";
import {
  TableDetailsPanel,
  TableDetailsProvider,
} from "@via-ds/components/table";
import { Outlet, useMatch } from "react-router-dom";
import { FullPageLoad } from "@evg-ui/lib/components/FullPageLoad";
import { useAuthProviderContext } from "@evg-ui/lib/context/AuthProvider";
import { useAnalyticsAttributes } from "analytics";
import { Feedback } from "components/Feedback";
import { Header } from "components/Header";
import { TaskStatusIconLegend } from "components/TaskStatusIconLegend";
import { routes, slugs } from "constants/routes";
import { UserQuery, UserQueryVariables } from "gql/generated/types";
import { USER } from "gql/queries";
import { WaterfallScrollToTop } from "pages/waterfall/ScrollToTop";
import { TaskTab } from "types/task";
import styles from "./Layout.module.css";

export const Layout: React.FC = () => {
  const { isAuthenticated } = useAuthProviderContext();
  // Only pages with a Table Details table render the bottom panel. The
  // provider stays app-wide because it has to wrap the page that registers
  // the table.
  const spawnMatch = useMatch(`${routes.spawn}/*`);
  const preferencesMatch = useMatch(`${routes.preferences}/*`);
  const taskMatch = useMatch(routes.task);
  const hasTableDetails =
    !!spawnMatch ||
    !!preferencesMatch ||
    taskMatch?.params[slugs.tab] === TaskTab.Files;

  // this top-level query is required for authentication to work
  // afterware is used at apollo link level to authenticate or deauthenticate user based on response to query
  // therefore this could be any query as long as it is top-level
  const { data } = useQuery<UserQuery, UserQueryVariables>(USER);
  useAnalyticsAttributes(data?.user?.userId ?? "");
  localStorage.setItem("userId", data?.user?.userId ?? "");

  if (!isAuthenticated) {
    return <FullPageLoad />;
  }

  return (
    <AppLayout className={styles.appLayout}>
      <TableDetailsProvider placement="bottom">
        <div className={styles.content} slot="content">
          <Header />
          <Outlet />
          <div className={styles.floatingContent}>
            <WaterfallScrollToTop />
            <TaskStatusIconLegend />
            <Feedback />
          </div>
        </div>
        {hasTableDetails && (
          <BottomPanelGroup aria-label="Details" slot="bottompanel">
            <TableDetailsPanel />
          </BottomPanelGroup>
        )}
      </TableDetailsProvider>
    </AppLayout>
  );
};
