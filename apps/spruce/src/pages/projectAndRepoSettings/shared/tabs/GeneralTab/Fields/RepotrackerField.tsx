import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { Field } from "@rjsf/utils";
import { Button } from "@via-ds/components/button";
import { AlertDialog, DialogRoot } from "@via-ds/components/dialog";
import { Content } from "@via-ds/components/structure";
import { Body, Text } from "@via-ds/components/typography";
import { useToastContext } from "@evg-ui/lib/context/toast";
import ElementWrapper from "components/SpruceForm/ElementWrapper";
import {
  ForceRepotrackerRunMutation,
  ForceRepotrackerRunMutationVariables,
} from "gql/generated/types";
import { FORCE_REPOTRACKER_RUN } from "gql/mutations";

interface ModalProps {
  closeModal: () => void;
  open: boolean;
  projectId: string;
}

const Modal: React.FC<ModalProps> = ({ closeModal, open, projectId }) => {
  const dispatchToast = useToastContext();

  const [forceRepotrackerRun, { loading }] = useMutation<
    ForceRepotrackerRunMutation,
    ForceRepotrackerRunMutationVariables
  >(FORCE_REPOTRACKER_RUN, {
    onCompleted() {
      dispatchToast.success("Created repotracker job.");
    },
    onError(err) {
      dispatchToast.error(
        `There was an error creating the repotracker job: ${err.message}`,
      );
    },
  });

  const runRepotracker = () => {
    forceRepotrackerRun({
      variables: {
        projectId,
      },
    });
  };

  const onConfirm = () => {
    runRepotracker();
    closeModal();
  };

  return (
    <DialogRoot
      isOpen={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          closeModal();
        }
      }}
    >
      <AlertDialog>
        <Text slot="title">Force Repotracker Run</Text>
        <Content>
          <Body>Are you sure you would like to force a Repotracker run?</Body>
        </Content>
        <Button slot="cancel">Cancel</Button>
        <Button isDisabled={loading} onPress={onConfirm} slot="action">
          Confirm
        </Button>
      </AlertDialog>
    </DialogRoot>
  );
};

export const RepotrackerField: Field = ({ disabled, uiSchema }) => {
  const { projectId } = uiSchema?.["ui:options"] ?? {};

  const [open, setOpen] = useState(false);

  return (
    <>
      {open && (
        <Modal
          closeModal={() => setOpen(false)}
          open={open}
          projectId={projectId}
        />
      )}
      <ElementWrapper>
        <Button
          data-testid="force-repotracker-run-button"
          isDisabled={disabled}
          onPress={() => setOpen(true)}
          size="small"
        >
          Force Repotracker Run
        </Button>
      </ElementWrapper>
    </>
  );
};
