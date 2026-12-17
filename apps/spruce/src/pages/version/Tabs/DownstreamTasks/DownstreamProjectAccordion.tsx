import { useReducer } from "react";
import { useQuery } from "@apollo/client/react";
import {
  Disclosure,
  DisclosureHeader,
  DisclosurePanel,
  DisclosureTrigger,
} from "@via-ds/components/disclosure";
import { PatchStatusBadge } from "components/PatchStatusBadge";
import { RevisionLink } from "components/RevisionLink";
import { getVersionRoute } from "constants/routes";
import {
  Parameter,
  SortDirection,
  SortOrder,
  TaskSortCategory,
  VersionTasksQuery,
  VersionTasksQueryVariables,
} from "gql/generated/types";
import { VERSION_TASKS } from "gql/queries";
import { usePolling } from "hooks";
import { ParametersModal } from "pages/version/ParametersModal";
import { PatchStatus } from "types/patch";
import styles from "./DownstreamProjectAccordion.module.css";
import DownstreamTasksTable from "./DownstreamTasksTable";
import { reducer } from "./state";

const defaultSorts: SortOrder[] = [
  {
    Key: TaskSortCategory.Status,
    Direction: SortDirection.Asc,
  },
  {
    Key: TaskSortCategory.BaseStatus,
    Direction: SortDirection.Desc,
  },
];

interface DownstreamProjectAccordionProps {
  baseVersionID: string;
  githash: string;
  projectName: string;
  status: string;
  taskCount: number;
  childPatchId: string;
  parameters: Parameter[];
}

export const DownstreamProjectAccordion: React.FC<
  DownstreamProjectAccordionProps
> = ({
  baseVersionID,
  childPatchId,
  githash,
  parameters,
  projectName,
  status,
  taskCount,
}) => {
  const [state, dispatch] = useReducer(reducer, {
    baseStatuses: [],
    limit: 10,
    page: 0,
    statuses: [],
    taskName: "",
    variant: "",
    sorts: defaultSorts,
  });

  const { baseStatuses, limit, page, sorts, statuses, taskName, variant } =
    state;

  const { data, refetch, startPolling, stopPolling } = useQuery<
    VersionTasksQuery,
    VersionTasksQueryVariables
  >(VERSION_TASKS, {
    variables: {
      versionId: childPatchId,
      taskFilterOptions: {
        baseStatuses,
        limit,
        page,
        sorts,
        statuses,
        taskName,
        variant,
      },
    },
    fetchPolicy: "cache-and-network",
  });
  usePolling<VersionTasksQuery, VersionTasksQueryVariables>({
    startPolling,
    stopPolling,
    refetch,
  });

  const showSkeleton = !data;
  const { version } = data || {};
  const { isPatch, tasks } = version || {};
  const { count = 0, data: tasksData = [] } = tasks || {};

  return (
    <Disclosure
      className={styles.project}
      data-testid="project-accordion"
      defaultExpanded={status === PatchStatus.Failed}
    >
      <DisclosureHeader>
        <DisclosureTrigger>
          <span className={styles.title}>
            <span data-testid="project-title">{projectName}</span>
            <PatchStatusBadge status={status} />
          </span>
        </DisclosureTrigger>
      </DisclosureHeader>
      <DownstreamMetadata
        baseVersionID={baseVersionID}
        githash={githash}
        parameters={parameters}
      />
      <DisclosurePanel>
        <DownstreamTasksTable
          childPatchId={childPatchId}
          count={count}
          dispatch={dispatch}
          isPatch={isPatch}
          limit={limit}
          loading={showSkeleton}
          page={page}
          taskCount={taskCount}
          tasks={tasksData}
        />
      </DisclosurePanel>
    </Disclosure>
  );
};

interface DownstreamMetadataProps {
  baseVersionID: string;
  githash: string;
  parameters: Parameter[];
}
const DownstreamMetadata: React.FC<DownstreamMetadataProps> = ({
  baseVersionID,
  githash,
  parameters,
}) => (
  <div className={styles.metadata}>
    <span>
      Base commit:{" "}
      <RevisionLink
        data-testid="downstream-base-commit"
        revision={githash}
        to={getVersionRoute(baseVersionID)}
      />
    </span>
    <ParametersModal parameters={parameters} />
  </div>
);
