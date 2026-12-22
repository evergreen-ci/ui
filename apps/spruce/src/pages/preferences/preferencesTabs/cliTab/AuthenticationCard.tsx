import { useQuery } from "@apollo/client/react";
import { Button, ButtonVariant } from "@via-ds/components/button";
import { CodeBlock, CodeSnippet } from "@via-ds/components/code-block";
import { CopyButton } from "@via-ds/components/copyable";
import { Skeleton } from "@via-ds/components/skeleton";
import { Body, H4 } from "@via-ds/components/typography";
import { usePreferencesAnalytics } from "analytics";
import { SettingsCard } from "components/SettingsCard";
import { UserConfigQuery, UserConfigQueryVariables } from "gql/generated/types";
import { USER_CONFIG } from "gql/queries";
import styles from "./AuthenticationCard.module.css";

export const AuthenticationCard = () => {
  const { data, loading } = useQuery<UserConfigQuery, UserConfigQueryVariables>(
    USER_CONFIG,
  );
  const { sendEvent } = usePreferencesAnalytics();

  if (loading || !data?.userConfig) {
    return (
      <Skeleton isLoading>
        <SettingsCard>
          <H4>Authentication</H4>
          <Body>Loading authentication file</Body>
          <Body>Loading authentication file</Body>
          <Body>Loading authentication file</Body>
        </SettingsCard>
      </Skeleton>
    );
  }

  const authCode = `user: "${data.userConfig.user}"
api_server_host: "${data.userConfig.api_server_host}"
corp_api_server_host: "${data.userConfig.corp_api_server_host}"
ui_server_host: "${data.userConfig.ui_server_host}"
oauth:
    issuer: "${data.userConfig.oauth_issuer}"
    client_id: "${data.userConfig.oauth_client_id}"
    connector_id: "${data.userConfig.oauth_connector_id}"
    do_not_use_browser: false
`;

  const downloadFile = () => {
    sendEvent({ name: "Clicked download auth file" });
    // This creates a text blob with the contents of `authCode`
    // It then creates a `a` element and generates an objectUrl pointing to the
    // text blob which is used to get the browser to download it as if it were a file
    const element = document.createElement("a");
    const file = new Blob([authCode], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = `.evergreen.yml`;
    document.body.appendChild(element); // Required for this to work in FireFox
    element.click();
    URL.revokeObjectURL(element.href);
    document.body.removeChild(element);
  };

  return (
    <SettingsCard>
      <H4>Authentication</H4>
      <div className={styles.codeContainer}>
        <CodeBlock language="yaml">
          <CodeSnippet>{authCode}</CodeSnippet>
          <CopyButton aria-label="Copy" copyText={authCode} isIconOnly />
        </CodeBlock>
      </div>
      <Button onPress={downloadFile} variant={ButtonVariant.Primary}>
        Download file
      </Button>
    </SettingsCard>
  );
};
