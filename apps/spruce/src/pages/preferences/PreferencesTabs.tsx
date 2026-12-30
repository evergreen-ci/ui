import { Body, H2 } from "@via-ds/components/typography";
import { Navigate, Route, Routes, useParams } from "react-router-dom";
import {
  PreferencesTabRoutes,
  getPreferencesRoute,
  slugs,
} from "constants/routes";
import styles from "./PreferencesTabs.module.css";
import { CliTab } from "./preferencesTabs/CliTab";
import { NotificationsTab } from "./preferencesTabs/NotificationsTab";
import { ProfileTab } from "./preferencesTabs/ProfileTab";
import { PublicKeysTab } from "./preferencesTabs/PublicKeysTab";
import { SageBotSettingsTab } from "./preferencesTabs/SageBotSettingsTab";
import { UISettingsTab } from "./preferencesTabs/UISettingsTab";

export const PreferencesTabs: React.FC = () => {
  // @ts-expect-error: FIXME. This comment was added by an automated script.
  const { [slugs.tab]: tab } = useParams<{
    [slugs.tab]: PreferencesTabRoutes | null;
  }>();

  // @ts-expect-error: FIXME. This comment was added by an automated script.
  const { subtitle, title } = getTitle(tab);
  return (
    <>
      <div className={styles.titleContainer}>
        <H2 data-testid="preferences-tab-title">{title}</H2>
        {subtitle && <Body className={styles.subtitle}>{subtitle}</Body>}
      </div>
      <Routes>
        <Route
          element={
            <main className={styles.container}>
              <ProfileTab />
            </main>
          }
          path={PreferencesTabRoutes.Profile}
        />
        <Route
          element={
            <main className={styles.wideContainer}>
              <NotificationsTab />
            </main>
          }
          path={PreferencesTabRoutes.Notifications}
        />
        <Route
          element={
            <main className={styles.container}>
              <CliTab />
            </main>
          }
          path={PreferencesTabRoutes.CLI}
        />
        <Route
          element={
            <main className={styles.container}>
              <UISettingsTab />
            </main>
          }
          path={PreferencesTabRoutes.UISettings}
        />
        <Route
          element={
            <main className={styles.container}>
              <PublicKeysTab />
            </main>
          }
          path={PreferencesTabRoutes.PublicKeys}
        />
        <Route
          element={
            <main className={styles.container}>
              <SageBotSettingsTab />
            </main>
          }
          path={PreferencesTabRoutes.SageBotSettings}
        />
        <Route
          element={
            <Navigate
              replace
              to={getPreferencesRoute(PreferencesTabRoutes.Profile)}
            />
          }
          path="*"
        />
      </Routes>
    </>
  );
};

const getTitle = (
  tab: PreferencesTabRoutes = PreferencesTabRoutes.Profile,
): { title: string; subtitle?: string } => {
  const defaultTitle = {
    title: "Profile",
  };
  return (
    {
      [PreferencesTabRoutes.Profile]: defaultTitle,
      [PreferencesTabRoutes.Notifications]: {
        title: "Notifications",
      },
      [PreferencesTabRoutes.CLI]: {
        title: "CLI & API",
      },
      [PreferencesTabRoutes.UISettings]: {
        title: "UI Settings",
      },
      [PreferencesTabRoutes.PublicKeys]: {
        title: "Manage Public Keys",
        subtitle: "These keys will be used to SSH into spawned hosts.",
      },
      [PreferencesTabRoutes.SageBotSettings]: {
        title: "Sage Bot Settings",
      },
    }[tab] ?? defaultTitle
  );
};
