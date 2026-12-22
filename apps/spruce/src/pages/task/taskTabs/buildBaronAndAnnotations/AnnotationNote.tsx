import { useEffect, useState } from "react";
import { useMutation } from "@apollo/client/react";
import { Button, ButtonVariant } from "@via-ds/components/button";
import { TextArea } from "@via-ds/components/text-area";
import { useToastContext } from "@evg-ui/lib/context/toast";
import { useAnnotationAnalytics } from "analytics";
import { DisabledButtonTooltip } from "components/DisabledButtonTooltip";
import {
  EditAnnotationNoteMutation,
  EditAnnotationNoteMutationVariables,
  Note,
} from "gql/generated/types";
import { EDIT_ANNOTATION_NOTE } from "gql/mutations";
import { useDateFormat } from "hooks";
import { ButtonWrapper } from "./BBComponents";

interface Props {
  note?: Note | null;
  taskId: string;
  execution: number;
  userCanModify: boolean;
}

const AnnotationNote: React.FC<Props> = ({
  execution,
  note,
  taskId,
  userCanModify,
}) => {
  const getDateCopy = useDateFormat();
  const annotationAnalytics = useAnnotationAnalytics();
  const originalMessage = note?.message || "";
  const dispatchToast = useToastContext();
  const [newMessage, setMessage] = useState(originalMessage);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMessage(originalMessage);
  }, [originalMessage]);

  const [updateAnnotationNote] = useMutation<
    EditAnnotationNoteMutation,
    EditAnnotationNoteMutationVariables
  >(EDIT_ANNOTATION_NOTE, {
    onCompleted: () => {
      dispatchToast.success(`Annotation note updated.`);
    },
    onError(error) {
      dispatchToast.error(
        `There was an error updating this note: ${error.message}`,
      );
    },
  });
  const saveAnnotationNote = () => {
    updateAnnotationNote({
      variables: {
        opts: {
          taskId,
          execution,
          originalMessage,
          newMessage,
        },
      },
    });
    annotationAnalytics.sendEvent({ name: "Saved annotation note" });
  };

  return (
    <>
      <TextArea
        description={
          note &&
          `Updated: ${getDateCopy(note.source.time, { dateOnly: true })}
          Last Edited By: ${note.source.author}
          `
        }
        id="noteInput"
        isDisabled={!userCanModify}
        label="Note"
        onChange={setMessage}
        rows={6}
        value={newMessage}
      />
      <ButtonWrapper>
        <DisabledButtonTooltip
          isDisabled={!userCanModify}
          reason="You are not authorized to edit failure details"
        >
          <Button
            data-testid="edit-annotation-button"
            isDisabled={originalMessage === newMessage || !userCanModify}
            onPress={saveAnnotationNote}
            size="small"
            variant={ButtonVariant.Primary}
          >
            Save Note
          </Button>
        </DisabledButtonTooltip>
      </ButtonWrapper>
    </>
  );
};

export default AnnotationNote;
