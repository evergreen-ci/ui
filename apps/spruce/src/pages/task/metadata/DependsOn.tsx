import { Badge, BadgeVariant } from "@via-ds/components/badge";
import { Disclaimer } from "@via-ds/components/typography";
import Calendar from "@via-ds/icons/Calendar";
import Checkmark from "@via-ds/icons/Checkmark";
import Refresh from "@via-ds/icons/Refresh";
import X from "@via-ds/icons/X";
import { StyledRouterLink } from "@evg-ui/lib/components/styles";
import { getTaskRoute } from "constants/routes";
import { MetStatus, RequiredStatus } from "gql/generated/types";
import styles from "./DependsOn.module.css";

interface Props {
  buildVariant: string;
  metStatus: MetStatus;
  requiredStatus: RequiredStatus;
  name: string;
  taskId: string;
}
export const DependsOn: React.FC<Props> = ({
  buildVariant,
  metStatus,
  name,
  requiredStatus,
  taskId,
}) => (
  <div className={styles.dependsOnWrapper}>
    <div className={styles.leftContainer}>{metStatusToIcon[metStatus]}</div>
    <div className={styles.rightContainer}>
      <StyledRouterLink data-testid="depends-on-link" to={getTaskRoute(taskId)}>
        {name}
      </StyledRouterLink>
      <Disclaimer className={styles.subtitle}>in {buildVariant}</Disclaimer>
      {requiredStatusToBadge[requiredStatus]}
    </div>
  </div>
);

const metStatusToIcon = {
  [MetStatus.Started]: <Refresh fill="var(--via-color-icon-warning)" />,
  [MetStatus.Met]: <Checkmark fill="var(--via-color-icon-success)" />,
  [MetStatus.Unmet]: <X fill="var(--via-color-icon-error)" />,
  [MetStatus.Pending]: <Calendar fill="var(--via-color-icon-primary)" />,
};

const requiredStatusToBadge = {
  [RequiredStatus.MustFail]: (
    <Badge className={styles.badge} variant={BadgeVariant.Error}>
      Must fail
    </Badge>
  ),
  [RequiredStatus.MustFinish]: (
    <Badge className={styles.badge} variant={BadgeVariant.Info}>
      Must finish
    </Badge>
  ),
  [RequiredStatus.MustSucceed]: (
    <Badge className={styles.badge} variant={BadgeVariant.Success}>
      Must succeed
    </Badge>
  ),
};
