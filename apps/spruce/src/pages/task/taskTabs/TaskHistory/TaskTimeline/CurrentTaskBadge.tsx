import { Badge, BadgeVariant } from "@via-ds/components/badge";
import styles from "./CurrentTaskBadge.module.css";

interface CurrentTaskBadgeProps {
  isCurrentTask: boolean;
  isPatch: boolean;
}

const CurrentTaskBadge: React.FC<CurrentTaskBadgeProps> = ({
  isCurrentTask,
  isPatch,
}) =>
  isCurrentTask ? (
    <>
      <Badge className={styles.badge} variant={BadgeVariant.Info}>
        {isPatch ? "Base" : "This"} Task
      </Badge>
      <div className={styles.dot} />
    </>
  ) : null;

export const currentBadgeHoverClassName = styles.hoverGroup;

export default CurrentTaskBadge;
