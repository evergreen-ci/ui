import { useState } from "react";
import { ConfirmationModal } from "@leafygreen-ui/confirmation-modal";
import { Body, InlineCode } from "@leafygreen-ui/typography";
import { Checkbox, CheckboxGroup } from "@via-ds/components";

interface Props {
  id: string;
  isRepo: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  open: boolean;
}

export const TrunkMergeQueueModal: React.FC<Props> = ({
  id,
  isRepo,
  onCancel,
  onConfirm,
  open,
}) => {
  const [checked, setChecked] = useState<string[]>([]);
  const externalID = isRepo
    ? "<project ID>-github_merge_request"
    : `${id}-github_merge_request`;
  const checklist = [
    {
      value: "branches",
      label: (
        <>
          Pushes to <InlineCode>trunk-merge/**/*</InlineCode> are restricted to
          the Trunk app, or I accept that anyone with write access can change
          code that runs as merge queue tasks.
        </>
      ),
    },
    {
      value: "permissions",
      label:
        "A GitHub token permission group is set for the merge queue. Without one, these tasks get a token with all permissions.",
    },
    {
      value: "aws",
      label: (
        <>
          No AWS role trusts the external ID{" "}
          <InlineCode>{externalID}</InlineCode> for anything code from these
          branches should not reach.
        </>
      ),
    },
  ];

  return (
    <ConfirmationModal
      cancelButtonProps={{
        onClick: () => {
          setChecked([]);
          onCancel();
        },
      }}
      confirmButtonProps={{
        children: "Enable",
        disabled: checked.length !== checklist.length,
        onClick: () => {
          setChecked([]);
          onConfirm();
        },
      }}
      data-testid="trunk-merge-queue-modal"
      open={open}
      title="Enable Trunk Merge Queue?"
      variant="danger"
    >
      {isRepo && (
        <Body>
          This applies to every branch project that defaults to the repo
          setting.
        </Body>
      )}
      <CheckboxGroup
        aria-label="Trunk merge queue checklist"
        onChange={setChecked}
        value={checked}
      >
        {checklist.map(({ label, value }) => (
          <Checkbox key={value} value={value}>
            {label}
          </Checkbox>
        ))}
      </CheckboxGroup>
    </ConfirmationModal>
  );
};
