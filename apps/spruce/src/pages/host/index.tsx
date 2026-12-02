import { useState } from "react";
import { skipToken, useQuery } from "@apollo/client/react";
import { Button, CodeBlock, CodeSnippet, CopyButton } from "@via-ds/components";
import Copy from "@via-ds/icons/Copy";
import { useParams } from "react-router-dom";
import { ALL_VALUE } from "@evg-ui/lib/components/TreeSelect";
import { useErrorToast, useQueryParam } from "@evg-ui/lib/hooks";
import usePagination from "@evg-ui/lib/src/hooks/usePagination";
import { UpdateStatusModal } from "components/Hosts";
import { Reprovision } from "components/Hosts/Reprovision";
import { RestartJasper } from "components/Hosts/RestartJasper";
import HostStatusBadge from "components/HostStatusBadge";
import PageTitle from "components/PageTitle";
import {
  PageContent,
  PageLayout,
  PageSider,
  PageWrapper,
} from "components/styles";
import { slugs } from "constants/routes";
import {
  HostEventType,
  HostEventsQuery,
  HostEventsQueryVariables,
  HostQuery,
  HostQueryVariables,
} from "gql/generated/types";
import { HOST, HOST_EVENTS } from "gql/queries/index";
import { HostStatus } from "types/host";
import { HostQueryParams } from "./constants";
import HostTable from "./HostTable";
import styles from "./index.module.css";
import { Metadata } from "./Metadata";

const Host: React.FC = () => {
  const { [slugs.hostId]: hostId } = useParams();

  const [isUpdateStatusModalVisible, setIsUpdateStatusModalVisible] =
    useState<boolean>(false);
  const { limit, page } = usePagination();
  const [eventTypes] = useQueryParam<HostEventType[]>(
    HostQueryParams.EventType,
    [],
  );

  const {
    data: hostData,
    error,
    loading: hostMetadataLoading,
  } = useQuery<HostQuery, HostQueryVariables>(
    HOST,
    hostId ? { variables: { id: hostId } } : skipToken,
  );
  useErrorToast(error, "There was an error loading the host");

  const { data: hostEventData, loading: hostEventLoading } = useQuery<
    HostEventsQuery,
    HostEventsQueryVariables
  >(
    HOST_EVENTS,
    hostId
      ? {
          variables: {
            id: hostId,
            opts: {
              page,
              limit,
              eventTypes: eventTypes.filter((e) => e.toString() !== ALL_VALUE),
            },
          },
        }
      : skipToken,
  );

  const host = hostData?.host;
  const { distro, hostUrl, persistentDnsName, user } = host || {};
  const bootstrapMethod = distro?.bootstrapMethod;
  const status = host?.status as HostStatus;

  const sshAddress = persistentDnsName || hostUrl;
  const sshCommand = `ssh ${user}@${sshAddress}`;

  const canRestartJasperOrReprovision =
    status === "running" &&
    (bootstrapMethod === "ssh" || bootstrapMethod === "user-data");

  const hostEvents = hostEventData?.host?.events;
  const hostEventLogEntries =
    hostEventData?.host?.events?.eventLogEntries ?? [];
  const hostEventCount = hostEvents?.count ?? 0;
  const hostEventTypes = hostEventData?.host?.eventTypes ?? [];

  return (
    <PageWrapper data-testid="host-page">
      {host && (
        <>
          <PageTitle
            badge={<HostStatusBadge status={status} />}
            buttons={
              <div>
                <div className={styles.buttonsWrapper}>
                  <span className={styles.buttonSpacer}>
                    <Button
                      data-testid="update-status-button"
                      onPress={() => setIsUpdateStatusModalVisible(true)}
                    >
                      Update Status
                    </Button>
                  </span>
                  <span className={styles.buttonSpacer}>
                    <RestartJasper
                      canRestartJasper={canRestartJasperOrReprovision}
                      hostUrl={hostUrl}
                      isSingleHost
                      jasperTooltipMessage="Jasper cannot be restarted for this host"
                      // @ts-expect-error: FIXME. This comment was added by an automated script.
                      selectedHostIds={[hostId]}
                    />
                  </span>
                  <span className={styles.buttonSpacer}>
                    <Reprovision
                      canReprovision={canRestartJasperOrReprovision}
                      hostUrl={hostUrl}
                      isSingleHost
                      reprovisionTooltipMessage="This host cannot be reprovisioned"
                      // @ts-expect-error: FIXME. This comment was added by an automated script.
                      selectedHostIds={[hostId]}
                    />
                  </span>
                </div>
              </div>
            }
            loading={hostMetadataLoading}
            pageTitle={`Host${hostId ? ` - ${hostId}` : ""}`}
            size="large"
            title={`Host: ${hostId}`}
          />

          <PageLayout hasSider>
            <PageSider width={350}>
              <Metadata
                error={error}
                host={host}
                loading={hostMetadataLoading}
              />
              {sshAddress && (
                <CodeBlock data-testid="ssh-command" language="shell">
                  <CodeSnippet>{sshCommand}</CodeSnippet>
                  <CopyButton copyText={sshCommand}>
                    <Button aria-label="Copy">
                      <Copy role="presentation" />
                    </Button>
                  </CopyButton>
                </CodeBlock>
              )}
            </PageSider>
            <PageContent>
              <HostTable
                error={error}
                eventCount={hostEventCount}
                eventLogEntries={hostEventLogEntries}
                eventTypes={hostEventTypes}
                initialFilters={[
                  { id: HostQueryParams.EventType, value: eventTypes },
                ]}
                limit={limit}
                loading={hostEventLoading}
                page={page}
              />
            </PageContent>
          </PageLayout>
        </>
      )}
      <UpdateStatusModal
        closeModal={() => setIsUpdateStatusModalVisible(false)}
        data-testid="update-host-status-modal"
        // @ts-expect-error: FIXME. This comment was added by an automated script.
        hostIds={[hostId]}
        isHostPage
        visible={isUpdateStatusModalVisible}
      />
    </PageWrapper>
  );
};

export default Host;
