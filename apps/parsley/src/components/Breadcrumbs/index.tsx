import { ComponentProps, Fragment, ReactNode } from "react";
import styled from "@emotion/styled";
import { palette } from "@leafygreen-ui/palette";
import { Tooltip } from "@leafygreen-ui/tooltip";
import { Link } from "@via-ds/components/typography";
import ChevronRight from "@via-ds/icons/ChevronRight";
import { size } from "@evg-ui/lib/constants/tokens";
import { trimStringFromMiddle } from "@evg-ui/lib/utils/string";

const { gray } = palette;

export interface Breadcrumb {
  "data-testid"?: string;
  href?: string;
  linkProps?: Pick<ComponentProps<typeof Link>, "linkStyle" | "rel" | "target">;
  onPress?: () => void;
  text: ReactNode;
  tooltipText?: ReactNode;
  trimLength?: number;
}
interface BreadcrumbsProps {
  breadcrumbs: Breadcrumb[];
}
const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ breadcrumbs }) => (
  <Container data-testid="breadcrumb-container">
    {breadcrumbs.map((bc, index) => (
      <Fragment key={`breadcrumb-${bc["data-testid"]}`}>
        <BreadcrumbFragment breadcrumb={bc} />
        {breadcrumbs.length - 1 !== index && (
          <ChevronRight
            data-testid="breadcrumb-chevron"
            fill={gray.dark2}
            size="small"
          />
        )}
      </Fragment>
    ))}
  </Container>
);

interface BreadcrumbFragmentProps {
  breadcrumb: Breadcrumb;
}
const BreadcrumbFragment: React.FC<BreadcrumbFragmentProps> = ({
  breadcrumb,
}) => {
  const {
    "data-testid": dataTestId,
    href,
    linkProps,
    onPress,
    text = "",
    tooltipText,
    trimLength = 30,
  } = breadcrumb;
  const shouldTrimMessage =
    typeof text === "string" ? text?.length > trimLength : false;
  const message =
    typeof text === "string" ? trimStringFromMiddle(text, trimLength) : text;

  const trigger = href ? (
    <Link data-testid={dataTestId} href={href} onPress={onPress} {...linkProps}>
      {message}
    </Link>
  ) : (
    <div data-testid={dataTestId}>{message}</div>
  );

  return (
    <Tooltip
      data-testid="breadcrumb-tooltip"
      enabled={shouldTrimMessage || !!tooltipText}
      trigger={trigger}
      triggerEvent="hover"
    >
      {tooltipText || text}
    </Tooltip>
  );
};

const Container = styled.nav`
  display: flex;
  align-items: center;
  gap: ${size.xxs};
`;

export default Breadcrumbs;
