import { useQuery } from "@apollo/client/react";
import { CodeBlock, CodeSnippet } from "@via-ds/components/code-block";
import { Body, InlineCode } from "@via-ds/components/typography";
import { SettingsCard } from "components/SettingsCard";
import {
  ClientConfigQuery,
  ClientConfigQueryVariables,
} from "gql/generated/types";
import { CLIENT_CONFIG } from "gql/queries";
import styles from "./VerifyCard.module.css";

export const VerifyCard = () => {
  const { data } = useQuery<ClientConfigQuery, ClientConfigQueryVariables>(
    CLIENT_CONFIG,
  );

  const latestRevision = data?.clientConfig?.latestRevision;
  const verificationCode = `
[message='Binary is already up to date - not updating.' revision='${latestRevision}']`;

  return (
    <SettingsCard>
      <Body className={styles.body}>
        On the command line, type <InlineCode>evergreen get-update</InlineCode>.
        It should display:
      </Body>
      <CodeBlock language="shell">
        <CodeSnippet>{verificationCode}</CodeSnippet>
      </CodeBlock>
    </SettingsCard>
  );
};
