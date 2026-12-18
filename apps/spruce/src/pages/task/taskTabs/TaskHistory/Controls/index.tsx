import { Button } from "@via-ds/components/button";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@via-ds/components/segmented-control";
import { H4 } from "@via-ds/components/typography";
import Cookies from "js-cookie";
import { useQueryParams } from "@evg-ui/lib/hooks";
import { useTaskHistoryAnalytics } from "analytics";
import { DateFilter } from "components/DateFilter";
import { TASK_HISTORY_INACTIVE_COMMITS_VIEW } from "constants/cookies";
import {
  walkthroughDateFilterProps,
  walkthroughInactiveViewProps,
  walkthroughJumpButtonProps,
} from "../constants";
import { useTaskHistoryContext } from "../context";
import { TaskHistoryOptions, ViewOptions } from "../types";
import styles from "./index.module.css";

interface ControlsProps {
  date: string;
  setViewOption: (v: ViewOptions) => void;
  viewOption: ViewOptions;
}

export const Controls: React.FC<ControlsProps> = ({
  date,
  setViewOption,
  viewOption,
}) => {
  const { isPatch } = useTaskHistoryContext();
  const [queryParams, setQueryParams] = useQueryParams();
  const { sendEvent } = useTaskHistoryAnalytics();

  return (
    <div className={styles.container}>
      <div className={styles.leftContainer}>
        <H4>Task History Overview</H4>
        <DateFilter
          dataProps={walkthroughDateFilterProps}
          onChange={(newDate) => {
            sendEvent({
              name: "Filtered by date",
              date: newDate,
            });
            setQueryParams({
              ...queryParams,
              [TaskHistoryOptions.Direction]: undefined,
              [TaskHistoryOptions.CursorID]: undefined,
              [TaskHistoryOptions.IncludeCursor]: undefined,
              [TaskHistoryOptions.Date]: newDate,
            });
          }}
          size="small"
          value={date}
        />
        <Button
          data-testid="jump-to-this-task-button"
          onPress={() => {
            sendEvent({
              name: "Clicked jump to this task button",
            });
            setQueryParams({
              ...queryParams,
              [TaskHistoryOptions.Direction]: undefined,
              [TaskHistoryOptions.CursorID]: undefined,
              [TaskHistoryOptions.IncludeCursor]: undefined,
              [TaskHistoryOptions.Date]: undefined,
            });
          }}
          size="small"
          {...walkthroughJumpButtonProps}
        >
          Jump to {isPatch ? "base task" : "this task"}
        </Button>
      </div>
      <SegmentedControl
        aria-controls="[data-testid='task-timeline']"
        label="Inactive Commits"
        onChange={(t) => {
          sendEvent({
            name: "Toggled inactive tasks view",
            expanded: t === ViewOptions.Expanded,
          });
          setViewOption(t as ViewOptions);
          Cookies.set(TASK_HISTORY_INACTIVE_COMMITS_VIEW, String(t));
        }}
        size="small"
        value={viewOption}
        {...walkthroughInactiveViewProps}
      >
        <SegmentedControlItem
          data-testid="collapsed-option"
          value={ViewOptions.Collapsed}
        >
          Collapse
        </SegmentedControlItem>
        <SegmentedControlItem
          data-testid="expanded-option"
          value={ViewOptions.Expanded}
        >
          Expand
        </SegmentedControlItem>
      </SegmentedControl>
    </div>
  );
};
