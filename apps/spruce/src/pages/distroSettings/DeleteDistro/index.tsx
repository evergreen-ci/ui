import { useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import { Button, ButtonVariant } from "@via-ds/components/button";
import {
  AlertDialog,
  AlertDialogVariant,
  DialogRoot,
} from "@via-ds/components/dialog";
import { Content } from "@via-ds/components/structure";
import {
  Tooltip,
  TooltipRoot,
  TooltipTrigger,
} from "@via-ds/components/tooltip";
import { Description, Text } from "@via-ds/components/typography";
import { useParams } from "react-router-dom";
import { useToastContext } from "@evg-ui/lib/context/toast";
import ElementWrapper from "components/SpruceForm/ElementWrapper";
import { slugs } from "constants/routes";
import {
  DeleteDistroMutation,
  DeleteDistroMutationVariables,
  UserDistroSettingsPermissionsQuery,
  UserDistroSettingsPermissionsQueryVariables,
} from "gql/generated/types";
import { DELETE_DISTRO } from "gql/mutations";
import { USER_DISTRO_SETTINGS_PERMISSIONS } from "gql/queries";

interface ModalProps {
  closeModal: () => void;
  distroId: string;
  open: boolean;
}

const Modal: React.FC<ModalProps> = ({ closeModal, distroId, open }) => {
  const dispatchToast = useToastContext();

  const [deleteDistro] = useMutation<
    DeleteDistroMutation,
    DeleteDistroMutationVariables
  >(DELETE_DISTRO, {
    onCompleted: () => {
      dispatchToast.success(
        `The distro “${distroId}” was deleted. Future visits to this page will result in an error.`,
      );
    },
    onError: (err) => {
      dispatchToast.error(err.message);
    },
    refetchQueries: ["Distros"],
  });

  const onConfirm = () => {
    deleteDistro({
      variables: {
        distroId,
      },
    });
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
        requiredInputText={distroId}
        variant={AlertDialogVariant.Danger}
      >
        <Text slot="title">Delete “{distroId}”?</Text>
        <Content>
          <Text>This action cannot be undone.</Text>
        </Content>
        <Button slot="cancel">Cancel</Button>
        <Button onPress={onConfirm} slot="action">
          Delete
        </Button>
      </AlertDialog>
    </DialogRoot>
  );
};

export const DeleteDistro: React.FC = () => {
  const { [slugs.distroId]: distroId } = useParams();
  const [open, setOpen] = useState(false);

  const { data } = useQuery<
    UserDistroSettingsPermissionsQuery,
    UserDistroSettingsPermissionsQueryVariables
  >(USER_DISTRO_SETTINGS_PERMISSIONS, {
    // @ts-expect-error: FIXME. This comment was added by an automated script.
    variables: { distroId },
  });
  const isAdmin = !!data?.user?.permissions?.distroPermissions?.admin;

  return (
    <>
      <Modal
        closeModal={() => setOpen(false)}
        // @ts-expect-error: FIXME. This comment was added by an automated script.
        distroId={distroId}
        open={open}
      />
      <ElementWrapper>
        <Description>
          Delete this distro configuration. Active hosts will be terminated and
          the task queue will be cleared.
        </Description>
      </ElementWrapper>
      <TooltipRoot isDisabled={isAdmin}>
        <TooltipTrigger>
          <span>
            <Button
              isDisabled={!isAdmin}
              onPress={() => setOpen(true)}
              variant={ButtonVariant.Danger}
            >
              Delete distro
            </Button>
          </span>
        </TooltipTrigger>
        <Tooltip>You must be an admin to perform this action.</Tooltip>
      </TooltipRoot>
    </>
  );
};
