import { useState } from "react";
import { Callout } from "@via-ds/components/callout";
import {
  Drawer,
  DrawerCloseButton,
  DrawerRoot,
} from "@via-ds/components/drawer";
import { Content, Header } from "@via-ds/components/structure";
import { Text } from "@via-ds/components/typography";
import Warning from "@via-ds/icons/Warning";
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
  const [showDrawer, setShowDrawer] = useState(false);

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
              onClick={() => setShowDrawer(true)}
            >
              See all errors
            </ModalTriggerText>
          </>
        )}
      </Callout>
      <DrawerRoot isOpen={showDrawer} onOpenChange={setShowDrawer}>
        <Drawer data-testid="configuration-errors-drawer">
          <Header>
            <TitleWrapper>
              <Warning size="xlarge" />
              <Text slot="title">{errorTitle}</Text>
            </TitleWrapper>
            <DrawerCloseButton />
          </Header>
          <Content isScrollable>
            <OrderedList>
              {errors.map((e) => (
                <ListItem key={e}>{e}</ListItem>
              ))}
            </OrderedList>
          </Content>
        </Drawer>
      </DrawerRoot>
    </BannerContainer>
  );
};
