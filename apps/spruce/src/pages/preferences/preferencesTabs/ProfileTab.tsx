import { useQuery } from "@apollo/client/react";
import { FormSkeleton } from "components/FormSkeleton";
import { SettingsCard } from "components/SettingsCard";
import { AwsRegionsQuery } from "gql/generated/types";
import { AWS_REGIONS } from "gql/queries";
import { useUserSettings } from "hooks";
import { Settings } from "./profileTab/Settings";

export const ProfileTab: React.FC = () => {
  const { userSettings } = useUserSettings();
  const { data: awsRegionData, loading } =
    useQuery<AwsRegionsQuery>(AWS_REGIONS);
  const awsRegions = awsRegionData?.awsRegions || [];

  if (loading) {
    return <FormSkeleton />;
  }
  return (
    <SettingsCard>
      <Settings awsRegions={awsRegions} userSettings={userSettings} />
    </SettingsCard>
  );
};
