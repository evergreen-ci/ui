import { Disclaimer, Link } from "@via-ds/components/typography";
import { useVersionAnalytics } from "analytics";
import { CopyableID } from "components/CopyableID";
import { GithubCommitLink } from "components/GithubCommitLink";
import {
  MetadataItem,
  MetadataSection,
  ProjectMetadata,
} from "components/MetadataCard";
import { RevisionLink } from "components/RevisionLink";
import { getGithubMergeQueueUrl } from "constants/externalResources";
import { Requester } from "constants/requesters";
import { getUserPatchesRoute, getVersionRoute } from "constants/routes";
import { Version } from "pages/version/Metadata/types";
import { getDisplayRevision } from "utils/string";
import BaseCommitMetadata from "./BaseCommitMetadata";
import IncludedLocalModules from "./IncludedLocalModules";
import ManifestBlob from "./ManifestBlob";

interface GeneralSectionProps {
  version: Version;
}

export const GeneralSection: React.FC<GeneralSectionProps> = ({ version }) => {
  const {
    baseVersion,
    gitTags,
    id,
    isPatch,
    manifest,
    patch,
    previousVersion,
    projectMetadata,
    requester,
    revision,
    user,
  } = version;
  const { sendEvent } = useVersionAnalytics(id);
  const { githubPatchData, includedLocalModules } = patch || {};
  const { headHash, prNumber } = githubPatchData || {};

  const { branch, owner, repo } = projectMetadata || {};

  const isGithubMergePatch = requester === Requester.GitHubMergeQueue;
  const isGitHubPullRequest = requester === Requester.GitHubPR;

  const hasOwnerAndRepo = !!owner && !!repo;
  const hasCommitLink = !isPatch && hasOwnerAndRepo && !!revision;
  const hasPRCommitLink =
    isGitHubPullRequest && hasOwnerAndRepo && !!headHash && !!prNumber;

  return (
    <MetadataSection>
      <CopyableID textToCopy={id} tooltipLabel="Copy version ID" />

      <MetadataItem label="Submitted by">
        <Link
          data-testid="user-patches-link"
          href={getUserPatchesRoute(user.userId)}
          linkStyle="internal"
        >
          {user.userId}
        </Link>
      </MetadataItem>
      {isPatch && baseVersion ? (
        <BaseCommitMetadata
          baseVersionId={baseVersion.id}
          isGithubMergePatch={isGithubMergePatch}
          onClick={() =>
            sendEvent({ name: "Clicked metadata base commit link" })
          }
          revision={revision}
        />
      ) : (
        <MetadataItem label="Previous version">
          <RevisionLink
            data-testid="version-previous-commit"
            onClick={() =>
              sendEvent({ name: "Clicked metadata previous version link" })
            }
            revision={
              previousVersion ? getDisplayRevision(previousVersion) : ""
            }
            to={getVersionRoute(previousVersion?.id || "")}
          />
        </MetadataItem>
      )}

      {projectMetadata && (
        <ProjectMetadata
          handleClick={() =>
            sendEvent({ name: "Clicked metadata waterfall link" })
          }
          {...projectMetadata}
        />
      )}

      {hasCommitLink && (
        <MetadataItem>
          <GithubCommitLink
            data-testid="version-github-commit"
            onClick={() =>
              sendEvent({ name: "Clicked metadata github commit link" })
            }
            owner={owner}
            repo={repo}
            revision={revision}
          />
        </MetadataItem>
      )}
      {hasPRCommitLink && (
        <MetadataItem>
          <GithubCommitLink
            data-testid="github-pr-commit"
            onClick={() =>
              sendEvent({ name: "Clicked metadata github commit link" })
            }
            owner={owner}
            prNumber={prNumber}
            repo={repo}
            revision={headHash}
          />
        </MetadataItem>
      )}
      {isGithubMergePatch && hasOwnerAndRepo && branch && (
        <MetadataItem>
          <Link
            data-testid="github-merge-queue-link"
            href={getGithubMergeQueueUrl(owner, repo, branch)}
            linkStyle="external"
          >
            GitHub Merge Queue
          </Link>
        </MetadataItem>
      )}
      {manifest && <ManifestBlob manifest={manifest} />}
      {includedLocalModules && includedLocalModules.length > 0 && (
        <IncludedLocalModules includedLocalModules={includedLocalModules} />
      )}
      {gitTags && (
        <MetadataItem>
          {gitTags.map((g) => (
            <Disclaimer key={g.tag}>
              Tag {g.tag} pushed by {g.pusher}
            </Disclaimer>
          ))}
        </MetadataItem>
      )}
    </MetadataSection>
  );
};
