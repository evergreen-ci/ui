import { useEffect, useRef, useState } from "react";
import { skipToken, useQuery } from "@apollo/client/react";
import { Button } from "@via-ds/components/button";
import {
  Popover,
  PopoverFrame,
  PopoverFrameVariant,
  PopoverRoot,
} from "@via-ds/components/popover";
import { Skeleton } from "@via-ds/components/skeleton";
import { Text } from "@via-ds/components/typography";
import Chart from "@via-ds/icons/Chart";
import { taskStatusToCopy } from "@evg-ui/lib/constants/task";
import { useOnClickOutside } from "@evg-ui/lib/hooks";
import { TaskStatus } from "@evg-ui/lib/types/task";
import { Divider } from "components/styles";
import { TaskBox } from "components/TaskBox";
import {
  WaterfallTaskStatsQuery,
  WaterfallTaskStatsQueryVariables,
} from "gql/generated/types";
import { WATERFALL_TASK_STATS } from "gql/queries";
import { walkthroughSteps, waterfallGuideId } from "./constants";
import styles from "./TaskStatsTooltip.module.css";
import { Version } from "./types";

export const TaskStatsTooltip: React.FC<
  Pick<Version, "id"> & {
    isFirstVersion: boolean;
  }
> = ({ id, isFirstVersion }) => {
  const [open, setOpen] = useState(false);
  const arrowRef = useRef<SVGSVGElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const { data, loading } = useQuery<
    WaterfallTaskStatsQuery,
    WaterfallTaskStatsQueryVariables
  >(
    WATERFALL_TASK_STATS,
    open
      ? {
          variables: { versionId: id },
          fetchPolicy: "no-cache",
        }
      : skipToken,
  );

  const isLoading = loading && !data;

  useOnClickOutside([buttonRef, popoverRef], () => setOpen(false));

  useEffect(() => {
    if (!open) return;

    const closeOnFocusOutside = (event: FocusEvent) => {
      if (
        !buttonRef.current?.contains(event.target as Node) &&
        !popoverRef.current?.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("focusin", closeOnFocusOutside);
    return () => document.removeEventListener("focusin", closeOnFocusOutside);
  }, [open]);

  const totalTaskCount =
    data?.version?.taskStatusStats?.counts?.reduce(
      (total, { count }) => total + count,
      0,
    ) ?? 0;

  const buttonContainerProps = isFirstVersion
    ? { [waterfallGuideId]: walkthroughSteps[5].targetId }
    : {};

  return (
    <PopoverRoot
      align="end"
      arrowRef={arrowRef}
      isNonModal
      isOpen={open}
      onOpenChange={setOpen}
      side="right"
      triggerType="dialog"
    >
      <div className={styles.buttonContainer}>
        <Button
          ref={buttonRef}
          aria-label="Show task stats"
          data-testid="task-stats-tooltip-button"
          size="small"
          variant="tertiary"
          {...buttonContainerProps}
        >
          <Chart />
        </Button>
      </div>
      <Popover ref={popoverRef}>
        <div data-testid="task-stats-tooltip">
          <PopoverFrame
            className={styles.popover}
            hasArrow
            variant={PopoverFrameVariant.Inverse}
          >
            {isLoading ? (
              <Skeleton isLoading>
                <Text>Loading task stats</Text>
              </Skeleton>
            ) : (
              <table>
                <tbody>
                  {data?.version?.taskStatusStats?.counts?.map(
                    ({ count, status }) => (
                      <tr key={`task_stats_row_${status}`}>
                        <td className={`${styles.cell} ${styles.count}`}>
                          {count}
                        </td>
                        <td className={styles.cell}>
                          <TaskBox status={status as TaskStatus} />
                        </td>
                        <td className={styles.cell}>
                          {taskStatusToCopy[status as TaskStatus]}
                        </td>
                      </tr>
                    ),
                  )}
                  <tr>
                    <td className={styles.cell} colSpan={3}>
                      <Divider />
                    </td>
                  </tr>
                  <tr>
                    <td className={`${styles.cell} ${styles.count}`}>
                      {totalTaskCount}
                    </td>
                    <td className={styles.cell} colSpan={2}>
                      Total tasks
                    </td>
                  </tr>
                </tbody>
              </table>
            )}
          </PopoverFrame>
        </div>
      </Popover>
    </PopoverRoot>
  );
};
