import { Link } from "@via-ds/components/typography";
import { useQueryParam } from "@evg-ui/lib/hooks";
import { TaskStatusUmbrella } from "@evg-ui/lib/types/task";
import { arraySymmetricDifference } from "@evg-ui/lib/utils/array";
import { useVersionAnalytics } from "analytics";
import { GroupedTaskStatusBadge } from "components/GroupedTaskStatusBadge";
import { getVersionRoute } from "constants/routes";
import { mapUmbrellaStatusToQueryParam } from "constants/task";
import { StatusCount } from "gql/generated/types";
import { PatchTasksQueryParams } from "types/task";
import { statuses, string } from "utils";
import styles from "./index.module.css";

const { groupStatusesByUmbrellaStatus } = statuses;
const { applyStrictRegex } = string;

interface VariantTaskGroupProps {
  displayName: string;
  statusCounts: StatusCount[];
  variant: string;
  versionId: string;
}
const VariantTaskGroup: React.FC<VariantTaskGroupProps> = ({
  displayName,
  statusCounts,
  variant,
  versionId,
}) => {
  const { sendEvent } = useVersionAnalytics(versionId);

  const [variantSearch] = useQueryParam<string | null>(
    PatchTasksQueryParams.Variant,
    // @ts-expect-error: FIXME. This comment was added by an automated script.
    undefined,
  );
  const [sorts] = useQueryParam(PatchTasksQueryParams.Sorts, undefined);
  const [statusSearch] = useQueryParam<string[] | null>(
    PatchTasksQueryParams.Statuses,
    [],
  );
  // @ts-expect-error: FIXME. This comment was added by an automated script.
  const hasStatusFilter = statusSearch.length > 0;
  const hasVariantFilter = variantSearch !== undefined;

  const isVariantSelected = variantSearch === applyStrictRegex(variant);

  const { stats } = groupStatusesByUmbrellaStatus(statusCounts ?? []);

  const versionRouteParams = {
    sorts,
    page: 0,
  };

  return (
    <div data-testid="patch-build-variant">
      <Link
        className={styles.buildVariantLink}
        data-testid="build-variant-display-name"
        href={getVersionRoute(versionId, {
          ...versionRouteParams,
          variant: isVariantSelected ? undefined : applyStrictRegex(variant),
        })}
        onPress={() =>
          sendEvent({
            name: "Filtered by build variant group",
          })
        }
      >
        {displayName}
      </Link>

      <div className={styles.taskBadgeContainer}>
        {stats.map(
          ({ count, statusCounts: groupedStatusCounts, umbrellaStatus }) => {
            const hasStatusFilterForUmbrellaStatus = isUmbrellaStatusSet(
              umbrellaStatus,
              // @ts-expect-error: FIXME. This comment was added by an automated script.
              statusSearch,
            );
            // A badge is active if the variant is selected and the status is selected
            // or if the variant is selected and there are no status filters
            // or if there are no variant filters
            const isBadgeActive =
              (isVariantSelected && hasStatusFilterForUmbrellaStatus) ||
              (isVariantSelected && !hasStatusFilter) ||
              !hasVariantFilter;
            const shouldLinkToVariant = !(
              isBadgeActive && hasStatusFilterForUmbrellaStatus
            );
            return (
              <GroupedTaskStatusBadge
                key={`${versionId}_${variant}_${umbrellaStatus}`}
                count={count}
                // If the badge is active it should reset the page.
                href={getVersionRoute(
                  versionId,
                  shouldLinkToVariant
                    ? {
                        ...versionRouteParams,
                        variant: applyStrictRegex(variant),
                        statuses: mapUmbrellaStatusToQueryParam[umbrellaStatus],
                      }
                    : { ...versionRouteParams },
                )}
                isActive={isBadgeActive}
                onClick={() => {
                  sendEvent({
                    name: "Filtered by build variant and task status group",
                    "filter.task_square_statuses":
                      Object.keys(groupedStatusCounts),
                  });
                }}
                status={umbrellaStatus}
                statusCounts={groupedStatusCounts}
              />
            );
          },
        )}
      </div>
    </div>
  );
};

const isUmbrellaStatusSet = (
  status: TaskStatusUmbrella,
  activeStatusSearch: string[],
) =>
  arraySymmetricDifference(
    mapUmbrellaStatusToQueryParam[status],
    activeStatusSearch,
  ).length === 0;

export default VariantTaskGroup;
