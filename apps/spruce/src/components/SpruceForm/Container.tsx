import { SerializedStyles } from "@emotion/react";
import { cx } from "@evg-ui/lib/utils/css";
import { SettingsCard, SettingsCardTitle } from "components/SettingsCard";
import { emotionCssToClassName, transformTitleToId } from "./utils";

interface ContainerProps {
  objectFieldClassName?: string;
  objectFieldCss?: SerializedStyles | string;
  children: React.ReactNode;
  "data-testid"?: string;
  description?: React.ReactNode;
  id?: string;
  title?: string;
  scrollMarginTop?: number;
}

export const SpruceFormContainer: React.FC<ContainerProps> = ({
  children,
  "data-testid": dataTestId,
  description,
  id,
  objectFieldClassName,
  objectFieldCss,
  scrollMarginTop = 0,
  title,
}) => (
  <div
    className={cx(emotionCssToClassName(objectFieldCss), objectFieldClassName)}
  >
    {title && (
      <a
        href={`#${transformTitleToId(title)}`}
        id={transformTitleToId(title)}
        style={{ scrollMarginTop }}
      >
        <SettingsCardTitle id={id}>{title}</SettingsCardTitle>
      </a>
    )}
    {description}
    <SettingsCard data-testid={dataTestId}>{children}</SettingsCard>
  </div>
);
