import { Children } from "react";
import { InfoSprinkle } from "@via-ds/components/info-sprinkle";
import { LabeledValue } from "@via-ds/components/labeled-value";
import { Skeleton } from "@via-ds/components/skeleton";
import { Align, Orientation } from "@via-ds/components/types";
import {
  Body,
  H5,
  H6,
  Label,
  Link,
  TextAliasProps,
} from "@via-ds/components/typography";
import { size } from "@evg-ui/lib/constants/tokens";
import { ErrorWrapper } from "components/ErrorWrapper";
import { SiderCard } from "components/styles";
import { Divider } from "components/styles/Divider";
import styles from "./index.module.css";

interface MetadataTitleWithLinkProps {
  href: string;
  title: string;
}

export const MetadataTitleWithAPILink: React.FC<MetadataTitleWithLinkProps> = ({
  href,
  title,
}) => (
  <div className={styles.titleWrapper}>
    <MetadataCardTitle>{title}</MetadataCardTitle>
    <Link className={styles.apiLink} href={href}>
      Open in API
    </Link>
  </div>
);

interface Props {
  className?: string;
  error?: Error;
  loading?: boolean;
  title?: React.ReactNode;
  children: React.ReactNode;
}

const MetadataCard: React.FC<Props> = ({
  children,
  error,
  loading,
  title,
  ...rest
}) => (
  <SiderCard {...rest}>
    {title && (
      <>
        {typeof title === "string" ? (
          <MetadataCardTitle>{title}</MetadataCardTitle>
        ) : (
          title
        )}
        <Divider />
      </>
    )}
    {loading && !error && (
      <Skeleton isLoading>
        <div className={styles.itemsContainer}>
          <Body>Loading metadata</Body>
          <Body>Loading metadata</Body>
          <Body>Loading metadata</Body>
        </div>
      </Skeleton>
    )}
    {error && !loading && (
      <ErrorWrapper data-testid="metadata-card-error">
        {error.message}
      </ErrorWrapper>
    )}
    {!loading && !error && (
      <div className={styles.itemsContainer}>{children}</div>
    )}
  </SiderCard>
);

interface ItemProps {
  children: React.ReactNode;
  "data-testid"?: string;
  elementType?: "p" | "div";
  label?: string;
  labelColor?: string;
  orientation?: Orientation;
  tooltipDescription?: string;
}

export const MetadataItem: React.FC<ItemProps> = ({
  children,
  "data-testid": dataTestId,
  elementType = "p",
  label,
  labelColor,
  orientation = Orientation.Horizontal,
  tooltipDescription,
}) => (
  <div className={styles.itemWrapper}>
    {label ? (
      <LabeledValue
        className={styles.item}
        data-testid={dataTestId}
        orientation={orientation}
      >
        <Label style={labelColor ? { color: labelColor } : undefined}>
          {label}
          {orientation === Orientation.Horizontal ? ":" : null}
        </Label>
        <Body elementType={elementType === "div" ? "div" : "span"}>
          {children}
        </Body>
      </LabeledValue>
    ) : (
      <Body
        className={styles.item}
        data-testid={dataTestId}
        elementType={elementType}
      >
        {children}
      </Body>
    )}
    {tooltipDescription && (
      <InfoSprinkle align={Align.End}>{tooltipDescription}</InfoSprinkle>
    )}
  </div>
);

interface MetadataSectionProps {
  children?: React.ReactNode;
  title?: string;
}

export const MetadataSection: React.FC<MetadataSectionProps> = ({
  children,
  title,
}) => {
  if (Children.toArray(children).length === 0) return null;
  return (
    <div>
      {title && (
        <>
          <H6 className={styles.header}>{title}</H6>
          <Divider margin={`${size.xxs} 0`} />
        </>
      )}
      <div className={styles.itemsContainer}>{children}</div>
    </div>
  );
};

export const MetadataLabel: React.FC<{
  children?: React.ReactNode;
  color?: string;
}> = ({ children, color }) => (
  <strong style={color ? { color } : undefined}>{children}</strong>
);

export const MetadataCardTitle: React.FC<TextAliasProps> = (props) => (
  <H5 {...props} />
);

export default MetadataCard;

export { ProjectMetadata } from "./Fields/ProjectMetadata";
