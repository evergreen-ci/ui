import { Button, ButtonVariant } from "@via-ds/components/button";
import { Dialog, DialogRoot } from "@via-ds/components/dialog";
import { Content, Footer, Header } from "@via-ds/components/structure";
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
      <Dialog data-testid="navigation-warning-modal">
        <Header>
          <Text slot="title">
            You have unsaved changes that will be discarded. Are you sure you
            want to leave?
          </Text>
        </Header>
        <Content>
          <Body>Unsaved changes are present on the following pages:</Body>
          <ol data-testid="unsaved-pages">
            {unsavedTabs.map(({ title, value }) => (
              <li key={value}>{title}</li>
            ))}
          </ol>
        </Content>
        <Footer>
          <Button slot="cancel">Cancel</Button>
          <Button
            onPress={() => blocker.proceed?.()}
            variant={ButtonVariant.Danger}
          >
            Leave
          </Button>
        </Footer>
      </Dialog>
    </DialogRoot>
  ) : null;
};
