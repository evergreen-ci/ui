import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { Banner, BannerVariant } from "@via-ds/components/banner";
import { Button } from "@via-ds/components/button";
import { AlertDialog, DialogRoot } from "@via-ds/components/dialog";
import { Radio, RadioGroup } from "@via-ds/components/radio-group";
import { Content } from "@via-ds/components/structure";
import { Body, Text } from "@via-ds/components/typography";
import pluralize from "pluralize";
import { useToastContext } from "@evg-ui/lib/context/toast";
import { useDistroSettingsAnalytics } from "analytics";
import {
  DistroOnSaveOperation,
  DistroQuery,
  SaveDistroMutation,
  SaveDistroMutationVariables,
} from "gql/generated/types";
import { SAVE_DISTRO } from "gql/mutations";
import { useDistroSettingsContext } from "./Context";
import styles from "./SaveModal.module.css";
import { formToGqlMap } from "./tabs/transformers";
import { FormToGqlFunction, WritableDistroSettingsType } from "./tabs/types";

type SaveModalProps = {
  banner?: React.ReactNode;
  distro: DistroQuery["distro"];
  onCancel?: () => void;
  onConfirm?: () => void;
  open: boolean;
  tab: WritableDistroSettingsType;
};

const IAC_MANAGED_BANNER =
  "This distro is managed by infrastructure as code. Changes made here may be overwritten.";

const onSaveOptions: {
  value: DistroOnSaveOperation;
  label: string;
  description: string;
}[] = [
  {
    value: DistroOnSaveOperation.None,
    label: "Nothing",
    description:
      "Apply updated distro settings only to hosts created in the future; existing hosts keep their current configuration.",
  },
  {
    value: DistroOnSaveOperation.Decommission,
    label: "Decommission hosts of this distro",
    description:
      "Mark all hosts of this distro for termination after they finish their current work. Evergreen stops scheduling new tasks on them and cleans them up.",
  },
  {
    value: DistroOnSaveOperation.RestartJasper,
    label: "Restart Jasper service on running hosts of this distro",
    description:
      "Restart the Jasper process management service on running hosts so Evergreen can restart agents and pick up the new configuration.",
  },
  {
    value: DistroOnSaveOperation.Reprovision,
    label: "Reprovision running hosts of this distro",
    description:
      "Rebuild running hosts of this distro with the updated configuration. This restarts agents and may briefly interrupt running work.",
  },
];

export const SaveModal: React.FC<SaveModalProps> = ({
  banner,
  distro,
  onCancel,
  onConfirm,
  open,
  tab,
}) => {
  const { sendEvent } = useDistroSettingsAnalytics();
  const dispatchToast = useToastContext();
  const { getTab, saveTab } = useDistroSettingsContext();
  const { formData } = getTab(tab);
  const showIaCManagedBanner = !!distro?.isIaCManaged;
  const [onSaveOperation, setOnSaveOperation] = useState(
    DistroOnSaveOperation.None,
  );

  const [saveDistro] = useMutation<
    SaveDistroMutation,
    SaveDistroMutationVariables
  >(SAVE_DISTRO, {
    onCompleted({ saveDistro: { hostCount } }) {
      saveTab(tab);
      dispatchToast.success(
        `Updated distro${
          onSaveOperation !== DistroOnSaveOperation.None
            ? ` and scheduled ${hostCount} ${pluralize(
                "host",
                hostCount,
              )} to update`
            : ""
        }.`,
      );
    },
    onError(err) {
      dispatchToast.error(err.message);
    },
    refetchQueries: ["Distro"],
  });

  const handleSave = () => {
    // Only perform the save operation if the tab is valid.
    // eslint-disable-next-line no-prototype-builtins
    if (formToGqlMap.hasOwnProperty(tab)) {
      // @ts-expect-error: FIXME. This comment was added by an automated script.
      const formToGql: FormToGqlFunction<typeof tab> = formToGqlMap[tab];
      const { id: _id, ...changes } = formToGql(formData, distro);
      saveDistro({
        variables: {
          distro: changes,
          onSave: onSaveOperation,
        },
      });
      sendEvent({ name: "Saved distro", section: tab });
    }
  };

  return (
    <DialogRoot
      isOpen={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          onCancel?.();
        }
      }}
    >
      <AlertDialog>
        <Text slot="title">Save page</Text>
        <Content>
          {showIaCManagedBanner && (
            <Banner
              className={styles.iacBanner}
              data-testid="iac-managed-banner"
              variant={BannerVariant.Warning}
            >
              {IAC_MANAGED_BANNER}
            </Banner>
          )}
          {banner}
          <Body className={styles.body}>
            Evergreen can perform one of the following actions on save:
          </Body>
          <RadioGroup
            aria-label="Action on save"
            onChange={(value) =>
              setOnSaveOperation(value as DistroOnSaveOperation)
            }
            value={onSaveOperation}
          >
            {onSaveOptions.map(({ description, label, value }) => (
              <Radio key={value} value={value}>
                <span className={styles.radioLabel}>{label}</span>
                <Text slot="description">{description}</Text>
              </Radio>
            ))}
          </RadioGroup>
        </Content>
        <Button slot="cancel">Cancel</Button>
        <Button
          onPress={() => {
            onConfirm?.();
            handleSave();
          }}
          slot="action"
        >
          Save
        </Button>
      </AlertDialog>
    </DialogRoot>
  );
};
