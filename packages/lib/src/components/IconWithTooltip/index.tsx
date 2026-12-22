import {
  Tooltip,
  TooltipRoot,
  TooltipTrigger,
} from "@via-ds/components/tooltip";
import { Icon } from "../Icon";
import styles from "./index.module.css";

interface IconWithTooltipProps extends React.ComponentProps<typeof Icon> {
  ["data-testid"]?: string;
}

const IconWithTooltip: React.FC<IconWithTooltipProps> = ({
  children,
  "data-testid": dataTestId,
  ...rest
}) => (
  <TooltipRoot align="center" side="top">
    <TooltipTrigger>
      <span className={styles.iconWrapper} data-testid={dataTestId}>
        <Icon {...rest} />
      </span>
    </TooltipTrigger>
    <Tooltip>{children}</Tooltip>
  </TooltipRoot>
);
export default IconWithTooltip;
