import { Field } from "@rjsf/utils";
import { InlineDefinition } from "@via-ds/components/inline-definition";
import { Tooltip } from "@via-ds/components/tooltip";
import { Align, ColorScheme, Side } from "@via-ds/components/types";
import { InlineCode, Text } from "@via-ds/components/typography";
import { PatchTriggerAliasStatus } from "../utils";
import styles from "./GithubTriggerAliasField.module.css";

type TaskSpecifier = {
  patchAlias?: string;
  taskRegex?: string;
  variantRegex?: string;
};

type TriggerAliasFormData = {
  alias: string;
  childProjectIdentifier?: string;
  parentAsModule?: string;
  requiredLabels?: string[] | null;
  status?: keyof typeof PatchTriggerAliasStatus;
  taskSpecifiers?: TaskSpecifier[];
};

export const GithubTriggerAliasField: Field = ({ formData }) => {
  if (!formData) {
    return null;
  }

  const {
    alias,
    childProjectIdentifier,
    parentAsModule,
    requiredLabels,
    status,
    taskSpecifiers = [],
  } = formData as TriggerAliasFormData;

  const hoverContent = (
    <>
      <div>
        <strong>Project:</strong> {childProjectIdentifier}
      </div>
      {parentAsModule && (
        <div>
          <strong>Module:</strong> {parentAsModule}
        </div>
      )}
      {status && (
        <div>
          <strong>Wait On:</strong> {PatchTriggerAliasStatus[status]}
        </div>
      )}
      {!!requiredLabels?.length && (
        <div>
          <strong>Required Labels:</strong> {requiredLabels.join(", ")}
        </div>
      )}
      {!!taskSpecifiers.length && (
        <>
          <div>
            <strong>Variant/Task Regex Pairs</strong>
          </div>
          {/* Via Tooltip leaves its content in the page's light scheme, so the
              code chips need the dark scheme. Drop colorScheme once fixed:
              https://jira.mongodb.org/browse/UXE-1378 */}
          <ul className={styles.list}>
            {taskSpecifiers.map(
              ({ patchAlias, taskRegex, variantRegex }, i) => (
                // eslint-disable-next-line react/no-array-index-key
                <li key={i}>
                  {patchAlias ? (
                    <>Patch Alias: {patchAlias}</>
                  ) : (
                    <>
                      Variants:{" "}
                      <InlineCode colorScheme={ColorScheme.Dark}>
                        {variantRegex}
                      </InlineCode>
                      <br />
                      Tasks:{" "}
                      <InlineCode colorScheme={ColorScheme.Dark}>
                        {taskRegex}
                      </InlineCode>
                    </>
                  )}
                </li>
              ),
            )}
          </ul>
        </>
      )}
    </>
  );

  return (
    <InlineDefinition align={Align.Start} side={Side.Right}>
      <Text>{alias}</Text>
      <Tooltip>{hoverContent}</Tooltip>
    </InlineDefinition>
  );
};
