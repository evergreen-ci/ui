import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { Button } from "@via-ds/components/button";
import { Dialog, DialogRoot } from "@via-ds/components/dialog";
import { Content, Footer, Header } from "@via-ds/components/structure";
import { Text } from "@via-ds/components/typography";
import Edit from "@via-ds/icons/Edit";
import { useToastContext } from "@evg-ui/lib/context/toast";
import { SpruceForm } from "components/SpruceForm";
import {
  UpdatePatchDescriptionMutation,
  UpdatePatchDescriptionMutationVariables,
} from "gql/generated/types";
import { UPDATE_PATCH_DESCRIPTION } from "gql/mutations";
import { getFormSchema } from "./getFormSchema";
import styles from "./index.module.css";

interface NameChangeModalProps {
  originalPatchName: string;
  patchId: string;
}
export const NameChangeModal: React.FC<NameChangeModalProps> = ({
  originalPatchName,
  patchId,
}) => {
  const [formState, setFormState] = useState<{ newPatchName?: string }>({});
  const [hasFormError, setHasFormError] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const { schema, uiSchema } = getFormSchema(originalPatchName);
  const dispatchToast = useToastContext();
  const [updateDescription, { loading }] = useMutation<
    UpdatePatchDescriptionMutation,
    UpdatePatchDescriptionMutationVariables
  >(UPDATE_PATCH_DESCRIPTION, {
    onCompleted() {
      setIsOpen(false);
      dispatchToast.success("Patch name was successfully updated.");
    },
    onError({ message }) {
      dispatchToast.error(`Error updating patch name: ${message}.`);
    },
    refetchQueries: ["Version"],
  });

  const { newPatchName = "" } = formState;

  return (
    <DialogRoot isOpen={isOpen} onOpenChange={setIsOpen}>
      <Button
        aria-label="Edit patch name"
        className={styles.trigger}
        data-testid="name-change-modal-trigger"
        variant="tertiary"
      >
        <Edit slot="icon" />
      </Button>
      <Dialog>
        <Header>
          <Text slot="title">Update Patch Name</Text>
        </Header>
        <Content>
          <SpruceForm
            formData={formState}
            onChange={({ errors, formData }) => {
              setHasFormError(!!errors.length);
              setFormState(formData);
            }}
            schema={schema}
            uiSchema={uiSchema}
          />
        </Content>
        <Footer>
          <Button slot="close">Cancel</Button>
          <Button
            isDisabled={
              newPatchName === originalPatchName || hasFormError || loading
            }
            onPress={() =>
              updateDescription({
                variables: { patchId, description: newPatchName },
              })
            }
            slot="close"
            variant="primary"
          >
            Confirm
          </Button>
        </Footer>
      </Dialog>
    </DialogRoot>
  );
};
