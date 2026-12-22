import { skipToken, useQuery } from "@apollo/client/react";
import {
  ProjectBuildBaronSettingsQuery,
  ProjectBuildBaronSettingsQueryVariables,
} from "gql/generated/types";
import { PROJECT_BUILD_BARON_SETTINGS } from "gql/queries";

interface UseProjectBuildBaronSettingsOptions {
  projectIdentifier?: string;
}

/**
 * Returns project-level Build Baron settings, or empty settings when the project is not available.
 * @param options - the options object
 * @param options.projectIdentifier - the identifier to fetch settings by
 * @returns the project's Build Baron settings, or empty defaults
 */
export const useProjectBuildBaronSettings = ({
  projectIdentifier,
}: UseProjectBuildBaronSettingsOptions) => {
  const { data } = useQuery<
    ProjectBuildBaronSettingsQuery,
    ProjectBuildBaronSettingsQueryVariables
  >(
    PROJECT_BUILD_BARON_SETTINGS,
    projectIdentifier ? { variables: { projectIdentifier } } : skipToken,
  );

  const settings = data?.project?.buildBaronSettings;

  return {
    ticketCreateProject: settings?.ticketCreateProject ?? "",
    ticketSearchProjects: settings?.ticketSearchProjects ?? [],
  } satisfies ProjectBuildBaronSettingsQuery["project"]["buildBaronSettings"];
};
