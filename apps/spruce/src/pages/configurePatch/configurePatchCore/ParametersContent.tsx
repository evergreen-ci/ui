import { Badge, BadgeVariant, Text } from "@via-ds/components";
import { EditableTagField } from "components/EditableTagField";
import { ParameterInput, SchedulePatchMutation } from "gql/generated/types";
import styles from "./ParametersContent.module.css";

interface Props {
  patchActivated: boolean;
  patchParameters: SchedulePatchMutation["schedulePatch"]["parameters"];
  setPatchParams: (p: ParameterInput[]) => void;
}

export const ParametersContent: React.FC<Props> = ({
  patchActivated,
  patchParameters,
  setPatchParams,
}) => (
  <div className={styles.paramsContainer}>
    {patchActivated ? (
      <>
        <Text data-testid="parameters-disclaimer">
          Parameters cannot be added or modified once a patch is configured.
        </Text>
        {patchParameters && (
          <div className={styles.existingParamsContainer}>
            {patchParameters.map((param) => (
              <Badge
                key={param.key}
                className={styles.badge}
                data-testid={`badge-${param.key}`}
                variant={BadgeVariant.Status}
              >
                {param.key}: {param.value}
              </Badge>
            ))}
          </div>
        )}
      </>
    ) : (
      <EditableTagField
        buttonText="Add parameter"
        inputTags={patchParameters}
        onChange={setPatchParams}
      />
    )}
  </div>
);
