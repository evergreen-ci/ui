import { LogTypes } from "types/task";
import { getEvergreenUrl, getParsleyUrl } from "utils/environmentVariables";

export const wikiBaseUrl =
  "https://docs.devprod.prod.corp.mongodb.com/evergreen";

export const wikiUrl = `${wikiBaseUrl}/Home`;

const projectSettingsDocumentationUrl = `${wikiBaseUrl}/Project-Configuration`;
const hostsDocumentationUrl = `${wikiBaseUrl}/Hosts`;

export const projectConfigFilesDocumentationUrl = `${wikiBaseUrl}/Project-Configuration/Project-Configuration-Files`;

export const amazonEC2InstanceTypeDocumentationUrl =
  "https://aws.amazon.com/ec2/instance-types/";

export const hostUptimeDocumentationUrl = `${hostsDocumentationUrl}/Spawn-Hosts#unexpirable-host-sleep-schedules`;

export const hostMountVolumeDocumentationUrl = `${hostsDocumentationUrl}/Spawn-Hosts#mounting-additional-storage`;

export const taskSpawnHostDocumentationUrl = `${hostsDocumentationUrl}/Spawn-Hosts#spawning-a-host-from-a-task`;

export const debugSpawnHostsDocumentationUrl = `${hostsDocumentationUrl}/Debug-Spawn-Hosts`;

export const debugSpawnHostsAdminDocumentationUrl = `${hostsDocumentationUrl}/Debug-Spawn-Hosts#for-project-admins`;

export const projectDistroSettingsDocumentationUrl = `${projectSettingsDocumentationUrl}/Project-and-Distro-Settings`;

export const projectSettingsRepoSettingsDocumentationUrl = `${projectSettingsDocumentationUrl}/Repo-Level-Settings`;

export const versionControlDocumentationUrl = `${projectDistroSettingsDocumentationUrl}#version-control`;

export const patchAliasesDocumentationUrl = `${projectDistroSettingsDocumentationUrl}#patch-aliases`;

export const githubTriggerAliasesDocumentationUrl = `${projectDistroSettingsDocumentationUrl}#github-trigger-aliases`;

export const pullRequestAliasesDocumentationUrl = `${projectDistroSettingsDocumentationUrl}#pr-aliases`;

export const mergeQueueAliasesDocumentationUrl = `${projectDistroSettingsDocumentationUrl}#merge-queue-aliases`;

export const trunkMergeQueueDocumentationUrl = `${projectSettingsDocumentationUrl}/Merge-Queue#trunk-merge-queue`;

export const gitTagAliasesDocumentationUrl = `${projectDistroSettingsDocumentationUrl}#git-tag-aliases`;

export const runEveryMainlineCommitDocumentationUrl = `${projectDistroSettingsDocumentationUrl}#run-every-mainline-commit`;

export const githubChecksAliasesDocumentationUrl = `${projectDistroSettingsDocumentationUrl}#github-checks-aliases`;

export const githubPermissionsDocumentationUrl =
  "https://docs.github.com/en/rest/apps/apps#create-an-installation-access-token-for-an-app";

export const githubTokenPermissionRestrictionsUrl =
  "https://docs.devprod.prod.corp.mongodb.com/evergreen/Project-Configuration/Project-Commands#githubgenerate_token";

export const githubAppCredentialsDocumentationUrl =
  "https://wiki.corp.mongodb.com/x/tavkC";

export const ignoredFilesDocumentationUrl = `${wikiBaseUrl}/Project-Configuration/Project-Configuration-Files#ignoring-changes-to-certain-files`;

export const redactedVarsDocumentationUrl = `${wikiBaseUrl}/Project-Configuration/Project-Configuration-Files#expansions`;

export const cliDocumentationUrl = `${wikiBaseUrl}/CLI`;

export const taskSchedulingLimitsDocumentationUrl = `${wikiBaseUrl}/Reference/Limits#task-scheduling-limits`;

export const dataRetentionDocumentationUrl = `${wikiBaseUrl}/Reference/Data-Retention`;

export const costDocumentationUrl = `${wikiBaseUrl}/FAQ/Cost-FAQ`;

export const windowsPasswordRulesURL =
  "https://docs.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2003/cc786468(v=ws.10)?redirectedfrom=MSDN";

export const getJiraBugUrl = (jiraHost: string) =>
  `https://${jiraHost}/secure/CreateIssueDetails!init.jspa?pid=22786&issuetype=1&priority=4&labels=user-feedback&description=Please%20note%20browser%20and%20OS%20when%20describing%20your%20issue.`;

export const getJiraImprovementUrl = (jiraHost: string) =>
  `https://${jiraHost}/secure/CreateIssueDetails!init.jspa?pid=22786&issuetype=4&priority=4&labels=user-feedback`;

export const getIdeUrl = (hostId: string) =>
  `${getEvergreenUrl()}/host/${hostId}/ide`;

export const getJiraSearchUrl = (jiraHost: string, jqlEscaped: string) =>
  `https://${jiraHost}/secure/IssueNavigator.jspa?jql=${jqlEscaped}`;

export const getJiraTicketUrl = (jiraHost: string, jiraKey: string) =>
  `https://${jiraHost}/browse/${jiraKey}`;

export const getGithubPullRequestUrl = (
  owner: string,
  repo: string,
  issue: number | string,
) => `https://github.com/${owner}/${repo}/pull/${issue}`;

export const getGithubCommitUrl = (
  owner: string,
  repo: string,
  githash: string,
) => `https://github.com/${owner}/${repo}/commit/${githash}`;

export const getGithubPRUrl = (
  owner: string,
  repo: string,
  prNumber: number,
  headHash: string,
) => `https://github.com/${owner}/${repo}/pull/${prNumber}/changes/${headHash}`;

export const getGithubMergeQueueUrl = (
  owner: string,
  repo: string,
  branch: string,
) => `https://github.com/${owner}/${repo}/queue/${branch}`;

export const getParsleyTaskLogLink = (
  logType: LogTypes,
  taskId: string,
  execution: number,
) => `${getParsleyUrl()}/evergreen/${taskId}/${execution}/${logType}`;

export const getParsleyCompleteLogsURL = (
  taskID: string,
  execution: number | string,
  groupID: string,
) => `${getParsleyUrl()}/resmoke/${taskID}/${execution}/${groupID}/all`;

export const getAPIRouteForBuilds = (buildId: string) =>
  `${getEvergreenUrl()}/rest/v2/builds/${buildId}`;

export const getAPIRouteForVersions = (versionId: string) =>
  `${getEvergreenUrl()}/rest/v2/versions/${versionId}`;

export const getAPIRouteForTasks = (taskId: string, execution: number) =>
  `${getEvergreenUrl()}/rest/v2/tasks/${taskId}?execution=${execution}`;

export const getSpawnHostTokenExchangeAuthorizeUrl = () =>
  `${getEvergreenUrl()}/rest/v2/auth/token_exchange/authorize`;

export const buildHostConfigurationRepoURL =
  "https://github.com/10gen/buildhost-configuration";
export const buildHostPostConfigRepoURL =
  "https://github.com/10gen/buildhost-post-config";

export const sageBotDocumentationUrl =
  "https://docs.devprod.prod.corp.mongodb.com/sage/sage-bot/";

const backstageUrl = "https://app.backstage.prod.corp.mongodb.com";

export const backstageS3BucketUrl = `${backstageUrl}/autoflow`;

export const backstageCatalogUrl = `${backstageUrl}/catalog`;

export const backstageCatalogGroupsUrl = `${backstageCatalogUrl}?filters%5Bkind%5D=group`;
