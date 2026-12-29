import { useMutation } from "@apollo/client/react";
import { Text } from "@via-ds/components/typography";
import { useToastContext } from "@evg-ui/lib/context/toast";
import { useVersionAnalytics } from "analytics";
import { DropdownItem } from "components/ButtonDropdown";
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
    <DropdownItem
      isDisabled={disabled}
      onAction={() => {
        sendEvent({ name: "Clicked refresh GitHub statuses button" });
        refreshGitHubStatuses({ variables: { versionId } });
      }}
      textValue="Refresh GitHub statuses"
    >
      Refresh GitHub statuses
      <Text slot="description">
        Equivalent to &quot;evergreen refresh&quot;
      </Text>
    </DropdownItem>
  );
};
