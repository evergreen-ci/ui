import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { Banner } from "@via-ds/components/banner";
import { Button } from "@via-ds/components/button";
import { TextField } from "@via-ds/components/text-field";
import { Text } from "@via-ds/components/typography";
import Cookies from "js-cookie";
import Popconfirm from "@evg-ui/lib/components/Popconfirm";
import { CharKey } from "@evg-ui/lib/constants/keys";
import { useToastContext } from "@evg-ui/lib/context/toast";
import { SLACK_NOTIFICATION_BANNER } from "constants/cookies";
import {
  UpdateUserSettingsMutation,
  UpdateUserSettingsMutationVariables,
} from "gql/generated/types";
import { UPDATE_USER_SETTINGS } from "gql/mutations";
import { useUserSettings } from "hooks";

export const SlackNotificationBanner = () => {
  const dispatchToast = useToastContext();

  // UPDATE USER SETTINGS MUTATION
  const [updateUserSettings, { loading: loadingUpdateUserSettings }] =
    useMutation<
      UpdateUserSettingsMutation,
      UpdateUserSettingsMutationVariables
    >(UPDATE_USER_SETTINGS, {
      onCompleted: () => {
        hideBanner();
        dispatchToast.success(
          "You will now receive Slack notifications when your patches fail or succeed",
        );
      },
      onError: (err) => {
        dispatchToast.error(`Error while saving settings: '${err.message}'`);
      },
      refetchQueries: ["UserSettings"],
    });

  const { loading: loadingUserSettings, userSettings } = useUserSettings();
  const { notifications, slackUsername: defaultSlackUsername } =
    userSettings || {};
  const { patchFinish, patchFirstFailure } = notifications || {};

  const [slackUsername, setSlackUsername] = useState(
    () => defaultSlackUsername,
  );

  const hasClosedSlackBanner = () =>
    Boolean(Cookies.get(SLACK_NOTIFICATION_BANNER));

  const [hasClosedBanner, setHasClosedBanner] = useState(hasClosedSlackBanner);

  const hideBanner = () => {
    Cookies.set(SLACK_NOTIFICATION_BANNER, "true", { expires: 60 });
    setHasClosedBanner(true);
  };

  const saveNotificationSettings = () => {
    updateUserSettings({
      variables: {
        userSettings: {
          slackUsername,
          notifications: {
            patchFinish: "slack",
            patchFirstFailure: "slack",
          },
        },
      },
    });
    hideBanner();
  };

  // let's only show the banner if we have data for the user settings and the user has not closed the banner
  // this prevents a flicker of the banner on initial load
  const hasSetNotifications =
    !notifications &&
    // @ts-expect-error: FIXME. This comment was added by an automated script.
    (isNotificationSet(patchFirstFailure) || isNotificationSet(patchFinish));

  const shouldShowSlackBanner =
    !loadingUserSettings &&
    !defaultSlackUsername &&
    !hasClosedBanner &&
    !hasSetNotifications;

  return shouldShowSlackBanner ? (
    <Banner
      data-testid="slack-notification-banner"
      onClose={hideBanner}
      variant="info"
    >
      <Text>
        You can receive a Slack notification when your patch is ready.
      </Text>
      <Popconfirm
        confirmDisabled={!slackUsername || loadingUpdateUserSettings}
        confirmText="Save"
        onConfirm={() => saveNotificationSettings()}
        trigger={<Button slot="button">Subscribe</Button>}
      >
        <TextField
          autoFocus // eslint-disable-line jsx-a11y/no-autofocus
          label="Slack Username"
          onChange={setSlackUsername}
          onKeyDown={(e) =>
            e.key === CharKey.Enter && saveNotificationSettings()
          }
          value={slackUsername ?? ""}
        />
      </Popconfirm>
    </Banner>
  ) : null;
};

const isNotificationSet = (field: string) =>
  field !== "" && field !== undefined;
