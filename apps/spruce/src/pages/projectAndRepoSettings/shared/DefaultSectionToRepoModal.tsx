import { useMutation } from "@apollo/client/react";
import { Button } from "@via-ds/components/button";
import {
  AlertDialog,
  AlertDialogVariant,
  DialogRoot,
} from "@via-ds/components/dialog";
import { Content } from "@via-ds/components/structure";
import { Body, Link, Text } from "@via-ds/components/typography";
import { useToastContext } from "@evg-ui/lib/context/toast";
import { useProjectSettingsAnalytics } from "analytics";
import { projectSettingsRepoSettingsDocumentationUrl } from "constants/externalResources";
import {
  DefaultSectionToRepoMutation,
  DefaultSectionToRepoMutationVariables,
  ProjectSettingsSection,
} from "gql/generated/types";
import { DEFAULT_SECTION_TO_REPO } from "gql/mutations";
import styles from "./DefaultSectionToRepoModal.module.css";

interface Props {
  handleClose: () => void;
  open: boolean;
  projectId: string;
  section: ProjectSettingsSection;
}

export const DefaultSectionToRepoModal = ({
  handleClose,
  open,
  projectId,
  section,
}: Props) => {
  const dispatchToast = useToastContext();
  const { sendEvent } = useProjectSettingsAnalytics();

  const [defaultSectionToRepo] = useMutation<
    DefaultSectionToRepoMutation,
    DefaultSectionToRepoMutationVariables
  >(DEFAULT_SECTION_TO_REPO, {
    onCompleted() {
      dispatchToast.success("Successfully defaulted page to repo");
    },
    onError(err) {
      dispatchToast.error(
        `There was an error defaulting to repo: ${err.message}`,
      );
    },
    refetchQueries: ["ProjectSettings", "RepoSettings"],
  });

  const onConfirm = () => {
    defaultSectionToRepo({ variables: { projectId, section } });
    sendEvent({
      name: "Clicked default section to repo button",
      section,
    });
    handleClose();
  };

  return (
    <DialogRoot
      isOpen={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          handleClose();
        }
      }}
    >
      <AlertDialog
        data-testid="default-to-repo-modal"
        requiredInputText="confirm"
        variant={AlertDialogVariant.Danger}
      >
        <Text slot="title">
          Are you sure you want to default all settings in this section to the
          repo settings?
        </Text>
        <Content>
          <Body className={styles.warning}>
            This operation is not reversible and will overwrite any existing
            project settings! Read more{" "}
            <Link
              href={projectSettingsRepoSettingsDocumentationUrl}
              linkStyle="internal"
              rel="noopener noreferrer"
              target="_blank"
            >
              here.
            </Link>
          </Body>
          <Body>
            Settings will continue to be modifiable at the project level.
          </Body>
        </Content>
        <Button slot="cancel">Cancel</Button>
        <Button onPress={onConfirm} slot="action">
          Confirm
        </Button>
      </AlertDialog>
    </DialogRoot>
  );
};
