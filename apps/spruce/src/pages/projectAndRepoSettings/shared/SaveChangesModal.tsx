import { Banner, BannerVariant } from "@via-ds/components/banner";
import { Button, ButtonVariant } from "@via-ds/components/button";
import { Dialog, DialogRoot } from "@via-ds/components/dialog";
import { Content, Footer, Header } from "@via-ds/components/structure";
import { Body, Text } from "@via-ds/components/typography";
import EventDiffTable from "components/Settings/EventLog/EventDiffTable";
import { getEventDiffLines } from "components/Settings/EventLog/EventDiffTable/utils";
import { CustomKeyValueRenderConfig } from "components/Settings/EventLog/EventDiffTable/utils/keyRenderer";
import { ProjectSettingsInput, RepoSettingsInput } from "gql/generated/types";
import styles from "./SaveChangesModal.module.css";

interface Props {
  after: ProjectSettingsInput | RepoSettingsInput | null;
  before: ProjectSettingsInput | RepoSettingsInput | null;
  customKeyValueRenderConfig?: CustomKeyValueRenderConfig;
  onCancel: () => void;
  onConfirm: () => void;
  open: boolean;
  tabTitle: string;
  warning?: React.ReactNode;
}

export const SaveChangesModal: React.FC<Props> = ({
  after,
  before,
  customKeyValueRenderConfig,
  onCancel,
  onConfirm,
  open,
  tabTitle,
  warning,
}) => {
  const hasDiff = getEventDiffLines(before, after).length > 0;

  return (
    <DialogRoot
      isOpen={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          onCancel();
        }
      }}
    >
      <Dialog data-testid="save-changes-modal">
        <Header>
          <Text slot="title">Review changes to {tabTitle}</Text>
        </Header>
        <Content isScrollable>
          <div className={styles.body}>
            {warning && (
              <Banner variant={BannerVariant.Error}>{warning}</Banner>
            )}
            <Body>
              Review the changes below before saving. Each row shows the
              property that changed along with its previous and new values.
            </Body>
            {hasDiff ? (
              <EventDiffTable
                after={after}
                before={before}
                customKeyValueRenderConfig={customKeyValueRenderConfig}
              />
            ) : (
              <Body>No changes detected.</Body>
            )}
          </div>
        </Content>
        <Footer>
          <Button slot="close">Cancel</Button>
          <Button onPress={onConfirm} variant={ButtonVariant.Primary}>
            Save changes
          </Button>
        </Footer>
      </Dialog>
    </DialogRoot>
  );
};
