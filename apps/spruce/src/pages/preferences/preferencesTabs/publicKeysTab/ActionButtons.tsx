import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { Button } from "@via-ds/components/button";
import Edit from "@via-ds/icons/Edit";
import Trash from "@via-ds/icons/Trash";
import Popconfirm from "@evg-ui/lib/components/Popconfirm";
import { useToastContext } from "@evg-ui/lib/context/toast";
import { usePreferencesAnalytics } from "analytics";
import {
  PublicKey,
  RemovePublicKeyMutation,
  RemovePublicKeyMutationVariables,
} from "gql/generated/types";
import { REMOVE_PUBLIC_KEY } from "gql/mutations";
import styles from "./ActionButtons.module.css";
import { EditModal } from "./EditModal";

interface ActionButtonsProps {
  myPublicKeys: PublicKey[];
  publicKey: PublicKey;
}

export const ActionButtons: React.FC<ActionButtonsProps> = ({
  myPublicKeys,
  publicKey,
}) => {
  const [visible, setVisible] = useState(false);
  const { sendEvent } = usePreferencesAnalytics();
  const dispatchToast = useToastContext();

  const [removePublicKey, { loading: loadingRemovePublicKey }] = useMutation<
    RemovePublicKeyMutation,
    RemovePublicKeyMutationVariables
  >(REMOVE_PUBLIC_KEY, {
    onError(error) {
      dispatchToast.error(
        `There was an error removing the public key: ${error.message}`,
      );
    },
    refetchQueries: ["MyPublicKeys"],
  });

  return (
    <div className={styles.buttonContainer}>
      <Button
        aria-label="Edit public key"
        data-testid="edit-btn"
        onPress={() => setVisible(true)}
        size="small"
      >
        <Edit />
      </Button>
      <EditModal
        initialPublicKey={publicKey}
        myPublicKeys={myPublicKeys}
        onCancel={() => setVisible(false)}
        visible={visible}
      />
      <Popconfirm
        onConfirm={() => {
          sendEvent({ name: "Deleted public key" });
          removePublicKey({ variables: { keyName: publicKey.name } });
        }}
        side="right"
        trigger={
          <Button
            aria-label="Delete public key"
            data-testid="delete-btn"
            isDisabled={loadingRemovePublicKey}
            size="small"
          >
            <Trash />
          </Button>
        }
      >
        Delete this public key?
      </Popconfirm>
    </div>
  );
};
