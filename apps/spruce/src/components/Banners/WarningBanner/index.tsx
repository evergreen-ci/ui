import { useState } from "react";
import { Banner } from "@via-ds/components/banner";
import {
  Drawer,
  DrawerCloseButton,
  DrawerRoot,
} from "@via-ds/components/drawer";
import { Content, Header } from "@via-ds/components/structure";
import { Text } from "@via-ds/components/typography";
import ImportantWithCircle from "@via-ds/icons/ImportantWithCircle";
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
  const [showDrawer, setShowDrawer] = useState(false);
  const [showBanner, setShowBanner] = useState(true);

  const warningTitle =
    warnings.length === 1
      ? "1 warning in configuration file"
      : `${warnings.length} warnings in configuration file`;

  return showBanner ? (
    <BannerContainer data-testid="configuration-warnings-banner">
      <Banner onClose={() => setShowBanner(false)} variant="warning">
        <Text slot="title">{warningTitle}</Text>
        <Text>
          See all warnings{" "}
          <ModalTriggerText
            data-testid="configuration-warnings-modal-trigger"
            onClick={() => setShowDrawer(true)}
          >
            here
          </ModalTriggerText>
        </Text>
      </Banner>
      <DrawerRoot isOpen={showDrawer} onOpenChange={setShowDrawer}>
        <Drawer data-testid="configuration-warnings-drawer">
          <Header>
            <TitleWrapper>
              <ImportantWithCircle size="xlarge" />
              <Text slot="title">{warningTitle}</Text>
            </TitleWrapper>
            <DrawerCloseButton />
          </Header>
          <Content isScrollable>
            <OrderedList>
              {warnings.map((w) => (
                <ListItem key={w}>{w}</ListItem>
              ))}
            </OrderedList>
          </Content>
        </Drawer>
      </DrawerRoot>
    </BannerContainer>
  ) : null;
};
