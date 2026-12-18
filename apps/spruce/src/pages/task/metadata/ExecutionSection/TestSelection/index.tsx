import { useRef } from "react";
import { Badge, BadgeVariant } from "@via-ds/components/badge";
import { InfoSprinkle } from "@via-ds/components/info-sprinkle";
import { MetadataItem } from "components/MetadataCard";
import styles from "./TestSelection.module.css";
import { TestSelectionGuideCue } from "./TestSelectionGuideCue";

type Props = {
  testSelectionEnabled: boolean;
};

export const TestSelection: React.FC<Props> = ({ testSelectionEnabled }) => {
  const testSelectionGuideCue = useRef<HTMLDivElement>(null);
  return (
    <MetadataItem elementType="div" label="Test selection">
      <TestSelectionGuideCue
        enabled={testSelectionEnabled}
        refEl={testSelectionGuideCue}
      />
      <div ref={testSelectionGuideCue} className={styles.badgeWrapper}>
        <InfoSprinkle>
          If enabled, a subset of tests will run based on the project&apos;s
          optimization strategies.
        </InfoSprinkle>
        <Badge
          variant={
            testSelectionEnabled ? BadgeVariant.Info : BadgeVariant.Status
          }
        >
          {testSelectionEnabled ? "enabled" : "disabled"}
        </Badge>
      </div>
    </MetadataItem>
  );
};
