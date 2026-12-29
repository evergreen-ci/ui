import { useQuery } from "@apollo/client/react";
import styled from "@emotion/styled";
import { Body, InlineCode } from "@leafygreen-ui/typography";
import { CodeBlock, CodeSnippet } from "@via-ds/components/code-block";
import { size } from "@evg-ui/lib/constants/tokens";
import { SettingsCard } from "components/SettingsCard";
import {
  ClientConfigQuery,
  ClientConfigQueryVariables,
} from "gql/generated/types";
import { CLIENT_CONFIG } from "gql/queries";

export const VerifyCard = () => {
  const { data } = useQuery<ClientConfigQuery, ClientConfigQueryVariables>(
    CLIENT_CONFIG,
  );

  const latestRevision = data?.clientConfig?.latestRevision;
  const verificationCode = `
[message='Binary is already up to date - not updating.' revision='${latestRevision}']`;

  return (
    <SettingsCard>
      <StyledBody>
        On the command line, type <InlineCode>evergreen get-update</InlineCode>.
        It should display:
      </StyledBody>
      <CodeBlock language="shell">
        <CodeSnippet>{verificationCode}</CodeSnippet>
      </CodeBlock>
    </SettingsCard>
  );
};

const StyledBody = styled(Body)`
  margin-bottom: ${size.s};
`;
