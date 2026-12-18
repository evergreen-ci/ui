import { Checkbox, Text } from "@via-ds/components";
import { VariantTask } from "gql/generated/types";
import styles from "../index.module.css";
import { CheckboxState } from "../types";

interface DisabledVariantTasksListProps {
  "data-testid": string;
  status: CheckboxState;
  variantTasks: VariantTask[];
}

const DisabledVariantTasksList: React.FC<DisabledVariantTasksListProps> = ({
  "data-testid": dataTestId,
  status,
  variantTasks,
}) => (
  <>
    {variantTasks.map(({ name, tasks }) => (
      <div key={`variant_${name}`}>
        <Text>{name}</Text>
        <div className={styles.taskGrid}>
          {tasks.map((taskName) => (
            <Checkbox
              key={`${name}-${taskName}`}
              data-testid={dataTestId}
              isDisabled
              isSelected={status === CheckboxState.Checked}
            >
              <span className={styles.readOnlyTaskName}>{taskName}</span>
            </Checkbox>
          ))}
        </div>
      </div>
    ))}
  </>
);

export default DisabledVariantTasksList;
