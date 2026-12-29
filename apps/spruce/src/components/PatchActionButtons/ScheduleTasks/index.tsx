import { useState } from "react";
import { Button } from "@via-ds/components/button";
import { useVersionAnalytics } from "analytics";
import { ScheduleTasksDrawer } from "components/ScheduleTasksDrawer";

interface ScheduleTasksProps {
  versionId: string;
  disabled?: boolean;
}
export const ScheduleTasks: React.FC<ScheduleTasksProps> = ({
  disabled = false,
  versionId,
}) => {
  const [open, setOpen] = useState(false);
  const { sendEvent } = useVersionAnalytics(versionId);

  return (
    <>
      <Button
        data-testid="schedule-patch"
        isDisabled={disabled}
        onPress={() => {
          sendEvent({ name: "Viewed schedule tasks modal" });
          setOpen(true);
        }}
        size="small"
      >
        Schedule
      </Button>
      <ScheduleTasksDrawer
        open={open}
        setOpen={setOpen}
        versionId={versionId}
      />
    </>
  );
};
