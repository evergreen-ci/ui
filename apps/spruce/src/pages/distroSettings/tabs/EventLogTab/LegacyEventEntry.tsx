import { Button, CodeBlock, CodeSnippet, CopyButton } from "@via-ds/components";
import Copy from "@via-ds/icons/Copy";
import { JSONValue } from "utils/object/types";
import styles from "./LegacyEventEntry.module.css";

export const LegacyEventEntry: React.FC<{ data: JSONValue }> = ({ data }) => {
  const code = JSON.stringify(data, null, 2);
  return (
    <CodeBlock
      className={styles.legacyEvent}
      data-testid="legacy-event"
      language="json"
    >
      <CodeSnippet>{code}</CodeSnippet>
      <CopyButton copyText={code}>
        <Button aria-label="Copy">
          <Copy role="presentation" />
        </Button>
      </CopyButton>
    </CodeBlock>
  );
};
