import { useMemo, useReducer } from "react";
import { Button } from "@via-ds/components/button";
import { TextArea } from "@via-ds/components/text-area";
import Checkmark from "@via-ds/icons/Checkmark";
import Trash from "@via-ds/icons/Trash";
import { PlusButton } from "components/Buttons";
import { InstanceTag, ParameterInput } from "gql/generated/types";
import styles from "./TagRow.module.css";
import { getInitialState, reducer } from "./tagRowReducer";

type Tag = InstanceTag | ParameterInput;

interface TagRowProps {
  tag?: Tag;
  onDelete?: (key: string) => void;
  onUpdateTag?: (tag: Tag, deleteKey?: string) => void;
  isValidKey: (key: string) => boolean; // function to validate if a key has been duplicated
  isNewTag?: boolean;
  buttonText: string;
}
export const TagRow: React.FC<TagRowProps> = ({
  buttonText,
  isNewTag = false,
  isValidKey,
  onDelete,
  onUpdateTag,
  tag,
}) => {
  const [state, dispatch] = useReducer(reducer, getInitialState(tag, isNewTag));

  const tagId = useMemo(() => crypto.randomUUID(), []);
  const { canSave, isInputValid, key, shouldShowNewTag, value } = state;

  return (
    <>
      {shouldShowNewTag && (
        <div className={styles.flexContainer} data-testid="user-tag-row">
          <div className={styles.flexColumnContainer}>
            <TextArea
              data-testid="user-tag-key-field"
              id={`tag_key_${tagId}`}
              label="Key"
              onChange={(v) => dispatch({ type: "updateTag", key: v })}
              value={key}
            />
          </div>
          <div className={styles.flexColumnContainer}>
            <TextArea
              data-testid="user-tag-value-field"
              id={`tag_value_${tagId}`}
              label="Value"
              onChange={(v) => dispatch({ type: "updateTag", value: v })}
              value={value}
            />
          </div>
          {canSave ? (
            <Button
              aria-label="Update tag"
              isDisabled={
                !isInputValid ||
                ((isNewTag || key !== tag?.key) && !isValidKey(key))
              }
              onPress={() => {
                dispatch({
                  type: isNewTag ? "cancelNewTag" : "inActive",
                });
                onUpdateTag?.(
                  { key, value },
                  !isNewTag && key !== tag?.key ? tag?.key : undefined,
                );
              }}
              variant="tertiary"
            >
              <Checkmark data-testid="user-tag-edit-icon" size="medium" />
            </Button>
          ) : (
            <Button
              aria-label="Delete Tag"
              onPress={
                isNewTag
                  ? () => dispatch({ type: "cancelNewTag" })
                  : () => tag && onDelete?.(tag.key)
              }
              variant="tertiary"
            >
              <Trash data-testid="user-tag-trash-icon" size="medium" />
            </Button>
          )}
        </div>
      )}
      {!shouldShowNewTag && (
        <div className={styles.buttonContainer}>
          <PlusButton
            data-testid="add-tag-button"
            onClick={() => dispatch({ type: "newTag" })}
          >
            {buttonText}
          </PlusButton>
        </div>
      )}
    </>
  );
};
