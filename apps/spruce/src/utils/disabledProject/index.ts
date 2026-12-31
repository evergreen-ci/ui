import { Requester } from "constants/requesters";
import { Project } from "gql/generated/types";

export const DISABLED_PROJECT_MESSAGE =
  "This project is disabled, so its tasks can't run.";

// Matches the backend: disabled hidden projects still run GitHub PR tasks. Omit
// the requester for mainline tasks.
export const isProjectDisabled = (
  project: Pick<Project, "enabled" | "hidden"> | null | undefined,
  requester?: string,
): boolean =>
  project?.enabled === false &&
  !(project.hidden && requester === Requester.GitHubPR);
