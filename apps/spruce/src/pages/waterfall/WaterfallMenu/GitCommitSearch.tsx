import { useState } from "react";
import { Button } from "@via-ds/components/button";
import { Dialog, DialogRoot } from "@via-ds/components/dialog";
import { Content, Footer, Header } from "@via-ds/components/structure";
import { TextField } from "@via-ds/components/text-field";
import { Text } from "@via-ds/components/typography";
import { useQueryParams } from "@evg-ui/lib/hooks";
import { useWaterfallAnalytics } from "analytics/waterfall/useWaterfallAnalytics";
import { WaterfallFilterOptions } from "../types";
import styles from "./GitCommitSearch.module.css";

interface GitCommitSearchProps {
  open: boolean;
  setOpen: (open: boolean) => void;
}

export const GitCommitSearch: React.FC<GitCommitSearchProps> = ({
  open,
  setOpen,
}) => {
  const { sendEvent } = useWaterfallAnalytics();
  const [, setQueryParams] = useQueryParams();

  const [commitHash, setCommitHash] = useState("");

  const onOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      setCommitHash("");
    }
    setOpen(isOpen);
  };

  const onConfirm = () => {
    sendEvent({ name: "Filtered by git commit" });
    setQueryParams({
      [WaterfallFilterOptions.Revision]: commitHash,
    });
    onOpenChange(false);
  };

  return (
    <DialogRoot isOpen={open} onOpenChange={onOpenChange}>
      <Dialog data-testid="git-commit-search-modal">
        <Header>
          <Text slot="title">Search by Git Commit Hash</Text>
        </Header>
        <Content>
          <Text className={styles.description} textStyle="description">
            Searching for a git hash will jump to the commit in the waterfall.
            If the commit is not found, the waterfall will be reset.
          </Text>
          <TextField
            label="Git Commit Hash"
            onChange={(value) => setCommitHash(value.trim())}
            onKeyDown={(e) =>
              e.key === "Enter" && commitHash.length >= 7 && onConfirm()
            }
            value={commitHash}
          />
        </Content>
        <Footer>
          <Button onPress={() => onOpenChange(false)} slot="close">
            Cancel
          </Button>
          <Button
            isDisabled={commitHash.length < 7}
            onPress={onConfirm}
            slot="close"
            variant="primary"
          >
            Submit
          </Button>
        </Footer>
      </Dialog>
    </DialogRoot>
  );
};
