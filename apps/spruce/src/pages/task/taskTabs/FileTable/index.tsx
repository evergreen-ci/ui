import { useState } from "react";
import { useQuery } from "@apollo/client/react";
import { Body } from "@via-ds/components/typography";
import { useErrorToast } from "@evg-ui/lib/hooks";
import TextInputWithValidation from "components/TextInputWithValidation";
import { TaskFilesQuery, TaskFilesQueryVariables } from "gql/generated/types";
import { TASK_FILES } from "gql/queries";
import { validateRegexp } from "utils/validators";
import styles from "./FileTable.module.css";
import GroupedFileTable from "./GroupedFileTable";
import { filterGroupedFiles } from "./utils";

interface FileTableProps {
  taskId: string;
  execution: number;
}
const FileTable: React.FC<FileTableProps> = ({ execution, taskId }) => {
  const [search, setSearch] = useState("");
  const { data, error, loading } = useQuery<
    TaskFilesQuery,
    TaskFilesQueryVariables
  >(TASK_FILES, {
    variables: {
      taskId,
      execution,
    },
  });
  useErrorToast(error, "Unable to load task files");
  const { files } = data?.task ?? {};
  const { groupedFiles = [] } = files ?? {};
  const filteredGroupedFiles = filterGroupedFiles(
    groupedFiles,
    new RegExp(search, "i"),
  );

  // We only want to show the file group name if there are multiple file groups.
  const hasMultipleFileGroups = groupedFiles.length > 1;

  const isLoading = !files && loading; // TODO: Re-evaluate in DEVPROD-33191.

  return (
    <>
      <TextInputWithValidation
        aria-label="Search file names"
        className={styles.searchInput}
        data-testid="file-search-input"
        onChange={(v) => setSearch(v)}
        placeholder="File name regex"
        validator={validateRegexp}
        validatorErrorMessage="Invalid regex"
      />
      {isLoading && <GroupedFileTable files={[]} loading />}
      {!isLoading && filteredGroupedFiles.length === 0 && (
        <Body>No files found</Body>
      )}
      {filteredGroupedFiles.map(({ files: taskFiles, taskName }) => (
        <GroupedFileTable
          key={taskName}
          files={taskFiles ?? []}
          taskName={hasMultipleFileGroups ? (taskName ?? "") : ""}
        />
      ))}
    </>
  );
};

export default FileTable;
