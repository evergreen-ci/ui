import { isValidHttpOrT2Url, isValidHttpUrl } from "@evg-ui/lib/utils/url";
import { FileTableRow, GroupedFilesFile } from "./types";

export const processFilesWithAssociatedLinks = (
  files: GroupedFilesFile[],
): FileTableRow[] =>
  files.map((file) => {
    const associatedLinks =
      file.associatedLinks?.filter(({ link }) => isValidHttpOrT2Url(link)) ??
      [];
    return {
      name: file.name,
      link: isValidHttpUrl(file.link) ? file.link : null,
      urlParsley: isValidHttpUrl(file.urlParsley) ? file.urlParsley : null,
      subRows:
        associatedLinks.length > 0
          ? associatedLinks.map(({ link, name }) => ({
              name,
              link,
              urlParsley: null,
            }))
          : undefined,
    };
  });
