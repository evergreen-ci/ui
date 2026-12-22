import { Banner, BannerVariant } from "@via-ds/components/banner";
import {
  unstable_BlockerFunction as BlockerFunction,
  unstable_useBlocker as useBlocker,
} from "react-router-dom";
import { DistroQuery } from "gql/generated/types";
import { SaveModal } from "../../SaveModal";
import { WritableDistroSettingsTabs } from "../types";
import styles from "./UnsavedModal.module.css";

type UnsavedModalProps = {
  distro: DistroQuery["distro"];
  shouldBlock: boolean | BlockerFunction;
};

export const UnsavedModal: React.FC<UnsavedModalProps> = ({
  distro,
  shouldBlock,
}) => {
  const blocker = useBlocker(shouldBlock);

  return blocker.state === "blocked" ? (
    <SaveModal
      banner={
        <Banner
          className={styles.banner}
          data-testid="provider-warning-banner"
          variant={BannerVariant.Warning}
        >
          Your distro provider changes must be saved or reverted before
          navigating to a new page.
        </Banner>
      }
      distro={distro}
      onCancel={() => blocker.reset?.()}
      onConfirm={() => blocker.proceed?.()}
      open
      tab={WritableDistroSettingsTabs.Provider}
    />
  ) : null;
};
