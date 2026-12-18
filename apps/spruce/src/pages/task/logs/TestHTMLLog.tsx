import { useMemo, useRef } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { getEvergreenTestLogURL } from "@evg-ui/lib/constants/logURLTemplates";
import styles from "./HTMLLog.module.css";
import { LogSkeleton } from "./LogSkeleton";
import { useHTMLLogStream } from "./useHTMLLogStream";
import { validateTestLogParams } from "./utils";

export const TestHTMLLog: React.FC = () => {
  const { taskId } = useParams<{ taskId: string }>();
  const [searchParams] = useSearchParams();
  const containerRef = useRef<HTMLPreElement | null>(null);

  const execution = searchParams.get("execution");
  const testName = searchParams.get("testName");
  const groupId = searchParams.get("groupId");

  const url = useMemo(() => {
    try {
      const params = validateTestLogParams(taskId, execution, testName);
      return getEvergreenTestLogURL(
        params.taskId,
        params.execution,
        params.testName,
        {
          text: true,
          groupID: groupId || undefined,
        },
      );
    } catch {
      return null;
    }
  }, [taskId, execution, testName, groupId]);

  const { error, isLoading } = useHTMLLogStream({
    url,
    containerRef,
  });

  if (error) {
    return (
      <div className={styles.container}>
        <div>Error loading log: {error.message}</div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {isLoading && <LogSkeleton />}
      <pre ref={containerRef} />
    </div>
  );
};
