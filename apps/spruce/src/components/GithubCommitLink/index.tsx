import { Link } from "@via-ds/components/typography";
import { Icon } from "@evg-ui/lib/components/Icon";
import { RevisionLink } from "components/RevisionLink";
import {
  getGithubCommitUrl,
  getGithubPRUrl,
} from "constants/externalResources";
import styles from "./GithubCommitLink.module.css";

interface GithubCommitLinkProps {
  "data-testid"?: string;
  onClick?: () => void;
  owner: string;
  prNumber?: number;
  repo: string;
  revision: string;
}

export const GithubCommitLink: React.FC<GithubCommitLinkProps> = ({
  "data-testid": dataTestId,
  onClick,
  owner,
  prNumber,
  repo,
  revision,
}) => (
  <Link
    data-testid={dataTestId}
    href={
      prNumber
        ? getGithubPRUrl(owner, repo, prNumber, revision)
        : getGithubCommitUrl(owner, repo, revision)
    }
    linkStyle="internal"
    onPress={onClick}
    rel="noopener noreferrer"
    target="_blank"
  >
    <span className={styles.icon}>
      <Icon fill="var(--via-color-neutral-900)" glyph="GitHub" />
    </span>
    {owner}/{repo}@<wbr />
    <RevisionLink revision={revision} />
  </Link>
);
