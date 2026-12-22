import { css } from "@emotion/react";
import { Link } from "@via-ds/components/typography";
import { size } from "@evg-ui/lib/constants/tokens";
import { GetFormSchema } from "components/SpruceForm";
import { AccordionFieldTemplate } from "components/SpruceForm/FieldTemplates";
import widgets from "components/SpruceForm/Widgets";
import {
  githubTriggerAliasesDocumentationUrl,
  patchAliasesDocumentationUrl,
} from "constants/externalResources";
import { PatchStatus } from "types/patch";
import { PatchTriggerAliasStatus, ProjectType, alias, form } from "../utils";
import { TaskSpecifier } from "./types";

const {
  baseProps: { task, variant },
  patchAliasArray,
} = alias;
const { overrideRadioBox } = form;

export const getFormSchema = (
  projectType: ProjectType,
): ReturnType<GetFormSchema> => ({
  fields: {},
  schema: {
    type: "object" as const,
    properties: {
      patchAliases: {
        title: "Patch Aliases",
        ...overrideRadioBox(
          "aliases",
          ["Override Repo Patch Aliases", "Default to Repo Patch Aliases"],
          // @ts-expect-error: FIXME. This comment was added by an automated script.
          patchAliasArray.schema,
        ),
      },
      patchTriggerAliases: {
        title: "Patch Trigger Aliases",
        ...overrideRadioBox(
          "aliases",
          [
            "Override Repo Patch Trigger Aliases",
            "Default to Repo Patch Trigger Aliases",
          ],
          {
            type: "array" as const,
            items: {
              type: "object" as const,
              properties: {
                alias: {
                  type: "string" as const,
                  title: "Alias",
                  default: "",
                  minLength: 1,
                  format: "noStartingOrTrailingWhitespace",
                },
                childProjectIdentifier: {
                  type: "string" as const,
                  title: "Project",
                  default: "",
                  minLength: 1,
                  format: "noStartingOrTrailingWhitespace",
                },
                parentAsModule: {
                  type: "string" as const,
                  title: "Module",
                  format: "noStartingOrTrailingWhitespace",
                },
                status: {
                  type: "string" as const,
                  title: "Wait on",
                  default: "",
                  oneOf: [
                    {
                      type: "string" as const,
                      title: "Select event…",
                      enum: [""],
                    },
                    {
                      type: "string" as const,
                      title: PatchTriggerAliasStatus["*"],
                      enum: ["*"],
                    },
                    {
                      type: "string" as const,
                      title: PatchTriggerAliasStatus[PatchStatus.Success],
                      enum: [PatchStatus.Success],
                    },
                    {
                      type: "string" as const,
                      title: PatchTriggerAliasStatus[PatchStatus.Failed],
                      enum: [PatchStatus.Failed],
                    },
                  ],
                },
                taskSpecifiers: {
                  type: "array" as const,
                  minItems: 1,
                  items: {
                    type: "object" as const,
                    title: "Variant/Task Pair",
                    properties: {
                      specifier: {
                        type: "string" as const,
                        title: "Specify Via",
                        default: TaskSpecifier.PatchAlias,
                        oneOf: [
                          {
                            type: "string" as const,
                            title: "Patch Alias",
                            enum: [TaskSpecifier.PatchAlias],
                          },
                          {
                            type: "string" as const,
                            title: "Variant/Task",
                            enum: [TaskSpecifier.VariantTask],
                          },
                        ],
                      },
                    },
                    dependencies: {
                      specifier: {
                        oneOf: [
                          {
                            properties: {
                              specifier: {
                                enum: [TaskSpecifier.PatchAlias],
                              },
                              patchAlias: {
                                type: "string" as const,
                                title: "Patch Alias",
                                default: "",
                                minLength: 1,
                              },
                            },
                          },
                          {
                            properties: {
                              specifier: {
                                enum: [TaskSpecifier.VariantTask],
                              },
                              variantRegex: variant.schema,
                              taskRegex: task.schema,
                            },
                          },
                        ],
                      },
                    },
                  },
                },
                isGithubMQTriggerAlias: {
                  type: "boolean" as const,
                  title: "Schedule in GitHub Merge Queue",
                  default: false,
                },
                isGithubPRTriggerAlias: {
                  type: "boolean" as const,
                  title: "Schedule in GitHub Pull Requests",
                  default: false,
                },
              },
              dependencies: {
                isGithubPRTriggerAlias: {
                  oneOf: [
                    {
                      properties: {
                        isGithubPRTriggerAlias: { enum: [false] },
                      },
                    },
                    {
                      properties: {
                        isGithubPRTriggerAlias: { enum: [true] },
                        requiredLabels: {
                          type: "array" as const,
                          title: "Required Labels",
                          items: {
                            type: "string" as const,
                            title: "Label",
                            default: "",
                            minLength: 1,
                            format: "noStartingOrTrailingWhitespace",
                          },
                        },
                      },
                    },
                  ],
                },
              },
            },
          },
        ),
      },
    },
  },
  uiSchema: {
    patchAliases: {
      aliasesOverride: {
        "ui:widget":
          projectType === ProjectType.AttachedProject
            ? widgets.RadioBoxWidget
            : "hidden",
        "ui:label": false,
        "ui:data-testid": "patch-aliases-override-radio-box",
      },
      "ui:description": PatchAliasesDescription,
      aliases: patchAliasArray.uiSchema,
      repoData: {
        aliases: patchAliasArray.repoData.uiSchema,
      },
    },
    patchTriggerAliases: {
      aliasesOverride: {
        "ui:widget":
          projectType === ProjectType.AttachedProject
            ? widgets.RadioBoxWidget
            : "hidden",
        "ui:label": false,
        "ui:data-testid": "patch-trigger-aliases-override-radio-box",
      },
      aliases: aliasesUiSchema,
      repoData: {
        aliases: {
          ...aliasesUiSchema,
          "ui:readonly": true,
        },
      },
    },
  },
});

const aliasesUiSchema = {
  "ui:addButtonText": "Add patch trigger alias",
  "ui:orderable": false,
  "ui:label": false,
  "ui:useExpandableCard": true,
  items: (itemData?: { displayTitle?: string }) => ({
    "ui:title": itemData?.displayTitle || "New Patch Trigger Alias",
    "ui:label": false,
    alias: {
      "ui:data-testid": "pta-alias-input",
    },
    childProjectIdentifier: {
      "ui:data-testid": "project-input",
    },
    parentAsModule: {
      "ui:optional": true,
      "ui:data-testid": "module-input",
      "ui:description":
        "If you want tests to include the parent project's changes, add the parent project as a module.",
    },
    status: {
      "ui:allowDeselect": false,
    },
    taskSpecifiers: {
      "ui:addButtonText": "Add task regex pair",
      "ui:orderable": false,
      "ui:label": false,
      "ui:topAlignDelete": true,
      items: {
        "ui:ObjectFieldTemplate": AccordionFieldTemplate,
        "ui:defaultOpen": true,
        specifier: {
          "ui:widget": widgets.SegmentedControlWidget,
          "ui:aria-controls": ["patchAlias", "taskRegex", "variantRegex"],
        },
        patchAlias: {
          "ui:data-testid": "patch-alias-input",
        },
        taskRegex: {
          "ui:data-testid": "task-regex-input",
        },
        variantRegex: {
          "ui:data-testid": "variant-regex-input",
        },
      },
    },
    isGithubMQTriggerAlias: {
      "ui:border": "top",
      "ui:data-testid": "github-mq-trigger-alias-checkbox",
      "ui:elementWrapperCSS": css`
        margin-bottom: ${size.xs};
      `,
    },
    isGithubPRTriggerAlias: {
      "ui:data-testid": "github-pr-trigger-alias-checkbox",
      "ui:elementWrapperCSS": css`
        margin-bottom: 0;
      `,
    },
    requiredLabels: {
      "ui:addButtonSize": "small",
      "ui:elementWrapperCSS": css`
        margin-left: ${size.m};
      `,
      "ui:optional": true,
      "ui:addButtonText": "Add label",
      "ui:description": RequiredLabelsDescription,
      "ui:orderable": false,
      "ui:topAlignDelete": true,
      items: {
        "ui:ariaLabel": "Required label",
        "ui:data-testid": "required-label-input",
        "ui:label": false,
      },
    },
  }),
};

const RequiredLabelsDescription = (
  <>
    Only start the child patch for pull requests with{" "}
    <Link
      href={githubTriggerAliasesDocumentationUrl}
      isStandalone={false}
      linkStyle="internal"
      rel="noopener noreferrer"
      target="_blank"
    >
      at least one of these labels
    </Link>
    .
  </>
);

const PatchAliasesDescription = (
  <>
    Specify aliases to use with the CLI. Aliases may be specified multiple
    times. The result will be their union. All regular expressions must be valid
    Golang regular expressions. Use an alias with the --alias flag passed to the
    CLI patch command. These aliases{" "}
    <Link
      href={patchAliasesDocumentationUrl}
      isStandalone={false}
      linkStyle="internal"
      rel="noopener noreferrer"
      target="_blank"
    >
      may be defined
    </Link>{" "}
    in this project&rsquo;s config YAML instead. The active set of patch aliases
    for the project will be the merged result of aliases defined on this page
    and in the config YAML, with this page taking precedence in the case of
    duplicate names.
  </>
);
