import { Field } from "@rjsf/utils";
import { InlineDefinition } from "@via-ds/components/inline-definition";
import { Tooltip } from "@via-ds/components/tooltip";
import { Align, ColorScheme, Side } from "@via-ds/components/types";
import { InlineCode, Text } from "@via-ds/components/typography";
import { PatchTriggerAliasStatus } from "../utils";
import styles from "./GithubTriggerAliasField.module.css";

export const GithubTriggerAliasField: Field = ({ formData }) => {
  const {
    alias,
    childProjectIdentifier,
    parentAsModule,
    status,
    taskSpecifiers,
  } = formData;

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
          {/* @ts-expect-error: FIXME. This comment was added by an automated script. */}
          <strong>Wait On:</strong> {PatchTriggerAliasStatus[status]}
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
              // @ts-expect-error: FIXME. This comment was added by an automated script.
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
