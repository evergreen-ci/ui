import { ProjectSettingsTabRoutes } from "constants/routes";
import { type PatchTriggerAlias, ProjectInput } from "gql/generated/types";
import { FormToGqlFunction, GqlToFormFunction } from "../types";
import {
  ProjectType,
  alias as aliasUtils,
  canOverrideForProject,
} from "../utils";
import { MergeQueueFormState } from "./types";

const { AliasNames, sortAliases, transformAliases } = aliasUtils;

type Tab = ProjectSettingsTabRoutes.MergeQueue;

export const mergeProjectRepo = (
  projectData: MergeQueueFormState,
  repoData: MergeQueueFormState,
): MergeQueueFormState => {
  // Merge project and repo objects so that repo config can be displayed on project pages
  const {
    mergeQueue: { patchDefinitions, trunkEnabled },
  } = repoData;
  const mergedObject: MergeQueueFormState = projectData;
  mergedObject.mergeQueue.patchDefinitions.repoData = patchDefinitions;
  mergedObject.mergeQueue.repoTrunkEnabled = trunkEnabled;
  return mergedObject;
};

export const gqlToForm = ((data, options) => {
  if (!data) return null;

  const { aliases, projectRef } = data;
  const { commitQueue } = projectRef ?? {};
  const { mergeQueueAliases } = sortAliases(aliases ?? []);
  const githubMQTriggerAliases =
    projectRef?.githubMQTriggerAliases
      ?.map((aliasName) =>
        projectRef?.patchTriggerAliases?.find(
          ({ alias }) => alias === aliasName,
        ),
      )
      .filter((a): a is PatchTriggerAlias => !!a) ?? [];

  return {
    mergeQueue: {
      enabled: commitQueue?.enabled ?? false,
      trunkEnabled:
        commitQueue?.trunkEnabled ??
        // Allow attached projects to show repo fallback value
        (options?.projectType === ProjectType.AttachedProject ? null : false),
      patchDefinitions: {
        mergeQueueAliasesOverride: canOverrideForProject(
          options?.projectType,
          mergeQueueAliases,
        ),
        mergeQueueAliases,
      },
      githubMQTriggerAliases,
    },
  };
}) satisfies GqlToFormFunction<Tab>;

export const formToGql = ((
  {
    mergeQueue: { enabled, patchDefinitions, trunkEnabled },
  }: MergeQueueFormState,
  isRepo,
  id,
) => {
  const projectRef: ProjectInput = {
    id,
    commitQueue: {
      enabled,
      trunkEnabled,
    },
  };

  const mergeQueueAliases = transformAliases(
    patchDefinitions.mergeQueueAliases,
    patchDefinitions.mergeQueueAliasesOverride,
    AliasNames.MergeQueue,
  );

  return {
    ...(isRepo ? { repoId: id } : { projectId: id }),
    projectRef,
    aliases: mergeQueueAliases,
  };
}) satisfies FormToGqlFunction<Tab>;
