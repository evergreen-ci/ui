import { useState } from "react";
import { Button } from "@via-ds/components/button";
import { Size } from "@via-ds/components/types";
import { useTaskAnalytics } from "analytics";
import { NotificationModalSource } from "types/subscription";
import { TaskNotificationModal } from "./TaskNotificationModal";

interface Props {
  buttonSize?: Size;
  source?: NotificationModalSource;
  taskId: string;
}

export const NotifyMeButton: React.FC<Props> = ({
  buttonSize = Size.Small,
  source = NotificationModalSource.NotifyMeButton,
  taskId,
}) => {
  const taskAnalytics = useTaskAnalytics();
  const [isVisibleModal, setIsVisibleModal] = useState(false);

  return (
    <>
      <Button
        key="notifications"
        data-testid="notify-task"
        onPress={() => {
          taskAnalytics.sendEvent({
            name: "Viewed notification modal",
            "notification.source": source,
          });
          setIsVisibleModal(true);
        }}
        size={buttonSize}
      >
        Notify me
      </Button>
      <TaskNotificationModal
        onCancel={() => setIsVisibleModal(false)}
        source={source}
        taskId={taskId}
        visible={isVisibleModal}
      />
    </>
  );
};
