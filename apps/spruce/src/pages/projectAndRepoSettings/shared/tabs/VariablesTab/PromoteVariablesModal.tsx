import { useReducer, useState } from "react";
import { useMutation } from "@apollo/client/react";
import { Button } from "@via-ds/components/button";
import { Checkbox } from "@via-ds/components/checkbox";
import { AlertDialog, DialogRoot } from "@via-ds/components/dialog";
import { Content } from "@via-ds/components/structure";
import {
  Tooltip,
  TooltipRoot,
  TooltipTrigger,
} from "@via-ds/components/tooltip";
import { Body, Text } from "@via-ds/components/typography";
import ImportantWithCircle from "@via-ds/icons/ImportantWithCircle";
import { useToastContext } from "@evg-ui/lib/context/toast";
import {
  PromoteVarsToRepoMutation,
  PromoteVarsToRepoMutationVariables,
} from "gql/generated/types";
import { PROMOTE_VARS_TO_REPO } from "gql/mutations";
import { useHasProjectOrRepoEditPermission } from "hooks";
import styles from "./PromoteVariablesModal.module.css";

type Action =
  | { type: "checkCheckbox"; names: string[] }
  | { type: "uncheckCheckbox"; names: string[] };

const reducer = (state: Set<string>, action: Action): Set<string> => {
  switch (action.type) {
    case "checkCheckbox":
      action.names.forEach((name) => state.add(name));
      return new Set(state);
    case "uncheckCheckbox":
      action.names.forEach((name) => state.delete(name));
      return new Set(state);
    default:
      throw new Error("Unknown action type");
  }
};

type ProjectVariable = {
  name: string;
  inRepo: boolean;
};

interface PromoteVariablesModalProps {
  handleClose: () => void;
  open: boolean;
  projectId: string;
  variables: ProjectVariable[];
}

export const PromoteVariablesModal: React.FC<PromoteVariablesModalProps> = ({
  handleClose,
  open,
  projectId,
  variables,
}) => {
  const dispatchToast = useToastContext();
  const [promoteVarsToRepo] = useMutation<
    PromoteVarsToRepoMutation,
    PromoteVarsToRepoMutationVariables
  >(PROMOTE_VARS_TO_REPO, {
    onCompleted() {
      dispatchToast.success(`Successfully moved variables to repo.`);
    },
    onError(err) {
      dispatchToast.error(
        `There was an error moving the variables: ${err.message}`,
      );
    },
  });

  const [selected, setSelected] = useReducer(reducer, new Set<string>());

  const handleChangeCheckbox = (name: string) => (isSelected: boolean) => {
    setSelected({
      type: isSelected ? "checkCheckbox" : "uncheckCheckbox",
      names: [name],
    });
  };

  const handleSelectAll = () => {
    const names = variables.map(({ name }) => name);
    setSelected({
      type:
        selected.size === variables.length
          ? "uncheckCheckbox"
          : "checkCheckbox",
      names,
    });
  };

  const onConfirm = () => {
    promoteVarsToRepo({
      variables: {
        projectId,
        varNames: Array.from(selected),
      },
      refetchQueries: ["ProjectSettings", "RepoSettings"],
    });
    handleClose();
  };

  return (
    <DialogRoot
      isOpen={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          handleClose();
        }
      }}
    >
      <AlertDialog data-testid="promote-vars-modal">
        <Text slot="title">Move Variables to Repo</Text>
        <Content>
          <Body>
            Variables will be moved to the repo to which this project is
            attached, allowing them to be used by all attached projects. They
            will be deleted from this project.
          </Body>
          <div className={styles.selectAll}>
            <Button onPress={handleSelectAll} size="small">
              {selected.size === variables.length
                ? "Deselect all"
                : "Select all"}
            </Button>
          </div>
          {variables.map(({ inRepo, name }) => (
            <Checkbox
              key={name}
              data-testid="promote-var-checkbox"
              isSelected={selected.has(name)}
              onChange={handleChangeCheckbox(name)}
            >
              {name}
              {inRepo && <DuplicateVarTooltip />}
            </Checkbox>
          ))}
        </Content>
        <Button slot="cancel">Cancel</Button>
        <Button
          isDisabled={selected.size === 0}
          onPress={onConfirm}
          slot="action"
        >
          {getButtonText(selected.size)}
        </Button>
      </AlertDialog>
    </DialogRoot>
  );
};

const getButtonText = (selectedCount: number) =>
  `Move ${selectedCount === 0 ? "" : selectedCount} variable${
    selectedCount === 1 ? "" : "s"
  }`;

const DuplicateVarTooltip: React.FC = () => (
  <TooltipRoot align="center">
    <TooltipTrigger>
      <span className={styles.duplicateIcon} data-testid="duplicate-var-icon">
        <ImportantWithCircle size="small" />
      </span>
    </TooltipTrigger>
    <Tooltip data-testid="duplicate-var-tooltip">
      This variable is also defined in the repo. Moving it will replace the repo
      value with the value found in this project.
    </Tooltip>
  </TooltipRoot>
);

interface PromoteVariablesModalButtonProps {
  projectId: string;
  variables: ProjectVariable[];
}

export const PromoteVariablesModalButton: React.FC<
  PromoteVariablesModalButtonProps
> = ({ projectId, variables }) => {
  const [modalOpen, setModalOpen] = useState(false);

  const { canEdit } = useHasProjectOrRepoEditPermission(projectId);

  return (
    <>
      {modalOpen && (
        <PromoteVariablesModal
          handleClose={() => setModalOpen(false)}
          open={modalOpen}
          projectId={projectId}
          variables={variables}
        />
      )}
      <TooltipRoot>
        <TooltipTrigger>
          <Button
            data-testid="promote-vars-button"
            isDisabled={!canEdit}
            onPress={() => setModalOpen(true)}
            size="small"
          >
            Select variables to move to repo
          </Button>
        </TooltipTrigger>
        <Tooltip>
          Opens a confirmation modal where you can select which variables to
          move to the repo.
        </Tooltip>
      </TooltipRoot>
    </>
  );
};
