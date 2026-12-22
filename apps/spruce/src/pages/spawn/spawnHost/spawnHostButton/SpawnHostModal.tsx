import { useMemo, useState } from "react";
import { skipToken, useMutation, useQuery } from "@apollo/client/react";
import { Button } from "@via-ds/components/button";
import { Dialog, DialogRoot } from "@via-ds/components/dialog";
import { Content, Footer, Header } from "@via-ds/components/structure";
import { Text } from "@via-ds/components/typography";
import { useLocation } from "react-router-dom";
import { useToastContext } from "@evg-ui/lib/context/toast";
import { useSpawnAnalytics } from "analytics";
import {
  getEnabledHoursCount,
  getHostUptimeError,
  getHostUptimeWarnings,
  validator,
} from "components/Spawn";
import {
  FormState,
  TokenExchangeState,
  formToGql,
  getFormSchema,
  useLoadFormSchemaData,
  useVirtualWorkstationDefaultExpiration,
} from "components/Spawn/spawnHostModal";
import { SpruceForm } from "components/SpruceForm";
import {
  SpawnHostMutation,
  SpawnHostMutationVariables,
  SpawnTaskQuery,
  SpawnTaskQueryVariables,
} from "gql/generated/types";
import { SPAWN_HOST } from "gql/mutations";
import { SPAWN_TASK } from "gql/queries";
import { useUserTimeZone } from "hooks";
import { getString, parseQueryString } from "utils/queryString";
import { useUserTokenExchange } from "./useUserTokenExchange";

interface SpawnHostModalProps {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export const SpawnHostModal: React.FC<SpawnHostModalProps> = ({
  open,
  setOpen,
}) => {
  const dispatchToast = useToastContext();
  const spawnAnalytics = useSpawnAnalytics();
  const timeZone =
    useUserTimeZone() || Intl.DateTimeFormat().resolvedOptions().timeZone;

  // Handle distroId, taskId query param
  const { search } = useLocation();
  const queryParams = parseQueryString(search);
  const taskIdQueryParam = getString(queryParams.taskId);
  const distroIdQueryParam = getString(queryParams.distroId);
  const { data: spawnTaskData } = useQuery<
    SpawnTaskQuery,
    SpawnTaskQueryVariables
  >(
    SPAWN_TASK,
    taskIdQueryParam && distroIdQueryParam
      ? { variables: { taskId: taskIdQueryParam } }
      : skipToken,
  );

  const { formSchemaInput, loading: loadingFormData } = useLoadFormSchemaData();

  const [spawnHostMutation, { loading: loadingSpawnHost }] = useMutation<
    SpawnHostMutation,
    SpawnHostMutationVariables
  >(SPAWN_HOST, {
    onCompleted: (hostMutation) => {
      const { id } = hostMutation?.spawnHost ?? {};
      dispatchToast.success(`Successfully spawned host ${id}`);
      setOpen(false);
    },
    onError: (err) => {
      dispatchToast.error(
        `There was an error while spawning your host: ${err.message}`,
      );
    },
    refetchQueries: ["MyHosts", "MyVolumes", "MyPublicKeys"],
  });

  const tokenExchangeState = useUserTokenExchange(!open);

  const [formState, setFormState] = useState<FormState>({});
  const [hasError, setHasError] = useState(true);

  const hostUptimeError = useMemo(
    () =>
      getHostUptimeError({
        hostUptime: formState.expirationDetails?.hostUptime,
        noExpiration: formState.expirationDetails?.noExpiration,
        permanentlyExempt: false,
      }),
    [
      formState.expirationDetails?.hostUptime,
      formState.expirationDetails?.noExpiration,
    ],
  );

  const selectedDistro = useMemo(
    () =>
      formSchemaInput?.distros?.find(
        ({ name }) => name === formState.requiredSection?.distro,
      ),
    [formSchemaInput.distros, formState.requiredSection?.distro],
  );
  const isVirtualWorkstation = selectedDistro?.isVirtualWorkStation ?? false;

  useVirtualWorkstationDefaultExpiration({
    isVirtualWorkstation,
    setFormState,
    formState,
    disableExpirationCheckbox: formSchemaInput.disableExpirationCheckbox,
  });

  const hostUptimeWarnings = useMemo(() => {
    const { enabledHoursCount, enabledWeekdaysCount } = getEnabledHoursCount(
      formState.expirationDetails?.hostUptime,
    );
    const warnings = getHostUptimeWarnings({
      enabledHoursCount,
      enabledWeekdaysCount,
      runContinuously:
        formState?.expirationDetails?.hostUptime?.sleepSchedule?.timeSelection
          ?.runContinuously ?? false,
    });
    return { enabledHoursCount, warnings };
  }, [formState.expirationDetails?.hostUptime]);

  const { schema, uiSchema } = getFormSchema({
    ...formSchemaInput,
    availableRegions: selectedDistro?.availableRegions ?? [],
    distroIdQueryParam,
    hostUptimeError,
    hostUptimeWarnings,
    isMigration: false,
    tokenExchangeState,
    isVirtualWorkstation,
    spawnTaskData: spawnTaskData?.task,
    timeZone:
      formState?.expirationDetails?.hostUptime?.details?.timeZone || timeZone,
    useSetupScript: !!formState?.setupScriptSection?.defineSetupScriptCheckbox,
    useProjectSetupScript: !!formState?.loadData?.runProjectSpecificSetupScript,
  });

  if (loadingFormData) {
    return null;
  }

  const spawnHost = () => {
    const mutationInput = formToGql({
      isVirtualWorkStation: selectedDistro?.isVirtualWorkStation ?? false,
      formData: formState,
      myPublicKeys: formSchemaInput.myPublicKeys ?? [],
      spawnTaskData: spawnTaskData?.task,
    });
    spawnAnalytics.sendEvent({
      name: "Created a spawn host",
      "host.is_volume_migration": false,
      "host.is_workstation": selectedDistro?.isVirtualWorkStation || false,
      "host.distro.id": selectedDistro?.name || "",
      "host.is_unexpirable": mutationInput?.noExpiration || false,
      "host.is_from_task": !!(taskIdQueryParam && distroIdQueryParam),
    });
    spawnHostMutation({
      variables: { spawnHostInput: mutationInput },
    });
  };

  const requiresSpawnHostAuthentication =
    !!formState?.loadData?.loadDataOntoHostAtStartup &&
    tokenExchangeState !== TokenExchangeState.TokenValid;

  return (
    <DialogRoot isOpen={open} onOpenChange={setOpen}>
      <Dialog data-testid="spawn-host-modal">
        <Header>
          <Text slot="title">Spawn New Host</Text>
        </Header>
        <Content isScrollable>
          {/* RJSF can skip a schema update triggered by the same change event. */}
          <SpruceForm
            key={isVirtualWorkstation ? "virtual-workstation" : "standard-host"}
            customValidate={validator(false)}
            formData={formState}
            onChange={({ errors, formData }) => {
              setFormState(formData);
              setHasError(errors.length > 0);
            }}
            schema={schema}
            uiSchema={uiSchema}
          />
        </Content>
        <Footer>
          <Button slot="close">Cancel</Button>
          <Button
            isDisabled={
              hasError || loadingSpawnHost || requiresSpawnHostAuthentication
            }
            onPress={spawnHost}
            variant="primary"
          >
            {loadingSpawnHost ? "Spawning" : "Spawn a host"}
          </Button>
        </Footer>
      </Dialog>
    </DialogRoot>
  );
};
