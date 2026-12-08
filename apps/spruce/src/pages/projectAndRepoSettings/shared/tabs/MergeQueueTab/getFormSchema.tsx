import { Description, InlineCode } from "@leafygreen-ui/typography";
import { StyledLink, StyledRouterLink } from "@evg-ui/lib/components/styles";
import { GetFormSchema } from "components/SpruceForm";
import { CardFieldTemplate } from "components/SpruceForm/FieldTemplates";
import widgets from "components/SpruceForm/Widgets";
import {
  mergeQueueAliasesDocumentationUrl,
  trunkMergeQueueDocumentationUrl,
} from "constants/externalResources";
import {
  ProjectSettingsTabRoutes,
  getProjectSettingsRoute,
  getRepoSettingsRoute,
} from "constants/routes";
import { GithubProjectConflicts } from "gql/generated/types";
import { getTabTitle } from "../../getTabTitle";
import {
  ProjectType,
  alias,
  fieldDisabled,
  form,
  githubConflictErrorStyling,
  hideIf,
  sectionHasError,
} from "../utils";
import { GithubTriggerAliasField } from "./GithubTriggerAliasField";
import { MergeQueueFormState } from "./types";

const { aliasArray, aliasRowUiSchema } = alias;
const { overrideRadioBox, radioBoxOptions } = form;

export const getFormSchema = (
  identifier: string,
  projectType: ProjectType,
  githubWebhooksEnabled: boolean,
  formData: MergeQueueFormState,
  githubProjectConflicts: GithubProjectConflicts,
  versionControlEnabled: boolean,
  repoData?: MergeQueueFormState,
): ReturnType<GetFormSchema> => {
  const overrideStyling = {
    "ui:widget":
      projectType === ProjectType.AttachedProject
        ? widgets.RadioBoxWidget
        : "hidden",
    "ui:label": false,
  };
  const errorStyling = sectionHasError(versionControlEnabled, projectType);

  return {
    fields: {
      githubTriggerAliasField: GithubTriggerAliasField,
    },
    schema: {
      type: "object" as const,
      properties: {
        mergeQueue: {
          type: "object" as const,
          title: "",
          properties: {
            webhooksStatus: {
              type: "null" as const,
              title: "GitHub Webhooks",
              description: `GitHub webhooks ${
                githubWebhooksEnabled ? "are" : "are not"
              } enabled.`,
            },
            enabledTitle: {
              type: "null" as const,
              title: "Merge Queue",
              ...(projectType === ProjectType.Repo && {
                description:
                  "If enabled, these settings can only apply to one branch project that also has this feature enabled. They do not apply to untracked branches.",
              }),
            },
            enabled: {
              type: ["boolean", "null"],
              title: "",
              oneOf: radioBoxOptions(
                ["Enabled", "Disabled"],
                repoData?.mergeQueue?.enabled ?? undefined,
              ),
            },
            trunkEnabled: {
              type: ["boolean", "null"],
              title: "Trunk Merge Queue",
              oneOf: radioBoxOptions(
                ["Enabled", "Disabled"],
                repoData?.mergeQueue?.trunkEnabled ?? undefined,
              ),
            },
            patchDefinitions: {
              type: "object" as const,
              title: "Merge Queue Patch Definitions",
              ...overrideRadioBox(
                "mergeQueueAliases",
                [
                  "Override Repo Patch Definition",
                  "Default to Repo Patch Definition",
                ],
                // @ts-expect-error: FIXME. This comment was added by an automated script.
                aliasArray.schema,
              ),
            },
            githubMQTriggerAliases: {
              type: "array" as const,
              title: "Merge Queue Trigger Aliases",
              items: {
                type: "object" as const,
              },
            },
          },
        },
      },
    },
    uiSchema: {
      mergeQueue: {
        "ui:ObjectFieldTemplate": CardFieldTemplate,
        "ui:data-testid": "mq-card",
        "ui:label": false,
        enabled: {
          "ui:label": false,
          "ui:widget": widgets.RadioBoxWidget,
          "ui:data-testid": "mq-enabled-radio-box",
          ...githubConflictErrorStyling(
            githubProjectConflicts?.commitQueueIdentifiers ?? null,
            formData?.mergeQueue?.enabled,
            repoData?.mergeQueue?.enabled ?? false,
            "the Merge Queue",
          ),
        },
        trunkEnabled: {
          "ui:description": TrunkEnabledDescription,
          "ui:widget": widgets.RadioBoxWidget,
        },
        patchDefinitions: {
          ...hideIf(
            fieldDisabled(
              formData?.mergeQueue?.enabled,
              // @ts-expect-error: FIXME. This comment was added by an automated script.
              repoData?.mergeQueue?.enabled,
            ),
          ),
          ...errorStyling(
            formData?.mergeQueue?.enabled ?? false,
            formData?.mergeQueue?.patchDefinitions?.mergeQueueAliasesOverride,
            formData?.mergeQueue?.patchDefinitions?.mergeQueueAliases,
            repoData?.mergeQueue?.patchDefinitions?.mergeQueueAliases ?? [],
            "Merge Queue Patch Definition",
          ),
          mergeQueueAliasesOverride: {
            "ui:data-testid": "mq-override-radio-box",
            ...overrideStyling,
          },
          "ui:description": MergeQueueAliasesDescription,
          mergeQueueAliases: {
            ...aliasRowUiSchema({
              addButtonText: "Add merge queue patch definition",
              numberedTitle: "Patch Definition",
            }),
          },
          repoData: {
            mergeQueueAliases: {
              ...aliasRowUiSchema({
                numberedTitle: "Repo Patch Definition",
                isRepo: true,
              }),
            },
          },
        },
        githubMQTriggerAliases: {
          "ui:data-testid": "github-mq-trigger-aliases",
          "ui:addable": false,
          "ui:orderable": false,
          "ui:placeholder": "No aliases are scheduled to run for merge queue.",
          "ui:readonly": true,
          "ui:removable": false,
          "ui:descriptionNode": (
            <GithubTriggerAliasDescription
              identifier={identifier}
              isRepo={projectType === ProjectType.Repo}
            />
          ),
          items: {
            "ui:field": "githubTriggerAliasField",
            "ui:label": false,
          },
        },
      },
    },
  };
};

const GithubTriggerAliasDescription = ({
  identifier,
  isRepo,
}: {
  identifier: string;
  isRepo: boolean;
}) => {
  const tab = ProjectSettingsTabRoutes.PatchAliases;
  return (
    <Description>
      Aliases can be configured to run on the merge queue on the{" "}
      <StyledRouterLink
        to={
          isRepo
            ? getRepoSettingsRoute(identifier, tab)
            : getProjectSettingsRoute(identifier, tab)
        }
      >
        {getTabTitle(tab).title}
      </StyledRouterLink>{" "}
      page.
    </Description>
  );
};

const MergeQueueAliasesDescription = (
  <>
    Changes on the Merge Queue are tested with all variants and tasks that match
    each variant and task regex pair. These aliases{" "}
    <StyledLink href={mergeQueueAliasesDocumentationUrl}>
      may be defined
    </StyledLink>{" "}
    in this project&rsquo;s config YAML instead if Version Control is enabled
    and no aliases are defined on the project or repo page.
  </>
);

const TrunkEnabledDescription = (
  <>
    When enabled, PRs that{" "}
    <StyledLink href={trunkMergeQueueDocumentationUrl}>Trunk</StyledLink> opens
    to test queued PRs run as merge queue tasks. Before enabling:
    <br />• Anyone who can push to a <InlineCode>trunk-merge/</InlineCode>{" "}
    branch can change the code that runs as merge queue tasks, unless pushes to
    those branches are restricted to the Trunk app.
    <br />• Any PR that Trunk lets someone enqueue, including PRs from forks,
    runs with merge queue credentials.
    <br />• Set a GitHub token permission group for the merge queue. Without
    one, these tasks get a token with all permissions.
    <br />• Any AWS role that trusts the external ID{" "}
    <InlineCode>[project ID]-github_merge_request</InlineCode> can be assumed by
    these tasks.
  </>
);
