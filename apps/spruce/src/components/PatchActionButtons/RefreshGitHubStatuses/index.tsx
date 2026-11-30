import { useMutation } from "@apollo/client/react";
import { MenuItem } from "@leafygreen-ui/menu";
import { useToastContext } from "@evg-ui/lib/context/toast";
import { useVersionAnalytics } from "analytics";
import {
  RefreshGithubStatusesMutation,
  RefreshGithubStatusesMutationVariables,
} from "gql/generated/types";
import { REFRESH_GITHUB_STATUSES } from "gql/mutations";

interface Props {
  disabled: boolean;
  versionId: string;
}

export const RefreshGitHubStatuses: React.FC<Props> = ({
  disabled,
  versionId,
}) => {
  const dispatchToast = useToastContext();
  const { sendEvent } = useVersionAnalytics(versionId);

  const [refreshGitHubStatuses] = useMutation<
    RefreshGithubStatusesMutation,
    RefreshGithubStatusesMutationVariables
  >(REFRESH_GITHUB_STATUSES, {
    onCompleted: () => {
      dispatchToast.success(`Triggered job to refresh GitHub statuses.`);
    },
    onError: (err) => {
      dispatchToast.error(`Unable to refresh GitHub statuses: ${err.message}`);
    },
  });

  return (
    <MenuItem
      data-testid="refresh-github-statuses"
      description="Re-send this version's statuses to GitHub."
      disabled={disabled}
      onClick={() => {
        sendEvent({ name: "Clicked refresh GitHub statuses button" });
        refreshGitHubStatuses({ variables: { versionId } });
      }}
    >
      Refresh GitHub statuses
    </MenuItem>
  );
};
