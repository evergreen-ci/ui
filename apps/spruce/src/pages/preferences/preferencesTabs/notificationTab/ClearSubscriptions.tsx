import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { Button, ButtonVariant } from "@via-ds/components/button";
import {
  AlertDialog,
  AlertDialogVariant,
  DialogRoot,
} from "@via-ds/components/dialog";
import { Content } from "@via-ds/components/structure";
import { Text } from "@via-ds/components/typography";
import pluralize from "pluralize";
import { useToastContext } from "@evg-ui/lib/context/toast";
import { usePreferencesAnalytics } from "analytics";
import {
  ClearMySubscriptionsMutation,
  ClearMySubscriptionsMutationVariables,
} from "gql/generated/types";
import { CLEAR_MY_SUBSCRIPTIONS } from "gql/mutations";

export const ClearSubscriptions: React.FC = () => {
  const [showModal, setShowModal] = useState(false);
  const { sendEvent } = usePreferencesAnalytics();
  const dispatchToast = useToastContext();

  const [clearMySubscriptions, { loading }] = useMutation<
    ClearMySubscriptionsMutation,
    ClearMySubscriptionsMutationVariables
  >(CLEAR_MY_SUBSCRIPTIONS, {
    refetchQueries: ["UserSubscriptions"],
    onCompleted: (result) => {
      setShowModal(false);
      dispatchToast.success(
        `Successfully cleared ${result.clearMySubscriptions} ${pluralize(
          "subscription",
          result.clearMySubscriptions,
        )}.`,
      );
    },
    onError: (err) => {
      setShowModal(false);
      dispatchToast.error(
        `Error while clearing subscriptions: '${err.message}'`,
      );
    },
  });

  return (
    <>
      <Button
        data-testid="clear-subscriptions-button"
        onPress={() => setShowModal(true)}
        variant={ButtonVariant.Danger}
      >
        Clear all previous subscriptions
      </Button>
      <DialogRoot isOpen={showModal} onOpenChange={setShowModal}>
        <AlertDialog variant={AlertDialogVariant.Danger}>
          <Text slot="title">Clear All Subscriptions</Text>
          <Content>
            Are you sure you want to clear all subscriptions you have made on
            individual version, task, and project pages?
          </Content>
          <Button slot="cancel">Cancel</Button>
          <Button
            isDisabled={loading}
            onPress={() => {
              clearMySubscriptions();
              sendEvent({
                name: "Deleted subscriptions",
              });
            }}
            slot="action"
          >
            Clear all
          </Button>
        </AlertDialog>
      </DialogRoot>
    </>
  );
};
