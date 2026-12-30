import { useQuery } from "@apollo/client/react";
import { LinkButton } from "@via-ds/components/button";
import { Card } from "@via-ds/components/card";
import { Skeleton } from "@via-ds/components/skeleton";
import {
  Body,
  Disclaimer,
  H4,
  InlineCode,
} from "@via-ds/components/typography";
import Accordion from "@evg-ui/lib/components/Accordion";
import { StyledLink } from "@evg-ui/lib/components/styles";
import { usePreferencesAnalytics } from "analytics";
import { SettingsCard } from "components/SettingsCard";
import { cliDocumentationUrl } from "constants/externalResources";
import {
  ClientBinary,
  ClientConfigQuery,
  ClientConfigQueryVariables,
} from "gql/generated/types";
import { CLIENT_CONFIG } from "gql/queries";
import styles from "./DownloadCard.module.css";

export const DownloadCard = () => {
  const { data, loading } = useQuery<
    ClientConfigQuery,
    ClientConfigQueryVariables
  >(CLIENT_CONFIG);

  if (loading) {
    return (
      <Skeleton isLoading>
        <SettingsCard>
          <H4>Command-Line Client</H4>
          <Body>Loading client binaries</Body>
          <Body>Loading client binaries</Body>
          <Body>Loading client binaries</Body>
        </SettingsCard>
      </Skeleton>
    );
  }
  // @ts-expect-error: FIXME. This comment was added by an automated script.
  const { clientConfig } = data;
  const { clientBinaries } = clientConfig || {};
  const topBinaries = clientBinaries.filter(filterBinaries);
  const otherBinaries = clientBinaries.filter(
    // @ts-expect-error: FIXME. This comment was added by an automated script.
    (binary) => !filterBinaries(binary),
  );

  return (
    <SettingsCard>
      <H4>Command-Line Client</H4>
      <Body className={styles.cardDescription}>
        View the{" "}
        <StyledLink href={cliDocumentationUrl}>documentation</StyledLink> or run{" "}
        <InlineCode>evergreen --help</InlineCode> or{" "}
        <InlineCode>evergreen [command] --help</InlineCode> for additional
        assistance.
      </Body>
      <div className={styles.cardGroup}>
        {/* @ts-expect-error: FIXME. This comment was added by an automated script. */}
        {topBinaries.map((binary) => (
          <CliDownloadBox
            key={`downloadBox_${binary.url}`}
            // @ts-expect-error: FIXME. This comment was added by an automated script.
            description={descriptions[binary.displayName]}
            link={binary.url}
            title={
              // @ts-expect-error: FIXME. This comment was added by an automated script.
              prettyDisplayNameTop[binary.displayName] || binary.displayName
            }
          />
        ))}
      </div>
      <Accordion title="Show More" toggledTitle="Show Less">
        <ExpandableLinkContents clientBinaries={otherBinaries} />
      </Accordion>
    </SettingsCard>
  );
};

interface CliDownloadBoxProps {
  title: string;
  link: string | null;
  description?: string;
}
const CliDownloadBox: React.FC<CliDownloadBoxProps> = ({
  description,
  link,
  title,
}) => {
  const { sendEvent } = usePreferencesAnalytics();
  return (
    <Card className={styles.cliDownloadCard} density="compact">
      <H4 elementType="h5">{title}</H4>
      {description && <Disclaimer>{description}</Disclaimer>}
      <LinkButton
        aria-label={`Download ${title}`}
        className={styles.cliDownloadButton}
        href={link ?? undefined}
        isDisabled={!link}
        onPress={() => {
          sendEvent({
            name: "Clicked CLI download link",
            "download.name": title,
          });
        }}
        size="small"
      >
        Download
      </LinkButton>
    </Card>
  );
};

interface ExpandableLinkContentsProps {
  clientBinaries: ClientBinary[];
}
const ExpandableLinkContents: React.FC<ExpandableLinkContentsProps> = ({
  clientBinaries,
}) => {
  const { sendEvent } = usePreferencesAnalytics();
  return (
    <div className={styles.linkContainer}>
      {clientBinaries.map((binary) => (
        <StyledLink
          key={`link_${binary.url}`}
          href={binary.url ?? ""}
          onClick={() => {
            sendEvent({
              name: "Clicked CLI download link",
              "download.name": binary.displayName || "",
            });
          }}
        >
          {binary.displayName}
        </StyledLink>
      ))}
    </div>
  );
};

const descriptions = {
  "OSX 64-bit": "Intel CPU",
  "OSX ARM 64-bit": "M1 CPU",
};
const prettyDisplayNameTop = {
  "OSX ARM 64-bit": "macOS ARM",
  "Windows 64-bit": "Windows",
  "Linux 64-bit": "Linux (64-bit)",
};

const filterBinaries = (binary: ClientBinary) =>
  // @ts-expect-error: FIXME. This comment was added by an automated script.
  /darwin_arm64\/|linux_amd64\/|windows_amd64\//.test(binary.url);
