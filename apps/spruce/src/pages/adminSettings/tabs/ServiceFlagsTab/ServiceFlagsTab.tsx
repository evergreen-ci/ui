import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import styled from "@emotion/styled";
import { Body, Skeleton } from "@via-ds/components";
import { Button } from "@via-ds/components/button";
import { InlineCode } from "@via-ds/components/typography";
import { size } from "@evg-ui/lib/constants/tokens";
import { useToastContext } from "@evg-ui/lib/context/toast";
import { SpruceForm } from "components/SpruceForm";
import {
  ServiceFlagInput,
  ServiceFlagsListQuery,
  ServiceFlagsListQueryVariables,
  SetServiceFlagsMutation,
  SetServiceFlagsMutationVariables,
} from "gql/generated/types";
import { SET_SERVICE_FLAGS } from "gql/mutations";
import { SERVICE_FLAGS_LIST } from "gql/queries";
import { getFormSchema } from "./getFormSchema";

type ServiceFlag = NonNullable<
  NonNullable<ServiceFlagsListQuery["adminSettings"]>["serviceFlagsList"]
>[number];

export const ServiceFlagsTab: React.FC = () => {
  const { data, loading } = useQuery<
    ServiceFlagsListQuery,
    ServiceFlagsListQueryVariables
  >(SERVICE_FLAGS_LIST);

  if (loading) {
    return (
      <div data-testid="admin-settings-skeleton">
        <Skeleton isLoading>
          <Body>Loading service flags</Body>
          <Body>Loading service flags</Body>
          <Body>Loading service flags</Body>
        </Skeleton>
      </div>
    );
  }

  return (
    <ServiceFlagsForm
      serviceFlagsList={data?.adminSettings?.serviceFlagsList ?? []}
    />
  );
};

const ServiceFlagsForm: React.FC<{ serviceFlagsList: ServiceFlag[] }> = ({
  serviceFlagsList,
}) => {
  const dispatchToast = useToastContext();
  const serviceFlagNames = serviceFlagsList.map(({ name }) => name).join(",");

  const { fields, schema, uiSchema } = useMemo(
    () => getFormSchema(serviceFlagsList.map(({ name }) => name)),
    // Schema only needs to change if the set of flag names changes, which
    // happens when new flags are added to the backend.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [serviceFlagNames],
  );

  const [formData, setFormData] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(
      serviceFlagsList.map(({ enabled, name }) => [name, enabled]),
    ),
  );

  const changedFlags: ServiceFlagInput[] = serviceFlagsList
    .filter(({ enabled, name }) => formData[name] !== enabled)
    .map(({ name }) => ({ enabled: formData[name], name }));

  const [setServiceFlags, { loading }] = useMutation<
    SetServiceFlagsMutation,
    SetServiceFlagsMutationVariables
  >(SET_SERVICE_FLAGS, {
    onCompleted: () => {
      dispatchToast.success("Service flags saved successfully");
    },
    onError: (err) => {
      dispatchToast.error(`Error saving service flags: ${err.message}`);
    },
  });

  return (
    <div>
      <SaveRow>
        <em>
          Checked means <InlineCode>true</InlineCode> in database.
        </em>
        <Button
          data-testid="save-settings-button"
          isDisabled={changedFlags.length === 0 || loading}
          isPending={loading}
          onPress={() =>
            setServiceFlags({ variables: { updatedFlags: changedFlags } })
          }
          variant="primary"
        >
          Save changes on page
        </Button>
      </SaveRow>
      <SpruceForm
        fields={fields}
        formData={formData}
        onChange={({ formData: newData }) => {
          setFormData(newData);
        }}
        schema={schema}
        uiSchema={uiSchema}
      />
    </div>
  );
};

const SaveRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: ${size.s};
`;
