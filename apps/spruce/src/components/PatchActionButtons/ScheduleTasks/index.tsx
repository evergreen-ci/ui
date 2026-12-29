import { useState } from "react";
import { Button } from "@via-ds/components/button";
import { useVersionAnalytics } from "analytics";
import { DisabledButtonTooltip } from "components/DisabledButtonTooltip";
import { ScheduleTasksDrawer } from "components/ScheduleTasksDrawer";
import { DISABLED_PROJECT_MESSAGE } from "utils/disabledProject";

interface ScheduleTasksProps {
  versionId: string;
  isProjectDisabled?: boolean;
}
export const ScheduleTasks: React.FC<ScheduleTasksProps> = ({
  isProjectDisabled = false,
  versionId,
}) => {
  const [open, setOpen] = useState(false);
  const { sendEvent } = useVersionAnalytics(versionId);

  return (
    <>
      <DisabledButtonTooltip
        isDisabled={isProjectDisabled}
        reason={DISABLED_PROJECT_MESSAGE}
      >
        <Button
          data-testid="schedule-patch"
          isDisabled={isProjectDisabled}
          onPress={() => {
            sendEvent({ name: "Viewed schedule tasks modal" });
            setOpen(true);
          }}
          size="small"
        >
          Schedule
        </Button>
      </DisabledButtonTooltip>
      <ScheduleTasksDrawer
        open={open}
        setOpen={setOpen}
        versionId={versionId}
      />
    </>
  );
};
