import { useQuery } from "@apollo/client/react";
import { Badge, BadgeVariant } from "@via-ds/components/badge";
import { H4 } from "@via-ds/components/typography";
import { useErrorToast } from "@evg-ui/lib/hooks";
import { usePageTitle } from "@evg-ui/lib/hooks/usePageTitle";
import { BadgeWrapper, Title, TitleContainer } from "components/Spawn";
import { DEFAULT_POLL_INTERVAL } from "constants/index";
import { MyHostsQuery, MyHostsQueryVariables } from "gql/generated/types";
import { MY_HOSTS } from "gql/queries";
import { usePolling } from "hooks";
import { SpawnHostButton, SpawnHostTable } from "pages/spawn/spawnHost/index";
import { HostStatus } from "types/host";
import SpawnPageSkeleton from "./SpawnPageSkeleton";

export const SpawnHost = () => {
  const { data, error, loading, refetch, startPolling, stopPolling } = useQuery<
    MyHostsQuery,
    MyHostsQueryVariables
  >(MY_HOSTS, {
    pollInterval: DEFAULT_POLL_INTERVAL,
  });
  useErrorToast(error, "There was an error loading your spawn hosts");
  const migrationInProcess = !!data?.myHosts.find(
    ({ volumes }) => !!volumes.find(({ migrating }) => migrating),
  );
  usePolling<MyHostsQuery, MyHostsQueryVariables>({
    startPolling,
    stopPolling,
    refetch,
    shouldPollFaster: migrationInProcess,
  });

  usePageTitle("My Hosts");

  if (loading && !data) {
    return <SpawnPageSkeleton />;
  }
  const hosts = data?.myHosts || [];
  const runningHosts = hosts.filter(
    (host) => host.status === HostStatus.Running,
  );
  const pausedHosts = hosts.filter(
    (host) => host.status === HostStatus.Stopped,
  );

  const hasHosts = hosts.length > 0;
  return (
    <>
      <TitleContainer>
        <Title>Hosts</Title>
        <BadgeWrapper>
          <Badge variant={BadgeVariant.Success}>
            {runningHosts.length} Running
          </Badge>
          <Badge variant={BadgeVariant.Warning}>
            {pausedHosts.length} Paused
          </Badge>
        </BadgeWrapper>
      </TitleContainer>
      <SpawnHostButton />
      {hasHosts ? (
        <SpawnHostTable hosts={hosts} />
      ) : (
        <H4 elementType="p">No hosts available, spawn one to get started.</H4>
      )}
    </>
  );
};
