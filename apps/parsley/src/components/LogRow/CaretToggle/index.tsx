import styled from "@emotion/styled";
import { IconButton } from "@leafygreen-ui/icon-button";
import { palette } from "@leafygreen-ui/palette";
import ChevronRight from "@via-ds/icons/ChevronRight";

const { gray } = palette;

interface Props {
  onClick: () => void;
  open: boolean;
}
const CaretToggle: React.FC<Props> = ({ onClick, open }) => (
  <IconButton
    aria-label={`${open ? "Close" : "Open"} section`}
    data-testid="caret-toggle"
    onClick={onClick}
  >
    <AnimatedIcon fill={gray.dark1} open={open} />
  </IconButton>
);

const AnimatedIcon = styled(ChevronRight)<{ open: boolean }>`
  transform: ${({ open }): string => (open ? "rotate(90deg)" : "unset")};
  transition-property: transform;
  transition-duration: var(--via-duration-default);
`;

export { CaretToggle };
