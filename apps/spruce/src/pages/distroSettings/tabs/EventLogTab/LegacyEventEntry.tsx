import { CodeBlock, CodeSnippet } from "@via-ds/components/code-block";
import { CopyButton } from "@via-ds/components/copyable";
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
      <CopyButton aria-label="Copy" copyText={code} isIconOnly />
    </CodeBlock>
  );
};
