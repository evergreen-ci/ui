import {
  Banner,
  BannerVariant,
  Link,
  LinkStyle,
  Text,
} from "@via-ds/components";
import { ignoredFilesDocumentationUrl } from "constants/externalResources";
import styles from "./index.module.css";

export const IgnoredBanner: React.FC = () => (
  <div className={styles.bannerContainer} data-testid="ignored-banner">
    <Banner variant={BannerVariant.Info}>
      <Text>
        This revision will not be automatically scheduled, because only{" "}
        <Link
          href={ignoredFilesDocumentationUrl}
          isStandalone={false}
          linkStyle={LinkStyle.Internal}
          rel="noopener noreferrer"
          target="_blank"
        >
          ignored files
        </Link>{" "}
        are changed. It may still be scheduled manually, or on failure stepback.
      </Text>
    </Banner>
  </div>
);
