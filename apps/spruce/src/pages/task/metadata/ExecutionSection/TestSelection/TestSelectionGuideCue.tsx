import { RefObject, useState } from "react";
import { Button } from "@via-ds/components/button";
import { GuideCue, GuideCueStep } from "@via-ds/components/guide-cue";
import { Link, Text } from "@via-ds/components/typography";
import Cookies from "js-cookie";
import { SEEN_TEST_SELECTION_GUIDE_CUE } from "constants/cookies";
import { projectDistroSettingsDocumentationUrl } from "constants/externalResources";
import styles from "./TestSelection.module.css";

export const TestSelectionGuideCue: React.FC<{
  refEl: RefObject<HTMLElement | null>;
  enabled: boolean;
}> = ({ enabled, refEl }) => {
  const [open, setOpen] = useState(
    Cookies.get(SEEN_TEST_SELECTION_GUIDE_CUE) !== "true",
  );

  const closeGuideCue = () => {
    Cookies.set(SEEN_TEST_SELECTION_GUIDE_CUE, "true", { expires: 365 });
    setOpen(false);
  };

  return (
    <GuideCue
      isOpen={enabled && open}
      onOpenChange={setOpen}
      tooltipSide="right"
    >
      <GuideCueStep referenceElement={refEl}>
        <Text slot="title">New: Test Selection</Text>
        <Text slot="content">
          This task is using{" "}
          <span className={styles.greenText}>test selection</span>, which means
          that it will run a subset of tests based on the project&apos;s
          optimization strategies. Read more about test selection in{" "}
          <Link
            href={`${projectDistroSettingsDocumentationUrl}#test-selection-settings`}
            isStandalone={false}
            linkStyle="internal"
            rel="noopener noreferrer"
            target="_blank"
          >
            the docs
          </Link>
          .
        </Text>
        <Button onPress={closeGuideCue} slot="primary">
          Got it
        </Button>
      </GuideCueStep>
    </GuideCue>
  );
};
