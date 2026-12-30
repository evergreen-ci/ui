import { Suspense, useState } from "react";
import { useQuery } from "@apollo/client/react";
import { Skeleton } from "@via-ds/components/skeleton";
import { Body } from "@via-ds/components/typography";
import { useErrorToast } from "@evg-ui/lib/hooks";
import {
  BuildBaronQuery,
  BuildBaronQueryVariables,
  Note,
} from "gql/generated/types";
import { BUILD_BARON } from "gql/queries";
import AnnotationNote from "./AnnotationNote";
import { TicketsTitle } from "./BBComponents";
import AnnotationCreatedTickets from "./CreatedTicketsTable/AnnotationCreatedTickets";
import FileTicketButton from "./FileTicketButton";
import AnnotationTickets from "./Issues/AnnotationTickets";
import JiraIssueTable from "./JiraIssueTable";
import JiraTicketList from "./JiraTicketList";

interface Props {
  execution: number;
  note?: Note | null;
  taskId: string;
  ticketCreateProject: string;
  ticketSearchProjects: string[];
  userCanModify: boolean;
}

const BuildBaronSkeleton: React.FC = () => (
  <Skeleton isLoading>
    <Body>Loading Build Baron information</Body>
    <Body>Loading Build Baron information</Body>
    <Body>Loading Build Baron information</Body>
  </Skeleton>
);

const BuildBaron: React.FC<Props> = ({
  execution,
  note,
  taskId,
  ticketCreateProject,
  ticketSearchProjects,
  userCanModify,
}) => {
  const { data, error, loading } = useQuery<
    BuildBaronQuery,
    BuildBaronQueryVariables
  >(BUILD_BARON, {
    errorPolicy: "all",
    variables: {
      execution,
      includeAnnotationCreatedIssues: true,
      includeCreatedTickets: true,
      taskId,
    },
  });
  useErrorToast(error, "There was an error loading Build Baron information");

  const [selectedRowKey, setSelectedRowKey] = useState("");
  const annotation = data?.task?.annotation;
  const annotationCreatedIssues = annotation?.createdIssues ?? [];
  const createdTickets = data?.task?.buildBaronCreatedTickets ?? [];
  const isLoading = !data && loading;
  if (isLoading) {
    return <BuildBaronSkeleton />;
  }

  return (
    <div data-testid="build-baron-content">
      {!!ticketCreateProject && (
        <FileTicketButton
          execution={execution}
          taskId={taskId}
          ticketCreateProject={ticketCreateProject}
        />
      )}
      {(createdTickets.length > 0 || annotationCreatedIssues.length > 0) && (
        <>
          <TicketsTitle>Tickets Created From This Task</TicketsTitle>
          <JiraTicketList jiraIssues={createdTickets} />
          <AnnotationCreatedTickets tickets={annotationCreatedIssues} />
        </>
      )}
      <AnnotationNote
        execution={execution}
        note={note}
        taskId={taskId}
        userCanModify={userCanModify}
      />
      {/* Issues */}
      <AnnotationTickets
        execution={execution}
        isIssue
        loading={loading}
        selectedRowKey={selectedRowKey}
        setSelectedRowKey={setSelectedRowKey}
        taskId={taskId}
        tickets={annotation?.issues ?? []}
        userCanModify={userCanModify}
      />
      {/* Suspected Issues */}
      <AnnotationTickets
        execution={execution}
        isIssue={false}
        loading={loading}
        selectedRowKey={selectedRowKey}
        setSelectedRowKey={setSelectedRowKey}
        taskId={taskId}
        tickets={annotation?.suspectedIssues ?? []}
        userCanModify={userCanModify}
      />
      {!!ticketSearchProjects.length && (
        <Suspense fallback={<BuildBaronSkeleton />}>
          <JiraIssueTable execution={execution} taskId={taskId} />
        </Suspense>
      )}
    </div>
  );
};

export default BuildBaron;
