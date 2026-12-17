import { CSSProperties } from "react";
import { AppLayoutProvider, useAppLayout } from "@via-ds/components/app-layout";
import {
  PrimarySideNav,
  SideNav,
  SideNavFooter,
  SideNavHeader,
  SideNavToggle,
} from "@via-ds/components/side-nav";
import styles from "./ViaSideNav.module.css";

interface ViaSideNavProps {
  "aria-label": string;
  children: React.ReactNode;
  header?: React.ReactNode;
  width?: number;
}

const Rail: React.FC<ViaSideNavProps> = ({
  "aria-label": ariaLabel,
  children,
  header,
  width,
}) => {
  const { isSideNavExpanded } = useAppLayout();
  const style = width
    ? ({ "--via-layout-sidenav-expanded-width": `${width}px` } as CSSProperties)
    : undefined;
  return (
    <div
      className={styles.rail}
      data-pinned={isSideNavExpanded || undefined}
      style={style}
    >
      <SideNav className={styles.nav}>
        <PrimarySideNav aria-label={ariaLabel} className={styles.tree}>
          {header && (
            <SideNavHeader className={styles.header}>{header}</SideNavHeader>
          )}
          {children}
          <SideNavFooter>
            <SideNavToggle />
          </SideNavFooter>
        </PrimarySideNav>
      </SideNav>
    </div>
  );
};

export const ViaSideNav: React.FC<ViaSideNavProps> = (props) => (
  <AppLayoutProvider>
    <Rail {...props} />
  </AppLayoutProvider>
);
