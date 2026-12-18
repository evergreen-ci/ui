import { CSSProperties, useState } from "react";
import { AppLayoutProvider } from "@via-ds/components/app-layout";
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

export const ViaSideNav: React.FC<ViaSideNavProps> = ({
  "aria-label": ariaLabel,
  children,
  header,
  width,
}) => {
  const [isPinned, setIsPinned] = useState(true);
  const style = width
    ? ({ "--via-layout-sidenav-expanded-width": `${width}px` } as CSSProperties)
    : undefined;
  return (
    <AppLayoutProvider
      isSideNavPinned={isPinned}
      onSideNavPinnedChange={setIsPinned}
    >
      <div
        className={styles.rail}
        data-pinned={isPinned || undefined}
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
    </AppLayoutProvider>
  );
};
