import { useMutation } from "@apollo/client/react";
import styled from "@emotion/styled";
import { Variant } from "@leafygreen-ui/button";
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

  const [fileJiraTicket, { called, loading: loadingFileJiraTicket }] =
    useMutation<
      BuildBaronCreateTicketMutation,
      BuildBaronCreateTicketMutationVariables
    >(FILE_JIRA_TICKET, {
      onCompleted: () => {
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
        // It would be really nice to optimistically show a ticket entry skeleton
        setTimeout(() => observableQuery.refetch(), 1500);
        // Query again just in case the ticket was slow to create
        setTimeout(() => observableQuery.refetch(), 5000);
      },
    });

  const annotationAnalytics = useAnnotationAnalytics();
  const onClickFile = () => {
    annotationAnalytics.sendEvent({ name: "Created build baron ticket" });
    fileJiraTicket({ variables: { opts: { taskId, execution } } });
  };

  return (
    <Container>
      <Popconfirm
        confirmDisabled={loadingFileJiraTicket}
        data-testid="file-ticket-popconfirm"
        onConfirm={onClickFile}
        side="right"
        trigger={
          <PlusButton
            data-testid="file-ticket-button"
            variant={Variant.Primary}
          >
            {called ? "File another ticket" : "File failure ticket"}
          </PlusButton>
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
