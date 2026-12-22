import { useMemo, useRef } from "react";
import { useMutation } from "@apollo/client/react";
import { Button, TextField } from "@via-ds/components";
import { useNavigate } from "react-router-dom";
import { StyledRouterLink } from "@evg-ui/lib/components/styles";
import { useToastContext } from "@evg-ui/lib/context/toast";
import { usePatchAnalytics } from "analytics";
import { TaskSchedulingWarningBanner } from "components/Banners/TaskSchedulingWarningBanner";
import { CodeChanges } from "components/CodeChanges";
import MetadataCard, { MetadataItem } from "components/MetadataCard";
import { PageContent, PageLayout, PageSider } from "components/styles";
import { StyledTabs } from "components/styles/StyledTabs";
import { getProjectPatchesRoute, getVersionRoute } from "constants/routes";
import {
  ChildPatchAlias,
  ConfigurePatchQuery,
  PatchConfigure,
  PatchConfigureGeneratedTaskCountsQuery,
  ProjectBuildVariant,
  SchedulePatchMutation,
  SchedulePatchMutationVariables,
  VariantTasks,
} from "gql/generated/types";
import { SCHEDULE_PATCH } from "gql/mutations";
import { useDateFormat } from "hooks/useDateFormat";
import { sumActivatedTasksInVariantsTasks } from "utils/tasks/estimatedActivatedTasks";
import { ConfigureBuildVariants } from "./ConfigureBuildVariants";
import ConfigureTasks from "./ConfigureTasks";
import styles from "./index.module.css";
import { ParametersContent } from "./ParametersContent";
import useConfigurePatch from "./useConfigurePatch";
import { indexToTabMap, tabToIndexMap } from "./useConfigurePatch/constants";
import {
  AliasState,
  ChildPatchAliased,
  PatchTriggerAlias,
  VariantTasksState,
} from "./useConfigurePatch/types";

interface ConfigurePatchCoreProps {
  patch: ConfigurePatchQuery["patch"];
  generatedTaskCounts: PatchConfigureGeneratedTaskCountsQuery["patch"]["generatedTaskCounts"];
  loadingGeneratedTaskCounts: boolean;
}
const ConfigurePatchCore: React.FC<ConfigurePatchCoreProps> = ({
  generatedTaskCounts,
  loadingGeneratedTaskCounts,
  patch,
}) => {
  const navigate = useNavigate();
  const schedulingPatch = useRef(false);
  const dispatchToast = useToastContext();
  const getDateCopy = useDateFormat();

  const {
    activated,
    childPatchAliases,
    childPatches,
    createTime,
    githubPatchData,
    id,
    patchTriggerAliases,
    project,
    projectMetadata,
    user,
    variantsTasks,
    version,
  } = patch;
  const { variants = [] } = project || {};
  const projectID = projectMetadata?.id ?? "";
  const projectIdentifier = projectMetadata?.identifier;

  const childPatchesWithAliases: ChildPatchAliased[] =
    childPatches?.map((cp) => {
      const { alias = id } =
        childPatchAliases?.find(({ patchId }) => cp.id === patchId) || {};
      return { ...cp, alias };
    }) ?? [];

  const selectableAliases = useMemo(
    () => filterAliases(patchTriggerAliases, childPatchAliases || []),
    [patchTriggerAliases, childPatchAliases],
  );

  const initialPatch = useMemo(
    () => ({ ...patch, patchTriggerAliases: selectableAliases }),
    [patch, selectableAliases],
  );

  const {
    description,
    disableBuildVariantSelect,
    patchParams,
    selectedAliases,
    selectedBuildVariantTasks,
    selectedBuildVariants,
    selectedTab,
    setDescription,
    setPatchParams,
    setSelectedAliases,
    setSelectedBuildVariantTasks,
    setSelectedBuildVariants,
    setSelectedTab,
  } = useConfigurePatch(initialPatch);

  const { sendEvent } = usePatchAnalytics(id);

  const totalSelectedTaskCount = Object.values(
    selectedBuildVariantTasks,
  ).reduce(
    (count, taskObj) => count + Object.values(taskObj).filter((v) => v).length,
    0,
  );

  const aliasCount = Object.values(selectedAliases).reduce(
    (count, alias) => count + (alias ? 1 : 0),
    0,
  );

  const [schedulePatch, { loading: loadingScheduledPatch }] = useMutation<
    SchedulePatchMutation,
    SchedulePatchMutationVariables
  >(SCHEDULE_PATCH, {
    onCompleted(data) {
      const { schedulePatch: scheduledPatch } = data;
      const hasChildPatch = scheduledPatch.version?.childVersions?.length;
      dispatchToast.success(
        `Successfully scheduled the patch${hasChildPatch ? " and its child patches" : ""}`,
      );
      if (scheduledPatch.version) {
        navigate(getVersionRoute(scheduledPatch.version.id));
      }
    },
    refetchQueries: ["VersionTasks", "VersionTaskDurations"],
  });

  const cannotSchedule = totalSelectedTaskCount === 0 && aliasCount === 0;
  const schedulePending = loadingScheduledPatch || loadingGeneratedTaskCounts;

  const onPressSchedule = async (): Promise<void> => {
    if (cannotSchedule || schedulePending || schedulingPatch.current) {
      return;
    }

    const configurePatchParam: PatchConfigure = {
      description,
      variantsTasks: toGQLVariantTasksType(selectedBuildVariantTasks),
      parameters: patchParams,
      patchTriggerAliases: toGQLAliasType(selectedAliases),
    };
    schedulingPatch.current = true;
    try {
      const submission = schedulePatch({
        variables: { patchId: id, configure: configurePatchParam },
      });
      sendEvent({
        name: "Clicked schedule patch button",
        "task.scheduled_count": totalSelectedTaskCount,
        "aliases.scheduled_count": aliasCount,
      });
      await submission;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      dispatchToast.error(
        `There was an error scheduling this patch: ${message}`,
      );
    } finally {
      schedulingPatch.current = false;
    }
  };

  if (variants.length === 0) {
    return (
      // TODO: Full page error
      <PageLayout>
        <div data-testid="full-page-error">
          Something went wrong. This patch&apos;s project either has no variants
          or no tasks associated with it.{" "}
        </div>
      </PageLayout>
    );
  }

  const isUnauthorizedGHPatch = !version?.id && githubPatchData?.prNumber;

  const estimatedActivatedTasksCount = sumActivatedTasksInVariantsTasks(
    selectedBuildVariantTasks,
    generatedTaskCounts || [],
    initialPatch.variantsTasks,
  );

  return (
    <>
      <div className={styles.header}>
        <TextField
          className={styles.patchName}
          data-testid="patch-name-input"
          label="Patch Name"
          onChange={setDescription}
          value={description}
        />
        <div className={styles.buttons}>
          {activated && (
            <Button
              data-testid="cancel-button"
              onPress={() =>
                window.history.state?.idx > 0
                  ? navigate(-1)
                  : navigate(getVersionRoute(id))
              }
            >
              Cancel
            </Button>
          )}
          <Button
            data-testid="schedule-patch"
            isDisabled={cannotSchedule}
            isPending={schedulePending}
            onPress={onPressSchedule}
            variant="primary"
          >
            {isUnauthorizedGHPatch ? "Authorize & Schedule" : "Schedule"}
          </Button>
        </div>
      </div>
      {loadingGeneratedTaskCounts && (
        <div className={styles.estimateStatus} role="status">
          Still estimating total task count
        </div>
      )}
      <div className={styles.banner}>
        <TaskSchedulingWarningBanner
          totalTasks={estimatedActivatedTasksCount}
        />
      </div>
      <PageLayout className={styles.layout} hasSider>
        <PageSider className={styles.sider}>
          <MetadataCard title="Patch Metadata">
            <MetadataItem label="Submitted by">{user.userId}</MetadataItem>
            {createTime && (
              <MetadataItem label="Submitted at">
                {getDateCopy(createTime, { omitSeconds: true })}
              </MetadataItem>
            )}
            <MetadataItem label="Project">
              <StyledRouterLink
                to={getProjectPatchesRoute(projectIdentifier || projectID)}
              >
                {projectIdentifier || projectID}
              </StyledRouterLink>
            </MetadataItem>
          </MetadataCard>
          <ConfigureBuildVariants
            aliases={[
              ...getPatchTriggerAliasEntries(
                selectableAliases,
                selectedAliases,
              ),
              ...getChildPatchEntries(childPatchesWithAliases),
            ]}
            disabled={disableBuildVariantSelect}
            selectedBuildVariants={selectedBuildVariants}
            setSelectedBuildVariants={setSelectedBuildVariants}
            variants={getVariantEntries(variants, selectedBuildVariantTasks)}
          />
        </PageSider>
        <PageContent className={styles.content}>
          <StyledTabs
            aria-label="Configure Patch Tabs"
            onValueChange={(i: number) => setSelectedTab(indexToTabMap[i])}
            tabs={[
              {
                key: "configure-tab",
                name: "Configure",
                content: (
                  <ConfigureTasks
                    activated={activated}
                    activatedVariants={variantsTasks}
                    aliasCount={aliasCount}
                    childPatches={childPatchesWithAliases}
                    selectableAliases={selectableAliases}
                    selectedAliases={selectedAliases}
                    selectedBuildVariants={selectedBuildVariants}
                    selectedBuildVariantTasks={selectedBuildVariantTasks}
                    setSelectedAliases={setSelectedAliases}
                    setSelectedBuildVariantTasks={setSelectedBuildVariantTasks}
                    totalSelectedTaskCount={totalSelectedTaskCount}
                  />
                ),
              },
              {
                key: "changes-tab",
                name: "Changes",
                content: <CodeChanges patchId={id} />,
              },
              {
                key: "parameters-tab",
                name: "Parameters",
                content: (
                  <ParametersContent
                    patchActivated={activated}
                    patchParameters={patchParams}
                    setPatchParams={setPatchParams}
                  />
                ),
              },
            ]}
            value={tabToIndexMap[selectedTab]}
          />
        </PageContent>
      </PageLayout>
    </>
  );
};

const getVariantEntries = (
  variants: ProjectBuildVariant[],
  selectedBuildVariantTasks: VariantTasksState,
) =>
  variants.map(({ displayName, name }) => ({
    displayName,
    name,
    taskCount: selectedBuildVariantTasks[name]
      ? Object.values(selectedBuildVariantTasks[name]).filter((v) => v).length
      : 0,
  }));

const getPatchTriggerAliasEntries = (
  selectableAliases: PatchTriggerAlias[],
  selectedAliases: AliasState,
) => {
  if (!selectableAliases) {
    return [];
  }
  return selectableAliases.map(
    ({ alias, childProjectIdentifier, variantsTasks }) => ({
      displayName: `${alias} (${childProjectIdentifier})`,
      name: alias,
      taskCount: selectedAliases[alias]
        ? variantsTasks.reduce((count, { tasks }) => count + tasks.length, 0)
        : 0,
    }),
  );
};

const getChildPatchEntries = (childPatches: ChildPatchAliased[]) => {
  if (!childPatches) {
    return [];
  }
  return childPatches.map(({ alias, projectMetadata, variantsTasks }) => ({
    displayName: `${alias} (${projectMetadata?.identifier})`,
    name: alias,
    taskCount: variantsTasks.reduce((c, v) => c + v.tasks.length, 0),
  }));
};

const toGQLVariantTasksType = (
  selectedVariantTasks: VariantTasksState,
): VariantTasks[] =>
  Object.entries(selectedVariantTasks)
    .map(([variantName, tasksObj]) => {
      const tasksArr = Object.entries(tasksObj)
        .filter((entry) => entry[1])
        .map((entry) => entry[0]);
      return {
        variant: variantName,
        tasks: tasksArr,
        displayTasks: [],
      };
    })
    .filter(({ tasks }) => tasks.length);

const toGQLAliasType = (selectedAliases: AliasState) =>
  Object.entries(selectedAliases)
    .filter(([, isSelected]) => isSelected)
    .map(([alias]) => alias);

// Remove all patch trigger aliases that have already been invoked as child patches via CLI
const filterAliases = (
  patchTriggerAliases: PatchTriggerAlias[],
  childPatchAliases: ChildPatchAlias[],
): PatchTriggerAlias[] => {
  const invokedAliases = new Set(childPatchAliases.map(({ alias }) => alias));
  return patchTriggerAliases.filter(({ alias }) => !invokedAliases.has(alias));
};

export default ConfigurePatchCore;
