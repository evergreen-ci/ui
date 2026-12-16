import { useEffect, useState } from "react";
import { Button } from "@via-ds/components/button";
import { CopyButton as ViaCopyButton } from "@via-ds/components/copyable";
import Checkmark from "@via-ds/icons/Checkmark";
import Copy from "@via-ds/icons/Copy";

interface Props {
  textToCopy: string;
  tooltipLabel: string;
}

const COPY_TIMEOUT = 2000;

export const CopyButton: React.FC<Props> = ({ textToCopy, tooltipLabel }) => {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (copied) {
      const timeoutId = setTimeout(() => {
        setCopied(false);
      }, COPY_TIMEOUT);

      return () => clearTimeout(timeoutId);
    }
  }, [copied]);

  return (
    <ViaCopyButton
      copyText={textToCopy}
      hoverLabel={tooltipLabel}
      onCopy={() => setCopied(true)}
    >
      <Button aria-label={tooltipLabel} data-testid="copy-button" size="small">
        {copied ? <Checkmark /> : <Copy />}
      </Button>
    </ViaCopyButton>
  );
};
