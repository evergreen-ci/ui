import { useState } from "react";
import { Button } from "@via-ds/components/button";
import { Dialog, DialogRoot } from "@via-ds/components/dialog";
import { Radio, RadioGroup } from "@via-ds/components/radio-group";
import { Content, Footer, Header } from "@via-ds/components/structure";
import { Body, Text } from "@via-ds/components/typography";
import { getNextHostStart } from "components/Spawn/utils";
import { SleepSchedule } from "gql/generated/types";

export const PauseSleepScheduleModal: React.FC<{
  handleConfirm: (shouldKeepOff?: boolean) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  sleepSchedule: SleepSchedule;
}> = ({ handleConfirm, open, setOpen, sleepSchedule }) => {
  const [shouldKeepOff, setShouldKeepOff] = useState(false);

  const { nextStartDay, nextStartTime } = getNextHostStart(
    sleepSchedule.dailyStartTime,
    // This "date" is really a string (DEVPROD-1028)
    sleepSchedule.nextStartTime as unknown as string,
  );

  let pauseButtonText = "Pause host";
  if (shouldKeepOff) {
    pauseButtonText += " indefinitely";
  } else if (nextStartDay) {
    pauseButtonText += ` until ${nextStartDay}`;
  }

  return (
    <DialogRoot isOpen={open} onOpenChange={setOpen}>
      <Dialog data-testid="pause-sleep-schedule-modal">
        <Header>
          <Text slot="title">Configure Host Pause</Text>
        </Header>
        <Content>
          <Body>
            Since this host has a sleep schedule configured, by default it will
            wake up at the next scheduled start time. If you won&rsquo;t need it
            then, you can pause indefinitely and manually restart it at a later
            date.
          </Body>
          <RadioGroup
            aria-label="Pause duration"
            onChange={(value) => setShouldKeepOff(value === "true")}
            value={`${shouldKeepOff}`}
          >
            <Radio value="false">
              <span>
                Start host at its next scheduled time&nbsp;
                <span data-testid="next-start">
                  ({nextStartDay}
                  {nextStartTime && ` at ${nextStartTime}`})
                </span>
              </span>
            </Radio>
            <Radio value="true">Pause host indefinitely</Radio>
          </RadioGroup>
        </Content>
        <Footer>
          <Button slot="close">Cancel</Button>
          <Button
            onPress={() => handleConfirm(shouldKeepOff)}
            slot="close"
            variant="primary"
          >
            {pauseButtonText}
          </Button>
        </Footer>
      </Dialog>
    </DialogRoot>
  );
};
