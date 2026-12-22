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
    className={styles.link}
    data-testid={dataTestId}
    href={
      prNumber
        ? getGithubPRUrl(owner, repo, prNumber, revision)
        : getGithubCommitUrl(owner, repo, revision)
    }
    isStandalone={false}
    onPress={onClick}
  >
    <span className={styles.icon}>
      <Icon glyph="GitHub" />
    </span>
    <span className={styles.repo}>
      {owner}/{repo}@<wbr />
    </span>
    <RevisionLink revision={revision} />
  </Link>
);
