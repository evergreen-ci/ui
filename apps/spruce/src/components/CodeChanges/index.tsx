import { useQuery } from "@apollo/client/react";
import { LinkButton } from "@via-ds/components/button";
import { Callout, CalloutVariant } from "@via-ds/components/callout";
import { Skeleton } from "@via-ds/components/skeleton";
import { Body } from "@via-ds/components/typography";
import { useVersionAnalytics } from "analytics";
import { getVersionDiffRoute } from "constants/routes";
import {
  CodeChangesQuery,
  CodeChangesQueryVariables,
} from "gql/generated/types";
import { CODE_CHANGES } from "gql/queries";
import { DiffStat } from "./DiffStat";
import styles from "./index.module.css";
import { Table } from "./Table";

interface CodeChangesProps {
  isMergeQueuePatch?: boolean;
  patchId: string;
}
export const CodeChanges: React.FC<CodeChangesProps> = ({
  isMergeQueuePatch = false,
  patchId,
}) => {
  const { sendEvent } = useVersionAnalytics(patchId);
  const { data, error, loading } = useQuery<
    CodeChangesQuery,
    CodeChangesQueryVariables
  >(CODE_CHANGES, {
    variables: { id: patchId },
  });
  const { moduleCodeChanges } = data?.patch ?? {};

  if (loading) {
    return (
      <>
        <Skeleton isLoading>
          <div className={styles.titleContainer}>
            <Body>Changes on branch:</Body>
            <DiffStat additions={0} deletions={0} />
          </div>
        </Skeleton>
        <Table fileDiffs={[]} loading moduleIndex={0} patchId={patchId} />
      </>
    );
  }
  if (error) {
    return <div id="patch-error">{error.message}</div>;
  }

  if (!moduleCodeChanges?.length) {
    return (
      <Body data-testid="no-code-changes">
        No code changes were applied, or the code changes are too large to
        display.
      </Body>
    );
  }

  return (
    <div data-testid="code-changes">
      {moduleCodeChanges?.map((modCodeChange, index) => {
        const { branchName, fileDiffs, rawLink } = modCodeChange;

        const exceedsFileLimit = fileDiffs.length > 300;
        const disableDiffLinks = isMergeQueuePatch || exceedsFileLimit;

        const additions = fileDiffs.reduce(
          (total, diff) => total + diff.additions,
          0,
        );
        const deletions = fileDiffs.reduce(
          (total, diff) => total + diff.deletions,
          0,
        );

        const codeChanges = (
          <Table
            disableDiffLinks={disableDiffLinks}
            fileDiffs={fileDiffs}
            moduleIndex={index}
            patchId={patchId}
          />
        );

        return (
          <div key={branchName}>
            {disableDiffLinks && (
              <Callout variant={CalloutVariant.Important}>
                Diff links are disabled since diffs cannot be displayed{" "}
                {isMergeQueuePatch
                  ? "for merge queue patches"
                  : "if more than 300 files were modified"}
                .
              </Callout>
            )}
            <div className={styles.titleContainer}>
              <Body>Changes on {branchName}:</Body>
              {!disableDiffLinks && (
                <>
                  <LinkButton
                    data-testid="html-diff-btn"
                    href={getVersionDiffRoute(patchId, index)}
                    onPress={() =>
                      sendEvent({
                        name: "Clicked code changes diff link",
                        "diff.type": "patch",
                        "diff.format": "html",
                      })
                    }
                    size="small"
                  >
                    HTML
                  </LinkButton>
                  <LinkButton
                    data-testid="raw-diff-btn"
                    href={rawLink}
                    onPress={() =>
                      sendEvent({
                        name: "Clicked code changes diff link",
                        "diff.type": "patch",
                        "diff.format": "raw",
                      })
                    }
                    size="small"
                  >
                    Raw
                  </LinkButton>
                </>
              )}
              <DiffStat additions={additions} deletions={deletions} />
            </div>
            {codeChanges}
          </div>
        );
      })}
    </div>
  );
};
