import { useState } from "react";
import styled from "@emotion/styled";
import { Description } from "@leafygreen-ui/typography";
import { InfoSprinkle } from "@via-ds/components/info-sprinkle";
import { size } from "@evg-ui/lib/constants/tokens";
import { PlusButton } from "components/Buttons";
import { Divider } from "components/styles";
import { IssueLink } from "gql/generated/types";
import { AddIssueModal } from "../AddIssueModal";
import AnnotationTicketsList from "../AnnotationTicketsList";
import { TicketsTitle } from "../BBComponents";

interface AnnotationTicketsProps {
  tickets: IssueLink[];
  taskId: string;
  execution: number;
  isIssue: boolean;
  userCanModify: boolean;
  selectedRowKey: string;
  setSelectedRowKey: (selectedRowKey: string) => void;
  loading: boolean;
}

const AnnotationTickets: React.FC<AnnotationTicketsProps> = ({
  execution,
  isIssue,
  loading,
  selectedRowKey,
  setSelectedRowKey,
  taskId,
  tickets,
  userCanModify,
}) => {
  const title = isIssue ? "Issues" : "Suspected Issues";
  const description = isIssue
    ? "This section displays tickets that are explicitly linked to this task. If a ticket is linked here, the task will be marked as a Known Issue."
    : "This section displays tickets linked to similar failures or tasks that exhibit similar failures. Reviewing similar failures can help you determine whether this task shares the same underlying symptoms.";
  const buttonText = isIssue ? "Add issue" : "Add suspected issue";

  const [isAddAnnotationModalVisible, setIsAddAnnotationModalVisible] =
    useState<boolean>(false);

  const handleAdd = () => {
    setIsAddAnnotationModalVisible(true);
  };
  return (
    <>
      <TicketsTitle>{title}</TicketsTitle>
      <Description>{description}</Description>
      <ButtonContainer>
        <PlusButton
          data-testid={
            isIssue ? "add-issue-button" : "add-suspected-issue-button"
          }
          isDisabled={!userCanModify}
          onPress={handleAdd}
        >
          {buttonText}
        </PlusButton>
        {!userCanModify && (
          <InfoSprinkle
            aria-label={`Why ${buttonText.toLowerCase()} is unavailable`}
          >
            You are not authorized to edit failure details.
          </InfoSprinkle>
        )}
      </ButtonContainer>
      {tickets.length > 0 && (
        <AnnotationTicketsList
          execution={execution}
          isIssue={isIssue}
          jiraIssues={tickets}
          loading={loading}
          selectedRowKey={selectedRowKey}
          setSelectedRowKey={setSelectedRowKey}
          taskId={taskId}
          userCanModify={userCanModify}
        />
      )}
      <AddIssueModal
        closeModal={() => setIsAddAnnotationModalVisible(false)}
        data-testid="addIssueModal"
        execution={execution}
        isIssue={isIssue}
        setSelectedRowKey={setSelectedRowKey}
        taskId={taskId}
        visible={isAddAnnotationModalVisible}
      />
      <Divider />
    </>
  );
};

const ButtonContainer = styled.div`
  display: flex;
  align-items: center;
  gap: ${size.xxs};
  margin: ${size.xs} 0;
`;

export default AnnotationTickets;
