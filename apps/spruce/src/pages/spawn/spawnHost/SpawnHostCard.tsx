import { Badge, BadgeVariant } from "@via-ds/components/badge";
import { InfoSprinkle } from "@via-ds/components/info-sprinkle";
import { Link } from "@via-ds/components/typography";
import { ExtractAnalyticsSendEvent } from "@evg-ui/lib/analytics/hooks/types";
import { useSpawnAnalytics } from "analytics/spawn/useSpawnAnalytics";
import { DetailsCard, DoesNotExpire } from "components/Spawn";
import { getIdeUrl } from "constants/externalResources";
import { getHostRoute, getSpawnVolumeRoute } from "constants/routes";
import { useDateFormat } from "hooks";
import { HostStatus } from "types/host";
import { MyHost } from "types/spawn";
import { workstationSupportedDistros } from "./constants";
import styles from "./SpawnHostCard.module.css";

interface SpawnHostCardProps {
  host: MyHost;
}

const SpawnHostCard: React.FC<SpawnHostCardProps> = ({ host }) => {
  const { sendEvent } = useSpawnAnalytics();

  return (
    <DetailsCard
      data-testid="spawn-host-card"
      // @ts-expect-error: FIXME. This comment was added by an automated script.
      fieldMaps={spawnHostCardFieldMaps(sendEvent)}
      type={host}
    />
  );
};

const HostUptime: React.FC<MyHost> = ({ uptime }) => {
  const getDateCopy = useDateFormat();
  return <span>{getDateCopy(uptime || "")}</span>;
};

const HostExpiration: React.FC<MyHost> = ({ expiration, noExpiration }) => {
  const getDateCopy = useDateFormat();
  return (
    <span>{noExpiration ? DoesNotExpire : getDateCopy(expiration || "")}</span>
  );
};
const spawnHostCardFieldMaps = (
  sendEvent: ExtractAnalyticsSendEvent<typeof useSpawnAnalytics>,
) => ({
  "Event Log": (host: MyHost) => (
    <Link href={getHostRoute(host?.id)}>View event log</Link>
  ),
  "Created at": HostUptime,
  "Started at": HostUptime,
  "Expires at": HostExpiration,
  "SSH User": (host: MyHost) => <span>{host?.distro?.user}</span>,
  "Host Name": (host: MyHost) => <span>{host?.hostUrl}</span>,
  "Persistent DNS Name": (host: MyHost) => (
    <span>{host?.persistentDnsName}</span>
  ),
  "Working Directory": (host: MyHost) => <span>{host?.distro?.workDir}</span>,
  "Availability Zone": (host: MyHost) => <span>{host?.availabilityZone}</span>,
  "User Tags": (host: MyHost) => (
    <div className={styles.tags}>
      {host?.instanceTags?.map(
        (tag) =>
          tag.canBeModified && (
            <Badge
              key={`user_tag_${host.id}_${tag.key}`}
              variant={BadgeVariant.Status}
            >
              {tag.key}:{tag.value}
            </Badge>
          ),
      )}
    </div>
  ),
  "Instance Type": (host: MyHost) => <span>{host?.instanceType}</span>,
  "Mounted Volumes": (host: MyHost) => (
    <>
      {host.volumes.map(({ displayName, id }) => (
        <div key={`volume_link_${id}`}>
          <Link href={getSpawnVolumeRoute(id)}>{displayName || id}</Link>
        </div>
      ))}
    </>
  ),
  "Home Volume": (host: MyHost) => (
    <span>
      {/* @ts-expect-error: FIXME. This comment was added by an automated script. */}
      <Link href={getSpawnVolumeRoute(host?.homeVolumeID)}>
        {host?.homeVolume?.displayName || host?.homeVolumeID}
      </Link>
    </span>
  ),
  IDE: (host: MyHost) =>
    host?.distro?.isVirtualWorkStation &&
    host?.status === HostStatus.Running &&
    workstationSupportedDistros.includes(host?.distro?.id ?? "") ? (
      <div className={styles.ide}>
        <Link
          href={getIdeUrl(host.id)}
          linkStyle="internal"
          onPress={() => sendEvent({ name: "Clicked open IDE button" })}
          rel="noopener noreferrer"
          target="_blank"
        >
          Open IDE (Deprecated)
        </Link>
        <InfoSprinkle>
          The Evergreen IDE is now deprecated and is no longer installed on new
          workstations.
        </InfoSprinkle>
      </div>
    ) : undefined,
});

export default SpawnHostCard;
