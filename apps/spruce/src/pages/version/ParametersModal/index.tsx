import { useState } from "react";
import { Button } from "@via-ds/components/button";
import { Content } from "@via-ds/components/structure";
import {
  ViaBaseTable,
  ViaColumnDef,
  useTable,
} from "@evg-ui/lib/components/Table";
import { DisplayModal } from "components/DisplayModal";
import { MetadataItem } from "components/MetadataCard";
import { Parameter } from "gql/generated/types";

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
        <Content isScrollable>
          <ViaBaseTable shouldAlternateRowColor table={table} />
        </Content>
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
