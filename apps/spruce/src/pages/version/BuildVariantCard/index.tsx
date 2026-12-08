import { useQuery } from "@apollo/client/react";
import Cookies from "js-cookie";
import { useQueryParam } from "@evg-ui/lib/hooks";
import MetadataCard from "components/MetadataCard";
import { INCLUDE_NEVER_ACTIVATED_TASKS } from "constants/cookies";
import { DEFAULT_POLL_INTERVAL } from "constants/index";
import {
  BuildVariantStatsQuery,
  BuildVariantStatsQueryVariables,
} from "gql/generated/types";
import { BUILD_VARIANTS_STATS } from "gql/queries";
import { usePolling } from "hooks";
import { PatchTasksQueryParams } from "types/task";
import styles from "./index.module.css";
import VariantTaskGroup from "./VariantTaskGroup";

interface BuildVariantCardProps {
  versionId: string;
}
const BuildVariantCard: React.FC<BuildVariantCardProps> = ({ versionId }) => {
  const [includeNeverActivatedTasks] = useQueryParam<boolean | undefined>(
    PatchTasksQueryParams.IncludeNeverActivatedTasks,
    Cookies.get(INCLUDE_NEVER_ACTIVATED_TASKS) === "true",
  );
  const { data, error, loading, refetch, startPolling, stopPolling } = useQuery<
    BuildVariantStatsQuery,
    BuildVariantStatsQueryVariables
  >(BUILD_VARIANTS_STATS, {
    fetchPolicy: "cache-and-network",
    variables: {
      id: versionId,
      includeNeverActivatedTasks,
    },
    pollInterval: DEFAULT_POLL_INTERVAL,
  });
  usePolling<BuildVariantStatsQuery, BuildVariantStatsQueryVariables>({
    startPolling,
    stopPolling,
    refetch,
  });
  const { version } = data || {};

  return (
    <MetadataCard
      className={styles.stickyCard}
      data-testid="build-variants"
      error={error}
      loading={loading && !data}
      title="Build Variants"
    >
      {version?.buildVariantStats?.map(
        ({ displayName, statusCounts, variant }) => (
          <VariantTaskGroup
            key={`buildVariant_${displayName}_${variant}`}
            displayName={displayName}
            statusCounts={statusCounts}
            variant={variant}
            versionId={versionId}
          />
        ),
      )}
    </MetadataCard>
  );
};

export default BuildVariantCard;
