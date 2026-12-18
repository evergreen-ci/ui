import { Chip, ChipGroup, TruncationLocation } from "@via-ds/components/chip";
import MetadataCard, { MetadataCardTitle } from "components/MetadataCard";
import { Divider } from "components/styles/Divider";
import styles from "./TagsMetadata.module.css";

interface TagsMetadataProps {
  tags?: string[];
  failureMetadataTags?: string[];
}
const TagsMetadata: React.FC<TagsMetadataProps> = ({
  failureMetadataTags = [],
  tags = [],
}) => {
  const hasTags = tags.length > 0;
  const hasFailureMetadataTags = failureMetadataTags.length > 0;

  if (!hasTags && !hasFailureMetadataTags) {
    return null;
  }

  return (
    <MetadataCard>
      {hasTags && (
        <div>
          <MetadataCardTitle>Tags</MetadataCardTitle>
          <Divider />
          <ChipGroup aria-label="Tags" className={styles.tagsContainer}>
            {tags.map((t) => (
              <Chip
                key={`tag-${t}`}
                chipCharacterLimit={30}
                chipTruncationLocation={TruncationLocation.End}
                id={t}
              >
                {t}
              </Chip>
            ))}
          </ChipGroup>
        </div>
      )}

      {hasFailureMetadataTags && (
        <div>
          <MetadataCardTitle>Failure Metadata Tags</MetadataCardTitle>
          <Divider />
          <ChipGroup
            aria-label="Failure metadata tags"
            className={styles.tagsContainer}
          >
            {failureMetadataTags.map((t) => (
              <Chip
                key={`failure-tag-${t}`}
                chipCharacterLimit={30}
                chipTruncationLocation={TruncationLocation.End}
                id={t}
              >
                {t}
              </Chip>
            ))}
          </ChipGroup>
        </div>
      )}
    </MetadataCard>
  );
};

export default TagsMetadata;
