import { useMemo, useState } from "react";
import { useMutation } from "@apollo/client/react";
import { Button, ButtonVariant } from "@via-ds/components/button";
import { diff } from "deep-object-diff";
import { useToastContext } from "@evg-ui/lib/context/toast";
import {
  BetaFeatures,
  UpdateUserBetaFeaturesMutation,
  UpdateUserBetaFeaturesMutationVariables,
} from "@evg-ui/lib/gql/generated/types";
import { UPDATE_USER_BETA_FEATURES } from "@evg-ui/lib/gql/mutations";
import { SpruceForm } from "components/SpruceForm";
import styles from "./BetaFeatures.module.css";

type FormState = {
  betaFeatures: BetaFeatures;
};

type BetaFeatureSettingsProps = {
  userBetaSettings: BetaFeatures;
  adminBetaSettings: BetaFeatures;
};

export const BetaFeatureSettings: React.FC<BetaFeatureSettingsProps> = ({
  adminBetaSettings,
  userBetaSettings,
}) => {
  const dispatchToast = useToastContext();

  const [updateBetaFeatures] = useMutation<
    UpdateUserBetaFeaturesMutation,
    UpdateUserBetaFeaturesMutationVariables
  >(UPDATE_USER_BETA_FEATURES, {
    onCompleted: () => {
      dispatchToast.success("Your changes have been saved.");
    },
    onError: (err) => {
      dispatchToast.error(
        `Error while saving beta feature settings: ${err.message}`,
      );
    },
    refetchQueries: ["UserBetaFeatures"],
  });

  const initialState = useMemo(
    () => ({ betaFeatures: userBetaSettings }),
    [userBetaSettings],
  );
  const [formState, setFormState] = useState<FormState>(initialState);

  const hasChanges = useMemo(() => {
    const changes = diff(initialState, formState);
    return Object.entries(changes).length > 0;
  }, [initialState, formState]);

  const handleSubmit = () => {
    updateBetaFeatures({
      variables: {
        opts: {
          betaFeatures: formState.betaFeatures,
        },
      },
    });
  };

  const hasActiveBetaFeatures = adminBetaSettings
    ? Object.entries(adminBetaSettings).some(
        ([key, value]) => key !== "__typename" && value === true,
      )
    : false;

  return (
    <div className={styles.contentWrapper}>
      <SpruceForm
        formData={formState}
        onChange={({ formData }) => {
          setFormState(formData);
        }}
        schema={{
          properties: {
            betaFeatures: {
              title: "Beta Features",
              type: "object" as const,
              properties: {
                // Example for future beta features:
                // newFeature: radioSchema({
                //   title: "New Feature Name",
                // }),
              },
            },
          },
        }}
        uiSchema={{
          betaFeatures: {
            // Example for future beta features:
            // newFeature: radioUiSchema({
            //   dataTestId: "new-feature",
            //   isAdminEnabled: adminBetaSettings?.newFeature ?? false,
            // }),
            "ui:description": (
              <span className={styles.description}>
                <span>
                  Enable beta features to get an early look at upcoming UI
                  changes.
                </span>
                {hasActiveBetaFeatures ? (
                  ""
                ) : (
                  <span>No beta experiments are active right now.</span>
                )}
              </span>
            ),
          },
        }}
      />
      {hasActiveBetaFeatures && (
        <Button
          data-testid="save-beta-features-button"
          isDisabled={!hasChanges}
          onPress={handleSubmit}
          variant={ButtonVariant.Primary}
        >
          Save changes
        </Button>
      )}
    </div>
  );
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const radioSchema = ({ title }: { title: string }) => ({
  type: "boolean" as const,
  title,
  default: false,
  oneOf: [
    {
      type: "boolean" as const,
      title: "Enabled",
      enum: [true],
    },
    {
      type: "boolean" as const,
      title: "Disabled",
      enum: [false],
    },
  ],
});

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const radioUiSchema = ({
  dataTestId,
  isAdminEnabled,
}: {
  dataTestId: string;
  isAdminEnabled: boolean;
}) => ({
  "ui:data-testid": dataTestId,
  "ui:widget": isAdminEnabled ? "radio" : "hidden",
  "ui:options": {
    inline: true,
  },
  "ui:elementWrapperClassName": styles.radioWrapper,
});
