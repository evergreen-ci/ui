import { useQuery } from "@apollo/client/react";
import { Select, SelectItem } from "@via-ds/components/select";
import { Text } from "@via-ds/components/typography";
import { ExecutionStatusIcon } from "components/ExecutionStatusIcon";
import {
  TaskAllExecutionsQuery,
  TaskAllExecutionsQueryVariables,
} from "gql/generated/types";
import { TASK_ALL_EXECUTIONS } from "gql/queries";
import { useDateFormat } from "hooks";
import { formatZeroIndexForDisplay } from "utils/numbers";
import styles from "./ExecutionSelector.module.css";

interface ExecutionSelectorProps {
  currentExecution: number;
  latestExecution: number | null;
  taskId: string;
  updateExecution: (execution: number) => void;
}

const ExecutionSelector: React.FC<ExecutionSelectorProps> = ({
  currentExecution,
  latestExecution,
  taskId,
  updateExecution,
}) => {
  const { data, loading } = useQuery<
    TaskAllExecutionsQuery,
    TaskAllExecutionsQueryVariables
  >(TASK_ALL_EXECUTIONS, {
    variables: { taskId },
  });
  const allExecutions = data?.taskAllExecutions;

  const getDateCopy = useDateFormat();

  return (
    <Select
      key={currentExecution}
      aria-label="Execution Select"
      className={styles.select}
      data-testid="execution-select"
      isDisabled={loading}
      onChange={(val) => {
        updateExecution(Number(val));
      }}
      size="small"
      value={currentExecution.toString()}
    >
      {allExecutions?.map(
        ({ activatedTime, displayStatus, execution, ingestTime }) => {
          const dateCopy = getDateCopy(
            activatedTime ?? ingestTime ?? new Date(),
            { omitTimezone: true },
          );
          const formattedIndex = formatZeroIndexForDisplay(execution);
          const optionText =
            execution === latestExecution
              ? `Execution ${formattedIndex} (latest)`
              : `Execution ${formattedIndex}`;
          return (
            <SelectItem
              key={execution}
              data-testid={`execution-${execution}`}
              id={execution.toString()}
              textValue={optionText}
            >
              <ExecutionStatusIcon status={displayStatus} />
              <Text>{optionText}</Text>
              <Text slot="description">{dateCopy}</Text>
            </SelectItem>
          );
        },
      )}
    </Select>
  );
};

export default ExecutionSelector;
