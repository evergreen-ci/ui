import { useState } from "react";
import { Callout, Text } from "@via-ds/components";
import { Content } from "@via-ds/components/structure";
import Warning from "@via-ds/icons/Warning";
import { DisplayModal } from "components/DisplayModal";
import {
  BannerContainer,
  ListItem,
  ModalTriggerText,
  OrderedList,
  TitleWrapper,
} from "../styles";

interface ErrorBannerProps {
  errors: string[];
}

export const ErrorBanner: React.FC<ErrorBannerProps> = ({ errors }) => {
  const [showModal, setShowModal] = useState(false);

  const errorTitle =
    errors.length === 1
      ? "1 error in configuration file"
      : `${errors.length} errors in configuration file`;

  return (
    <BannerContainer data-testid="configuration-errors-banner">
      <Callout variant="warning">
        <Text slot="title">{errorTitle}</Text>
        {errors[0]}
        {errors.length > 1 && (
          <>
            <br />
            <ModalTriggerText
              data-testid="configuration-errors-modal-trigger"
              onClick={() => setShowModal(true)}
            >
              See all errors
            </ModalTriggerText>
          </>
        )}
      </Callout>
      <DisplayModal
        data-testid="configuration-errors-modal"
        isOpen={showModal}
        onOpenChange={setShowModal}
        title={
          <TitleWrapper>
            <Warning size="xlarge" />
            <span>{errorTitle}</span>
          </TitleWrapper>
        }
      >
        <Content isScrollable>
          <OrderedList>
            {errors.map((e) => (
              <ListItem key={e}>{e}</ListItem>
            ))}
          </OrderedList>
        </Content>
      </DisplayModal>
    </BannerContainer>
  );
};
