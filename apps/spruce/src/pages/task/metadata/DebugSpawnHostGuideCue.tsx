import { useCallback, useRef, useState } from "react";
import styled from "@emotion/styled";
import { GuideCue } from "@leafygreen-ui/guide-cue";
import { palette } from "@leafygreen-ui/palette";
import { Link } from "@via-ds/components/typography";
import Cookies from "js-cookie";
import { useTaskAnalytics } from "analytics";
import { MetadataItem } from "components/MetadataCard";
import { SEEN_DEBUG_SPAWN_HOST_GUIDE_CUE } from "constants/cookies";
import {
  debugSpawnHostsAdminDocumentationUrl,
  debugSpawnHostsDocumentationUrl,
} from "constants/externalResources";
import { getSpawnHostRoute } from "constants/routes";
import useIntersectionObserver from "hooks/useIntersectionObserver";

const { green } = palette;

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
      <GuideCue
        currentStep={1}
        enabled={enabled}
        numberOfSteps={1}
        onPrimaryButtonClick={() => {
          closeGuideCue();
          sendEvent({
            name: "Clicked to dismiss debug spawn host guide cue",
          });
        }}
        open={open && isVisible}
        refEl={refEl}
        setOpen={setOpen}
        title="New: Debug Spawn Hosts"
      >
        This task can be debugged using <GreenText>debug spawn hosts</GreenText>
        , which allows you to interactively re-run and inspect failed commands.
        Read more in{" "}
        <Link
          href={debugSpawnHostsDocumentationUrl}
          isStandalone={false}
          linkStyle="internal"
          rel="noopener noreferrer"
          target="_blank"
        >
          the docs
        </Link>
        .
        <br />
        <br />
        If not yet enabled, reach out to your{" "}
        <Link
          href={debugSpawnHostsAdminDocumentationUrl}
          isStandalone={false}
          linkStyle="internal"
          rel="noopener noreferrer"
          target="_blank"
        >
          project admin
        </Link>
        .
      </GuideCue>
      <span ref={refEl}>
        <Link
          data-testid="task-spawn-host-link"
          href={getSpawnHostRoute({
            distroId,
            spawnHost: true,
            taskId,
          })}
          onPress={() => {
            closeGuideCue();
            sendEvent({
              name: "Clicked metadata link",
              "link.type": "spawn host link",
            });
          }}
        >
          Spawn host
        </Link>
      </span>
    </MetadataItem>
  );
};

const GreenText = styled.span`
  color: ${green.base};
`;
