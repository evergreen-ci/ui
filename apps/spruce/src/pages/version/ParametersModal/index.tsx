import { useState } from "react";
import { Button } from "@via-ds/components/button";
import {
  ViaBaseTable,
  ViaColumnDef,
  useTable,
} from "@evg-ui/lib/components/Table";
import { DisplayModal } from "components/DisplayModal";
import { MetadataItem } from "components/MetadataCard";
import { Parameter } from "gql/generated/types";
import styles from "./ParametersModal.module.css";

interface ParametersProps {
  parameters: Parameter[];
}

export const ParametersModal: React.FC<ParametersProps> = ({ parameters }) => {
  const [showModal, setShowModal] = useState<boolean>(false);

  const table = useTable<Parameter>({
    columns,
    data: parameters,
    enableColumnFilters: false,
  });

  return (
    <>
      {parameters !== undefined && parameters.length > 0 && (
        <MetadataItem>
          <Button
            aria-haspopup="dialog"
            data-testid="parameters-link"
            onPress={() => setShowModal(true)}
            size="small"
            variant="tertiary"
          >
            Patch Parameters
          </Button>
        </MetadataItem>
      )}
      <DisplayModal
        data-testid="parameters-modal"
        isOpen={showModal}
        onOpenChange={setShowModal}
        size="large"
        title="Patch Parameters"
      >
        <div className={styles.overflowContainer}>
          <ViaBaseTable shouldAlternateRowColor table={table} />
        </div>
      </DisplayModal>
    </>
  );
};

const columns: ViaColumnDef<Parameter>[] = [
  {
    accessorKey: "key",
    header: "Key",
  },
  {
    accessorKey: "value",
    header: "Value",
  },
];
