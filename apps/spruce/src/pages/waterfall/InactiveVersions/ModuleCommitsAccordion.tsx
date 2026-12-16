import { Text } from "@via-ds/components";
import Accordion, {
  AccordionCaretPosition,
} from "@evg-ui/lib/components/Accordion";
import { BasedOnVersion } from "components/CommitLabel";
import { ModuleGroup } from "../types";
import { VersionLabel, VersionLabelView } from "../VersionLabel";
import styles from "./ModuleCommitsAccordion.module.css";

type ModuleCommitsAccordionProps = {
  group: ModuleGroup;
  highlightedId: string | undefined;
  shouldDisableText: boolean;
};

export const ModuleCommitsAccordion: React.FC<ModuleCommitsAccordionProps> = ({
  group,
  highlightedId,
  shouldDisableText,
}) => {
  const { versions } = group;

  return (
    <Accordion
      caretPosition={AccordionCaretPosition.End}
      className={styles.container}
      defaultOpen
      subtitle={
        <BasedOnVersion
          baseVersion={versions[0].upstreamProject?.baseVersion}
          showRepo
        />
      }
      title={
        <Text
          className={styles.title}
          elementType="span"
        >{`Module commits (${versions.length})`}</Text>
      }
      useIndent={false}
    >
      <div className={styles.commits}>
        {versions.map((version) => (
          <VersionLabel
            key={version.id}
            highlighted={highlightedId === version.id}
            shouldDisableText={shouldDisableText}
            version={version}
            view={VersionLabelView.Modal}
          />
        ))}
      </div>
    </Accordion>
  );
};
