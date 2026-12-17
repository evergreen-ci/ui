import { RefObject, useState } from "react";
import { Button } from "@via-ds/components/button";
import { GuideCue, GuideCueStep } from "@via-ds/components/guide-cue";
import { Side } from "@via-ds/components/types";
import { Text } from "@via-ds/components/typography";
import Cookies from "js-cookie";
import { SEEN_GITHUB_NAV_GUIDE_CUE } from "constants/cookies";

type Props = {
  refEl: RefObject<HTMLElement | null>;
};

export const GithubNavGuideCue: React.FC<Props> = ({ refEl }) => {
  const [open, setOpen] = useState(
    Cookies.get(SEEN_GITHUB_NAV_GUIDE_CUE) !== "true",
  );

  const close = () => {
    Cookies.set(SEEN_GITHUB_NAV_GUIDE_CUE, "true", { expires: 365 });
    setOpen(false);
  };

  return (
    <GuideCue
      isOpen={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) close();
      }}
    >
      <GuideCueStep referenceElement={refEl} tooltipSide={Side.Right}>
        <Text slot="title">New: GitHub settings group</Text>
        <Text slot="content">
          GitHub-related settings like Pull Requests, Commit Checks, and Git
          Tags now live under this GitHub section.
        </Text>
        <Button onPress={close} slot="primary">
          Got it
        </Button>
      </GuideCueStep>
    </GuideCue>
  );
};
