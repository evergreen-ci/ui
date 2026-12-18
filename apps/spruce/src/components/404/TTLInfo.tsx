import { Body, H4, Link } from "@via-ds/components/typography";
import { dataRetentionDocumentationUrl } from "constants/externalResources";
import styles from "./TTLInfo.module.css";

export const TTLInfo = ({ children }: React.PropsWithChildren) => (
  <>
    <div className={styles.speechBubble}>
      <H4>Looking for something?</H4>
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
