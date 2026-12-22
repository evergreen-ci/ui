import { Link } from "@via-ds/components/typography";
import { MetadataItem } from "components/MetadataCard";
import { Manifest } from "gql/generated/types";
import { omitTypename } from "utils/object";

interface Props {
  manifest: Manifest;
}

const ManifestBlob: React.FC<Props> = ({ manifest }) => {
  const cleanedManifest = omitTypename(manifest);
  const blob = new Blob([JSON.stringify(cleanedManifest, null, 3)], {
    type: "text/json",
  });
  return (
    <MetadataItem>
      <Link
        data-testid="manifest-link"
        href={URL.createObjectURL(blob)}
        linkStyle="internal"
        target="_blank"
      >
        Version Manifest
      </Link>
    </MetadataItem>
  );
};

export default ManifestBlob;
