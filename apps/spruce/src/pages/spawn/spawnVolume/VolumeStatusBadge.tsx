import { Badge, BadgeVariant } from "@via-ds/components/badge";

interface Props {
  migrating: boolean;
  hostId?: string;
}

export const VolumeStatusBadge: React.FC<Props> = ({ hostId, migrating }) => {
  const { text, variant } = getBadge(migrating, hostId);
  return (
    <Badge data-testid="volume-status-badge" variant={variant}>
      {text}
    </Badge>
  );
};

const getBadge = (
  migrating: boolean,
  hostId?: string,
): { text: string; variant: BadgeVariant } => {
  if (migrating) {
    return {
      text: "Migrating",
      variant: BadgeVariant.Warning,
    };
  }

  if (hostId) {
    return {
      text: "Mounted",
      variant: BadgeVariant.Success,
    };
  }

  return {
    text: "Free",
    variant: BadgeVariant.Info,
  };
};
