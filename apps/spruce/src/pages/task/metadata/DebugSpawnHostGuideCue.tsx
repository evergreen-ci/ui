import { useCallback, useRef, useState } from "react";
import { Button } from "@via-ds/components/button";
import { GuideCue, GuideCueStep } from "@via-ds/components/guide-cue";
import { Text } from "@via-ds/components/typography";
import Cookies from "js-cookie";
import { StyledLink, StyledRouterLink } from "@evg-ui/lib/components/styles";
import { useTaskAnalytics } from "analytics";
import { MetadataItem } from "components/MetadataCard";
import { SEEN_DEBUG_SPAWN_HOST_GUIDE_CUE } from "constants/cookies";
import {
  debugSpawnHostsAdminDocumentationUrl,
  debugSpawnHostsDocumentationUrl,
} from "constants/externalResources";
import { getSpawnHostRoute } from "constants/routes";
import useIntersectionObserver from "hooks/useIntersectionObserver";
import styles from "./DebugSpawnHostGuideCue.module.css";

interface DebugSpawnHostGuideCueProps {
  enabled: boolean;
  distroId: string;
  taskId: string;
}

export const DebugSpawnHostGuideCue: React.FC<DebugSpawnHostGuideCueProps> = ({
  distroId,
  enabled,
  taskId,
}) => {
  const { sendEvent } = useTaskAnalytics();
  const refEl = useRef<HTMLSpanElement>(null);

  const [open, setOpen] = useState(
    Cookies.get(SEEN_DEBUG_SPAWN_HOST_GUIDE_CUE) !== "true",
  );
  const [isVisible, setIsVisible] = useState(false);

  useIntersectionObserver(
    refEl,
    useCallback(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
      }
    }, []),
    { threshold: 0.5 },
  );

  const closeGuideCue = () => {
    Cookies.set(SEEN_DEBUG_SPAWN_HOST_GUIDE_CUE, "true", { expires: 365 });
    setOpen(false);
  };

  return (
    <MetadataItem>
      <GuideCue isOpen={enabled && open && isVisible} onOpenChange={setOpen}>
        <GuideCueStep referenceElement={refEl}>
          <Text slot="title">New: Debug Spawn Hosts</Text>
          <Text>
            This task can be debugged using{" "}
            <span className={styles.greenText}>debug spawn hosts</span>, which
            allows you to interactively re-run and inspect failed commands. Read
            more in{" "}
            <StyledLink href={debugSpawnHostsDocumentationUrl}>
              the docs
            </StyledLink>
            .
            <br />
            <br />
            If not yet enabled, reach out to your{" "}
            <StyledLink href={debugSpawnHostsAdminDocumentationUrl}>
              project admin
            </StyledLink>
            .
          </Text>
          <Button
            onPress={() => {
              closeGuideCue();
              sendEvent({
                name: "Clicked to dismiss debug spawn host guide cue",
              });
            }}
            slot="primary"
          >
            Got it
          </Button>
        </GuideCueStep>
      </GuideCue>
      <span ref={refEl}>
        <StyledRouterLink
          data-testid="task-spawn-host-link"
          onClick={() => {
            closeGuideCue();
            sendEvent({
              name: "Clicked metadata link",
              "link.type": "spawn host link",
            });
          }}
          to={getSpawnHostRoute({
            distroId,
            spawnHost: true,
            taskId,
          })}
        >
          Spawn host
        </StyledRouterLink>
      </span>
    </MetadataItem>
  );
};
