import { useState } from "react";
import { Button } from "@via-ds/components/button";
import { Disclaimer, InlineCode } from "@via-ds/components/typography";
import {
  ViaBaseTable,
  ViaColumnDef,
  useTable,
} from "@evg-ui/lib/components/Table";
import { DisplayModal } from "components/DisplayModal";
import { MetadataItem } from "components/MetadataCard";
import { IncludedLocalModule } from "gql/generated/types";
import styles from "./IncludedLocalModules.module.css";

interface Props {
  includedLocalModules: IncludedLocalModule[];
}

const IncludedLocalModules: React.FC<Props> = ({ includedLocalModules }) => {
  const [showModal, setShowModal] = useState<boolean>(false);

  const table = useTable<IncludedLocalModule>({
    columns,
    data: includedLocalModules,
    enableColumnFilters: false,
  });

  return (
    <>
      <MetadataItem>
        <Button
          aria-haspopup="dialog"
          data-testid="included-local-modules-link"
          onPress={() => setShowModal(true)}
          size="small"
          variant="tertiary"
        >
          View included modules ({includedLocalModules.length})
        </Button>
      </MetadataItem>
      <DisplayModal
        data-testid="included-local-modules-modal"
        isOpen={showModal}
        onOpenChange={setShowModal}
        size="large"
        title="Included Local Modules"
      >
        <Disclaimer>
          These are the local modules that were included in the patch when{" "}
          <InlineCode>--include-modules</InlineCode> was used.
        </Disclaimer>
        <div className={styles.overflowContainer}>
          <ViaBaseTable shouldAlternateRowColor table={table} />
        </div>
      </DisplayModal>
    </>
  );
};

export default IncludedLocalModules;

const columns: ViaColumnDef<IncludedLocalModule>[] = [
  {
    accessorKey: "module",
    header: "Module",
  },
  {
    accessorKey: "fileName",
    header: "Filename",
  },
];
