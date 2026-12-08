import { useState } from "react";
import { ConfirmationModal } from "@leafygreen-ui/confirmation-modal";
import { Body, InlineCode } from "@leafygreen-ui/typography";
import { Checkbox, CheckboxGroup } from "@via-ds/components";

interface Props {
  id: string;
  isRepo: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const TrunkMergeQueueModal: React.FC<Props> = ({
  id,
  isRepo,
  onCancel,
  onConfirm,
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
      value: "enqueue",
      label:
        "I accept that any PR Trunk lets someone enqueue, including PRs from forks, runs with merge queue credentials.",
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
      cancelButtonProps={{ onClick: onCancel }}
      confirmButtonProps={{
        children: "Enable",
        disabled: checked.length !== checklist.length,
        onClick: onConfirm,
      }}
      open
      title="Enable Trunk Merge Queue?"
      variant="danger"
    >
      {isRepo && (
        <Body>
          Branch projects that default to the repo setting inherit this without
          their own checklist.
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
