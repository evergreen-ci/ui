import { CopyButton as ViaCopyButton } from "@via-ds/components/copyable";

interface Props {
  textToCopy: string;
  tooltipLabel: string;
}

export const CopyButton: React.FC<Props> = ({ textToCopy, tooltipLabel }) => (
  <ViaCopyButton
    aria-label={tooltipLabel}
    copyText={textToCopy}
    data-testid="copy-button"
    hoverLabel={tooltipLabel}
    isIconOnly
    size="small"
  />
);
