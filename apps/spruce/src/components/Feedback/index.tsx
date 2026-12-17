import { Button, ButtonVariant } from "@via-ds/components/button";
import { Popover, PopoverFrame, PopoverRoot } from "@via-ds/components/popover";
import { Body } from "@via-ds/components/typography";
import Megaphone from "@via-ds/icons/Megaphone";
import { StyledLink } from "@evg-ui/lib/components/styles";
import {
  getJiraBugUrl,
  getJiraImprovementUrl,
} from "constants/externalResources";
import { useSpruceConfig } from "hooks";
import styles from "./index.module.css";

export const Feedback: React.FC = () => {
  const spruceConfig = useSpruceConfig();
  const jiraHost = spruceConfig?.jira?.host;

  // @ts-expect-error: FIXME. This comment was added by an automated script.
  const jiraBugUrl = getJiraBugUrl(jiraHost);
  // @ts-expect-error: FIXME. This comment was added by an automated script.
  const jiraImprovementUrl = getJiraImprovementUrl(jiraHost);

  return (
    <PopoverRoot align="end" side="left" triggerType="dialog">
      <Button aria-label="Show Feedback form" variant={ButtonVariant.Tertiary}>
        <Megaphone fill="var(--via-color-green-500)" size="medium" />
      </Button>
      <Popover aria-label="Feedback">
        <PopoverFrame className={styles.popover}>
          <Body>
            Feedback for the Evergreen team?{" "}
            <StyledLink href={jiraImprovementUrl} target="_blank">
              Suggest an improvement
            </StyledLink>{" "}
            or{" "}
            <StyledLink href={jiraBugUrl} target="_blank">
              report a bug
            </StyledLink>
            .
          </Body>
        </PopoverFrame>
      </Popover>
    </PopoverRoot>
  );
};
