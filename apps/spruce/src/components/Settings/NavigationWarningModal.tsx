import { Button } from "@via-ds/components/button";
import {
  AlertDialog,
  AlertDialogVariant,
  DialogRoot,
} from "@via-ds/components/dialog";
import { Content } from "@via-ds/components/structure";
import { Body, Text } from "@via-ds/components/typography";
import {
  unstable_BlockerFunction as BlockerFunction,
  unstable_useBlocker as useBlocker,
} from "react-router-dom";

export type NavigationModalProps = {
  shouldBlock: boolean | BlockerFunction;
  unsavedTabs: Array<{
    title: string;
    value: string;
  }>;
};

export const NavigationWarningModal: React.FC<NavigationModalProps> = ({
  shouldBlock,
  unsavedTabs,
}) => {
  const blocker = useBlocker(shouldBlock);

  return blocker.state === "blocked" ? (
    <DialogRoot
      isOpen
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          blocker.reset?.();
        }
      }}
    >
      <AlertDialog
        data-testid="navigation-warning-modal"
        variant={AlertDialogVariant.Danger}
      >
        <Text slot="title">
          You have unsaved changes that will be discarded. Are you sure you want
          to leave?
        </Text>
        <Content>
          <Body>Unsaved changes are present on the following pages:</Body>
          <ol data-testid="unsaved-pages">
            {unsavedTabs.map(({ title, value }) => (
              <li key={value}>{title}</li>
            ))}
          </ol>
        </Content>
        <Button slot="cancel">Cancel</Button>
        <Button onPress={() => blocker.proceed?.()} slot="action">
          Leave
        </Button>
      </AlertDialog>
    </DialogRoot>
  ) : null;
};
