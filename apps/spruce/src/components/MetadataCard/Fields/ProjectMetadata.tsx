import { Badge, BadgeVariant } from "@via-ds/components/badge";
import {
  Tooltip,
  TooltipRoot,
  TooltipTrigger,
} from "@via-ds/components/tooltip";
import { Link } from "@via-ds/components/typography";
import { MetadataItem } from "components/MetadataCard";
import { getWaterfallRoute } from "constants/routes";
import { Project } from "gql/generated/types";

type ProjectProps = Pick<
  Project,
  "enabled" | "identifier" | "owner" | "repo"
> & {
  handleClick: () => void;
};

export const ProjectMetadata: React.FC<ProjectProps> = ({
  enabled,
  handleClick,
  identifier,
  owner,
  repo,
}) => (
  <MetadataItem label="Project">
    <Link href={getWaterfallRoute(identifier)} onPress={handleClick}>
      {identifier || `${owner}/${repo}`}
    </Link>{" "}
    {enabled ? null : (
      <TooltipRoot>
        <TooltipTrigger>
          <Badge variant={BadgeVariant.Status}>Disabled</Badge>
        </TooltipTrigger>
        <Tooltip>Disabled projects are unable to run tasks.</Tooltip>
      </TooltipRoot>
    )}
  </MetadataItem>
);
