import { useState } from "react";
import { Banner } from "@leafygreen-ui/banner";
import { Content } from "@via-ds/components/structure";
import ImportantWithCircle from "@via-ds/icons/ImportantWithCircle";
import { DisplayModal } from "components/DisplayModal";
import {
  BannerContainer,
  ListItem,
  ModalTriggerText,
  OrderedList,
  TitleWrapper,
} from "../styles";

interface WarningBannerProps {
  warnings: string[];
}

export const WarningBanner: React.FC<WarningBannerProps> = ({ warnings }) => {
  const [showModal, setShowModal] = useState(false);
  const [showBanner, setShowBanner] = useState(true);

  const warningTitle =
    warnings.length === 1
      ? "1 warning in configuration file"
      : `${warnings.length} warnings in configuration file`;

  return showBanner ? (
    <BannerContainer data-testid="configuration-warnings-banner">
      <Banner
        dismissible
        onClose={() => setShowBanner(false)}
        variant="warning"
      >
        <b>{warningTitle}</b>
        <br />
        <span>
          See all warnings{" "}
          <ModalTriggerText
            data-testid="configuration-warnings-modal-trigger"
            onClick={() => setShowModal(true)}
          >
            here
          </ModalTriggerText>
        </span>
      </Banner>
      <DisplayModal
        data-testid="configuration-warnings-modal"
        isOpen={showModal}
        onOpenChange={setShowModal}
        title={
          <TitleWrapper>
            <ImportantWithCircle size="xlarge" />
            <span>{warningTitle}</span>
          </TitleWrapper>
        }
      >
        <Content isScrollable>
          <OrderedList>
            {warnings.map((w) => (
              <ListItem key={w}>{w}</ListItem>
            ))}
          </OrderedList>
        </Content>
      </DisplayModal>
    </BannerContainer>
  ) : null;
};
