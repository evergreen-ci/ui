import { forwardRef } from "react";
import { Link, type LinkProps } from "@via-ds/components/typography";
import styles from "./Link.module.css";

interface ShortenedRouterLinkProps extends LinkProps {
  baseWidth?: number;
  responsiveBreakpoint?: number;
  title?: string;
}

export const ShortenedRouterLink = forwardRef<
  HTMLAnchorElement,
  ShortenedRouterLinkProps
>(({ baseWidth, children, responsiveBreakpoint, title, ...rest }, ref) => {
  let maxWidth = `${baseWidth ?? 200}px`;
  if (responsiveBreakpoint) {
    maxWidth =
      baseWidth !== undefined
        ? `max(${baseWidth}px, calc(100vw - ${responsiveBreakpoint - baseWidth}px))`
        : `calc(100vw - ${responsiveBreakpoint - 200}px)`;
  }
  return (
    <Link ref={ref} {...rest}>
      <span className={styles.shortened} style={{ maxWidth }} title={title}>
        {children}
      </span>
    </Link>
  );
});
ShortenedRouterLink.displayName = "ShortenedRouterLink";
