import { Link } from "@via-ds/components/typography";
import { MetadataItem } from "components/MetadataCard";
import { getTaskRoute, getVersionRoute } from "constants/routes";
import { AbortInfo } from "gql/generated/types";

export const AbortMessage: React.FC<AbortInfo> = ({
  buildVariantDisplayName,
  newVersion,
  prClosed,
  taskDisplayName,
  taskID,
  user,
}) =>
  user ? (
    <MetadataItem label="Aborted by">
      {user}{" "}
      {taskID && buildVariantDisplayName && taskDisplayName && (
        <span>
          because of failing task{" "}
          <Link
            data-testid="abort-message-failing-task"
            href={getTaskRoute(taskID)}
          >
            {`${buildVariantDisplayName}: ${taskDisplayName}`}
          </Link>
        </span>
      )}
      {newVersion && (
        <span>
          because of a new version{" "}
          <Link
            data-testid="abort-message-new-version"
            href={getVersionRoute(newVersion)}
          >
            {newVersion}
          </Link>
        </span>
      )}
      {prClosed && <span>because the GitHub PR was closed</span>}
    </MetadataItem>
  ) : null;
