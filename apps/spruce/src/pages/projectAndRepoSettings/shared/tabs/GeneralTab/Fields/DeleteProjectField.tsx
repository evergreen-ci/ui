import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { Field } from "@rjsf/utils";
import { Button, ButtonVariant } from "@via-ds/components/button";
import {
  AlertDialog,
  AlertDialogVariant,
  DialogRoot,
} from "@via-ds/components/dialog";
import { Content } from "@via-ds/components/structure";
import { Body, Description, Text } from "@via-ds/components/typography";
import { useParams } from "react-router-dom";
import { useToastContext } from "@evg-ui/lib/context/toast";
import { slugs } from "constants/routes";
import {
  DeleteProjectMutation,
  DeleteProjectMutationVariables,
} from "gql/generated/types";
import { DELETE_PROJECT } from "gql/mutations";
import styles from "./DeleteProjectField.module.css";

interface ModalProps {
  closeModal: () => void;
  open: boolean;
  projectId: string;
}

const Modal: React.FC<ModalProps> = ({ closeModal, open, projectId }) => {
  const dispatchToast = useToastContext();
  const { [slugs.projectIdentifier]: identifier } = useParams();

  const [deleteProject, { loading }] = useMutation<
    DeleteProjectMutation,
    DeleteProjectMutationVariables
  >(DELETE_PROJECT, {
    onCompleted() {
      dispatchToast.success(
        `The project “${identifier}” was deleted. Future visits to this page will result in an error.`,
      );
    },
    onError(err) {
      dispatchToast.error(
        `There was an error deleting the project: ${err.message}`,
      );
    },
    refetchQueries: ["ViewableProjectRefs"],
  });

  const onConfirm = () => {
    deleteProject({ variables: { projectId } });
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
      <AlertDialog
        data-testid="delete-project-modal"
        variant={AlertDialogVariant.Danger}
      >
        <Text slot="title">Delete “{identifier}”?</Text>
        <Content>
          <Body>
            This action cannot be undone. Please proceed with caution.
          </Body>
        </Content>
        <Button slot="cancel">Cancel</Button>
        <Button isDisabled={loading} onPress={onConfirm} slot="action">
          Delete
        </Button>
      </AlertDialog>
    </DialogRoot>
  );
};

export const DeleteProjectField: Field = ({ disabled, uiSchema }) => {
  const { projectId } = uiSchema?.["ui:options"] ?? {};

  const [open, setOpen] = useState(false);

  return (
    <>
      <Modal
        closeModal={() => setOpen(false)}
        open={open}
        projectId={projectId}
      />
      <Description elementType="p">
        Patches and tasks belonging to this project will continue to be viewable
        after deletion.
      </Description>
      <Button
        className={styles.deleteButton}
        data-testid="delete-project-button"
        isDisabled={disabled}
        onPress={() => setOpen(true)}
        variant={ButtonVariant.Danger}
      >
        Delete project
      </Button>
    </>
  );
};
