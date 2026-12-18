import { Body, Subtitle } from "@leafygreen-ui/typography";
import { Link } from "@via-ds/components";
import { dataRetentionDocumentationUrl } from "constants/externalResources";
import styles from "./TTLInfo.module.css";

export const TTLInfo = ({ children }: React.PropsWithChildren) => (
  <>
    <div className={styles.speechBubble}>
      <Subtitle>Looking for something?</Subtitle>
      <Body>
        Versions and tasks expire after 365 days. More on Evergreen&rsquo;s data
        retention policy{" "}
        <Link
          href={dataRetentionDocumentationUrl}
          isStandalone={false}
          linkStyle="internal"
          rel="noopener noreferrer"
          target="_blank"
        >
          here
        </Link>
        .
      </Body>
    </div>
    {children}
  </>
);
