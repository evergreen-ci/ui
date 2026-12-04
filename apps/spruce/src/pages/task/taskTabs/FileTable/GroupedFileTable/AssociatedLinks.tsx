import { Link } from "@via-ds/components/typography";
import { isValidHttpOrT2Url, isValidHttpUrl } from "@evg-ui/lib/utils/url";
import styles from "./AssociatedLinks.module.css";
import { FileTableRow, GroupedFilesFile } from "./types";

export const processFilesWithAssociatedLinks = (
  files: GroupedFilesFile[],
): FileTableRow[] =>
  files.map((file) => ({
    associatedLinks:
      file.associatedLinks?.filter(({ link }) => isValidHttpOrT2Url(link)) ??
      [],
    name: file.name,
    link: isValidHttpUrl(file.link) ? file.link : null,
    urlParsley: isValidHttpUrl(file.urlParsley) ? file.urlParsley : null,
  }));

interface AssociatedLinksProps {
  file: FileTableRow;
  onLinkPress: (linkName: string) => void;
}

export const AssociatedLinks: React.FC<AssociatedLinksProps> = ({
  file,
  onLinkPress,
}) => (
  <ul className={styles.links} data-testid="associated-links-container">
    {file.associatedLinks.map(({ link, name }) => (
      <li key={link}>
        <Link
          data-testid="associated-link"
          href={link}
          onPress={() => onLinkPress(name)}
        >
          {name}
        </Link>
      </li>
    ))}
  </ul>
);
