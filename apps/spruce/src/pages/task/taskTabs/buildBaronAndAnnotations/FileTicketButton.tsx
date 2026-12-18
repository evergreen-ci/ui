import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { Button, ButtonVariant } from "@via-ds/components/button";
import Popconfirm from "@evg-ui/lib/components/Popconfirm";
import { useToastContext } from "@evg-ui/lib/context/toast";
import { useAnnotationAnalytics } from "analytics";
import {
  BuildBaronCreateTicketMutation,
  BuildBaronCreateTicketMutationVariables,
} from "gql/generated/types";
import { FILE_JIRA_TICKET } from "gql/mutations";
import { ButtonWrapper } from "./BBComponents";
import styles from "./FileTicketButton.module.css";

interface FileTicketProps {
  taskId: string;
  execution: number;
}

const FileTicketButton: React.FC<FileTicketProps> = ({ execution, taskId }) => {
  const dispatchToast = useToastContext();

  const [fileJiraTicket, { loading: loadingFileJiraTicket }] = useMutation<
    BuildBaronCreateTicketMutation,
    BuildBaronCreateTicketMutationVariables
  >(FILE_JIRA_TICKET, {
    onCompleted: () => {
      setButtonText("File another ticket");
      dispatchToast.success(`Successfully requested ticket`);
    },
    onError(error) {
      dispatchToast.error(
        `There was an error filing the ticket: ${error.message}`,
      );
    },
    refetchQueries: ["BuildBaron"],
  });

  const [buttonText, setButtonText] = useState<string>("File ticket");
  const annotationAnalytics = useAnnotationAnalytics();
  const onClickFile = () => {
    annotationAnalytics.sendEvent({ name: "Created build baron ticket" });
    fileJiraTicket({ variables: { opts: { taskId, execution } } });
  };

  return (
    <div className={styles.container}>
      <ButtonWrapper>
        <Popconfirm
          confirmDisabled={loadingFileJiraTicket}
          data-testid="file-ticket-popconfirm"
          onConfirm={onClickFile}
          side="right"
          trigger={
            <Button
              data-testid="file-ticket-button"
              size="small"
              variant={ButtonVariant.Primary}
            >
              {buttonText}
            </Button>
          }
        >
          Do you want to create a failure ticket for this task?
        </Popconfirm>
      </ButtonWrapper>
    </div>
  );
};

export default FileTicketButton;
