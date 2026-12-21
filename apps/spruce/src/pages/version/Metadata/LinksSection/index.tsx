import { Link } from "@via-ds/components/typography";
import { MetadataItem, MetadataSection } from "components/MetadataCard";
import { Version } from "pages/version/Metadata/types";

interface LinksSectionProps {
  version: Version;
}

export const LinksSection: React.FC<LinksSectionProps> = ({ version }) => {
  const { externalLinksForMetadata } = version;

  return (
    <MetadataSection title="External Links">
      {externalLinksForMetadata?.map(({ displayName, url }) => (
        <MetadataItem key={displayName}>
          <Link
            data-testid="external-link"
            href={url}
            linkStyle="internal"
            rel="noopener noreferrer"
            target="_blank"
          >
            {displayName}
          </Link>
        </MetadataItem>
      ))}
    </MetadataSection>
  );
};
