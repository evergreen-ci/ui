import { InlineDefinition } from "@via-ds/components/inline-definition";
import { Tooltip } from "@via-ds/components/tooltip";
import { Body, ViaTextContext } from "@via-ds/components/typography";
import { shortenGithash } from "@evg-ui/lib/utils/string";
import { RevisionLink } from "components/RevisionLink";
import { getVersionRoute } from "constants/routes";
import { VersionTriggerInfoFragment } from "gql/generated/types";
import { useDateFormat } from "hooks";
import styles from "./BasedOnVersion.module.css";
import { CommitDescription } from "./CommitDescription";

type UpstreamProjectBaseVersion = NonNullable<
  VersionTriggerInfoFragment["upstreamProject"]
>["baseVersion"];

interface BasedOnVersionProps {
  onClick?: () => void;
  baseVersion: UpstreamProjectBaseVersion;
  showRepo?: boolean;
  showSeparator?: boolean;
}

export const BasedOnVersion: React.FC<BasedOnVersionProps> = ({
  baseVersion: basedOnVersion,
  onClick,
  showRepo = false,
  showSeparator = false,
}) => {
  const getDateCopy = useDateFormat();

  if (!basedOnVersion) {
    return null;
  }

  const { createTime, id, message, projectMetadata, revision, user } =
    basedOnVersion;

  return (
    <>
      {showSeparator && <span aria-hidden>&middot;</span>}
      <Body
        className={styles.basedOn}
        data-testid="based-on-version"
        elementType="div"
      >
        <span>Based on</span>
        {showRepo && projectMetadata && (
          <span>
            {projectMetadata.owner}/{projectMetadata.repo}
          </span>
        )}
        <InlineDefinition>
          {/* TODO(UXE-1638): Drop once Via InlineDefinition stops passing trigger props to Text nested in a Link term. */}
          <ViaTextContext.Provider value={null}>
            <RevisionLink
              onClick={onClick}
              revision={revision}
              to={getVersionRoute(id)}
            />
          </ViaTextContext.Provider>
          <Tooltip data-testid="based-on-version-tooltip">
            <strong className={styles.definitionHeader}>
              {shortenGithash(revision)} &middot;{" "}
              {getDateCopy(new Date(createTime), { omitSeconds: true })}
            </strong>
            <CommitDescription
              author={user.displayName ?? user.id}
              className={styles.definitionDescription}
              inline
              message={message}
            />
          </Tooltip>
        </InlineDefinition>
      </Body>
    </>
  );
};
