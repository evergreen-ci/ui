import { useState } from "react";
import { Button, ButtonVariant } from "@via-ds/components/button";
import { DistroQuery } from "gql/generated/types";
import { useDistroSettingsContext } from "./Context";
import { SaveModal } from "./SaveModal";
import { WritableDistroSettingsType } from "./tabs/types";

interface Props {
  distro: DistroQuery["distro"];
  tab: WritableDistroSettingsType;
}

export const HeaderButtons: React.FC<Props> = ({ distro, tab }) => {
  const { getTab } = useDistroSettingsContext();
  const { hasChanges, hasError } = getTab(tab);

  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <Button
        data-testid="save-settings-button"
        isDisabled={hasError || !hasChanges}
        onPress={() => setModalOpen(true)}
        variant={ButtonVariant.Primary}
      >
        Save changes on page
      </Button>
      <SaveModal
        distro={distro}
        onCancel={() => setModalOpen(false)}
        onConfirm={() => setModalOpen(false)}
        open={modalOpen}
        tab={tab}
      />
    </>
  );
};
