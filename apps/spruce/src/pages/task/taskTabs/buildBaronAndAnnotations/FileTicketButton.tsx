import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import styled from "@emotion/styled";
import { Variant } from "@leafygreen-ui/button";
import { Text } from "@via-ds/components/typography";
import Popconfirm from "@evg-ui/lib/components/Popconfirm";
import { size } from "@evg-ui/lib/constants/tokens";
import { useToastContext } from "@evg-ui/lib/context/toast";
import { useAnnotationAnalytics } from "analytics";
import { PlusButton } from "components/Buttons";
import {
  BuildBaronCreateTicketMutation,
  BuildBaronCreateTicketMutationVariables,
} from "gql/generated/types";
import { FILE_JIRA_TICKET } from "gql/mutations";
import { ButtonWrapper } from "./BBComponents";

interface FileTicketProps {
  taskId: string;
  ticketCreateProject: string;
  execution: number;
}

const FileTicketButton: React.FC<FileTicketProps> = ({
  execution,
  taskId,
  ticketCreateProject,
}) => {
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
    onQueryUpdated(observableQuery) {
      // Because the Jira ticket is created via job and not synchronously, wait a moment before updating the list of tickets
      setTimeout(() => observableQuery.refetch(), 1000);
    },
  });

  const [buttonText, setButtonText] = useState<string>("File ticket");
  const annotationAnalytics = useAnnotationAnalytics();
  const onClickFile = () => {
    annotationAnalytics.sendEvent({ name: "Created build baron ticket" });
    fileJiraTicket({ variables: { opts: { taskId, execution } } });
  };

  return (
    <Container>
      <Text textStyle="subtitle">Create a New Ticket</Text>
      <Popconfirm
        confirmDisabled={loadingFileJiraTicket}
        data-testid="file-ticket-popconfirm"
        onConfirm={onClickFile}
        side="right"
        trigger={
          <ButtonWrapper>
            <PlusButton
              data-testid="file-ticket-button"
              variant={Variant.Primary}
            >
              {buttonText}
            </PlusButton>
          </ButtonWrapper>
        }
      >
        Do you want to create a failure ticket for this task in the{" "}
        {ticketCreateProject} project on Jira?
      </Popconfirm>
    </Container>
  );
};

const Container = styled.div`
  margin-bottom: ${size.m};
`;

export default FileTicketButton;
