import { useMemo, useRef } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { constructEvergreenTaskLogURL } from "@evg-ui/lib/constants/logURLTemplates";
import styles from "./HTMLLog.module.css";
import { LogSkeleton } from "./LogSkeleton";
import { useHTMLLogStream } from "./useHTMLLogStream";
import { validateTaskLogParams } from "./utils";

export const HTMLLog: React.FC = () => {
  const { taskId } = useParams<{ taskId: string }>();
  const [searchParams] = useSearchParams();
  const containerRef = useRef<HTMLPreElement | null>(null);

  const execution = searchParams.get("execution");
  const origin = searchParams.get("origin");

  const url = useMemo(() => {
    try {
      const params = validateTaskLogParams(taskId, execution, origin);
      return constructEvergreenTaskLogURL(
        params.taskId,
        params.execution,
        params.origin,
        {
          text: true,
          priority: true,
        },
      );
    } catch {
      return null;
    }
  }, [taskId, execution, origin]);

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
