import { Field } from "@rjsf/utils";
import {
  Align,
  InlineDefinition,
  Side,
  Text,
  Tooltip,
} from "@via-ds/components";
import { InlineCode } from "@via-ds/components/typography";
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
                      Variants: <InlineCode>{variantRegex}</InlineCode>
                      <br />
                      Tasks: <InlineCode>{taskRegex}</InlineCode>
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
