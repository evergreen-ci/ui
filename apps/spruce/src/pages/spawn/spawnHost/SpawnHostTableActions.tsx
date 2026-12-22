import { useEffect, useState } from "react";
import { Button } from "@via-ds/components/button";
import {
  Tooltip,
  TooltipRoot,
  TooltipTrigger,
} from "@via-ds/components/tooltip";
import Copy from "@via-ds/icons/Copy";
import { copyToClipboard } from "@evg-ui/lib/utils/string";
import { useSpawnAnalytics } from "analytics";
import { DisabledButtonTooltip } from "components/DisabledButtonTooltip";
import { SECOND } from "constants/index";
import { HostStatus } from "types/host";
import { MyHost } from "types/spawn";
import { EditSpawnHostButton } from "./EditSpawnHostButton";
import { SpawnHostActionButton } from "./SpawnHostActionButton";
import styles from "./SpawnHostTableActions.module.css";

export const SpawnHostTableActions: React.FC<{ host: MyHost }> = ({ host }) => (
  <div className={styles.actions}>
    <SpawnHostActionButton host={host} />
    <CopySSHCommandButton
      hostStatus={host.status}
      hostUrl={host.persistentDnsName || host.hostUrl}
      user={host.user}
    />
    <EditSpawnHostButton host={host} />
  </div>
);

export const CopySSHCommandButton: React.FC<{
  user: string | null | undefined;
  hostUrl: string;
  hostStatus: string;
}> = ({ hostStatus, hostUrl, user }) => {
  const sshCommand = user ? `ssh ${user}@${hostUrl}` : "";
  const spawnAnalytics = useSpawnAnalytics();

  const canSSH = hostStatus !== HostStatus.Terminated && !!hostUrl;
  const [hasCopied, setHasCopied] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => setHasCopied(false), 10 * SECOND);
    return () => clearTimeout(timeout);
  }, [hasCopied]);

  return (
    <DisabledButtonTooltip
      isDisabled={!canSSH}
      reason="Host must be running in order to SSH"
    >
      <TooltipRoot isDisabled={!canSSH} shouldCloseOnPress={false}>
        <TooltipTrigger>
          <Button
            data-testid="copy-ssh-button"
            isDisabled={!canSSH}
            onPress={() => {
              copyToClipboard(sshCommand);
              spawnAnalytics.sendEvent({
                name: "Clicked copy SSH command button",
              });
              setHasCopied(!hasCopied);
            }}
            size="small"
          >
            <Copy slot="icon" />
            SSH Command
          </Button>
        </TooltipTrigger>
        <Tooltip data-testid="copy-ssh-tooltip">
          {hasCopied ? "Copied!" : "Must be on VPN to connect to host"}
        </Tooltip>
      </TooltipRoot>
    </DisabledButtonTooltip>
  );
};
