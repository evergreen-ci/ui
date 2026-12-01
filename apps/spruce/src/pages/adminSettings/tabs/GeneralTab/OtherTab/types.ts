export interface BucketLifecycleFormState {
  expirationDays: number;
  transitionToIADays: number;
  transitionToGlacierDays: number;
  lifecycleLastSyncedAt: string;
  lifecycleSyncError: string;
}

export interface OtherFormState {
  other: {
    miscSettings: {
      configDir: string;
      domainName: string;
      githubOrgs: string[];
      githubPRCreatorOrg: string;
      githubWebhookSecret: string;
      logPath: string;
      oldestAllowedCLIVersion: string;
      pprofPort: string;
      shutdownWaitSeconds: number;
      releaseMode: {
        distroMaxHostsFactor: number;
        targetTimeSecondsOverride: number;
        idleTimeSecondsOverride: number;
        mergeQueueTargetTimeSecondsOverride: number;
      };
      cost: {
        ebsDiscount: number;
        financeFormula: number;
        savingsPlanDiscount: number;
        onDemandDiscount: number;
        hiddenCostProjects: string[];
        s3Cost: {
          archiveStorageCostDiscount: number;
          artifactAwsAccountsWithoutLifecycleRules: string[];
          defaultMaxArtifactExpirationDays: number;
          devprodOwnedAwsAccountIds: string[];
          iAStorageCostDiscount: number;
          standardStorageCostDiscount: number;
          uploadCostDiscount: number;
        };
      };
    };

    oktaServiceConfig: {
      audience: string;
      clientId: string;
      clientSecret: string;
      issuer: string;
      scopes: string[];
    };

    singleTaskDistro: {
      projectTasksPairs: Array<{
        projectId: string;
        isRegex: boolean;
        allowedTasks: string[];
        allowedBVs: string[];
      }>;
    };

    bucketConfig: {
      logBucket: BucketLifecycleFormState & {
        name: string;
      };
      longRetention: BucketLifecycleFormState & {
        name: string;
        projects: string[];
      };
      failedTasks: BucketLifecycleFormState & {
        name: string;
        retryFailedLogMoveLookbackDays: number;
        retryFailedLogMoveMaxJobsPerRun: number;
      };
      testResults: {
        name: string;
        prefix: string;
        roleARN: string;
        type: string;
      };
      githubFileCache: {
        name: string;
        roleARN: string;
      };
      sourceCache: {
        name: string;
        roleARN: string;
        optOutProjects: string[];
      };
      credentials: {
        key: string;
        secret: string;
      };
    };

    sshPairs: {
      taskHostKey: {
        name: string;
        secretARN: string;
      };
      spawnHostKey: {
        name: string;
        secretARN: string;
      };
    };

    expansions: {
      expansionValues: Array<{
        key: string;
        value: string;
      }>;
    };

    hostJasper: {
      binaryName: string;
      downloadFileName: string;
      port: number;
      url: string;
      version: string;
    };

    jiraNotificationsFields: {
      customFields: Array<{
        project: string;
        fields: Array<{
          key: string;
          value: string;
        }>;
        components: string[];
        labels: string[];
      }>;
    };

    spawnHost: {
      unexpirableHostsPerUser: number;
      unexpirableVolumesPerUser: number;
      spawnHostsPerUser: number;
    };

    debugSpawnHostsConfig: {
      setupScript: string;
    };

    sleepSchedule: {
      permanentlyExemptHosts: string[];
    };

    tracerConfiguration: {
      enabled: boolean;
      collectorEndpoint: string;
      collectorInternalEndpoint: string;
      collectorAPIKey: string;
      traceUrlTemplate: string;
    };

    projectCreationSettings: {
      repoProjectLimit: number;
      repoExceptions: Array<{
        owner: string;
        repo: string;
      }>;
    };

    githubCheckRunConfigurations: {
      checkRunLimit: number;
    };

    githubRecoveryApp: {
      appId: number | null;
      privateKey: string;
    };

    diagnosticsConfig: {
      s3BucketName: string;
      s3Prefix: string;
    };
  };
}

export type TabProps = {
  otherData: OtherFormState;
};
