import { useRef } from "react";
import { Button, ButtonVariant } from "@via-ds/components/button";
import {
  Popover,
  PopoverFrame,
  PopoverFrameVariant,
  PopoverRoot,
} from "@via-ds/components/popover";
import { Body, Link } from "@via-ds/components/typography";
import Megaphone from "@via-ds/icons/Megaphone";
import {
  getJiraBugUrl,
  getJiraImprovementUrl,
} from "constants/externalResources";
import { useSpruceConfig } from "hooks";

export const Feedback: React.FC = () => {
  const arrowRef = useRef<SVGSVGElement>(null);
  const spruceConfig = useSpruceConfig();
  const jiraHost = spruceConfig?.jira?.host;

  // @ts-expect-error: FIXME. This comment was added by an automated script.
  const jiraBugUrl = getJiraBugUrl(jiraHost);
  // @ts-expect-error: FIXME. This comment was added by an automated script.
  const jiraImprovementUrl = getJiraImprovementUrl(jiraHost);

  return (
    <PopoverRoot
      align="end"
      arrowRef={arrowRef}
      side="left"
      triggerType="dialog"
    >
      <Button aria-label="Show Feedback form" variant={ButtonVariant.Tertiary}>
        <Megaphone fill="var(--via-color-green-500)" size="medium" />
      </Button>
      <Popover aria-label="Feedback">
        <PopoverFrame hasArrow variant={PopoverFrameVariant.Inverse}>
          <Body>
            Feedback for the Evergreen team?{" "}
            <Link
              href={jiraImprovementUrl}
              isStandalone={false}
              linkStyle="internal"
              target="_blank"
            >
              Suggest an improvement
            </Link>{" "}
            or{" "}
            <Link
              href={jiraBugUrl}
              isStandalone={false}
              linkStyle="internal"
              target="_blank"
            >
              report a bug
            </Link>
            .
          </Body>
        </PopoverFrame>
      </Popover>
    </PopoverRoot>
  );
};
