import { LinkButton } from "@via-ds/components/button";

interface Props {
  onClick: () => void;
  to: string;
}

export const TaskHistoryTestsButton: React.FC<Props> = ({ onClick, to }) => (
  <LinkButton
    data-testid="task-history-tests-btn"
    href={to}
    onPress={onClick}
    size="small"
  >
    History
  </LinkButton>
);
