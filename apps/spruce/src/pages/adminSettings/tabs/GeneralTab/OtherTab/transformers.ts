import { AdminSettingsGeneralSection } from "constants/routes";
import { BucketConfig, Maybe } from "gql/generated/types";
import { FormToGqlFunction, GqlToFormFunction } from "../../types";
import { BucketLifecycleFormState, OtherFormState } from "./types";

type Tab = AdminSettingsGeneralSection.Other;

const convertExpansionsToGql = (
  expansionValues: Array<{ key: string; value: string }>,
) => {
  if (!Array.isArray(expansionValues) || expansionValues.length === 0) {
    return undefined;
  }

  const expansionsObj: { [key: string]: string } = {};
  expansionValues.forEach((item) => {
    if (item.key && item.value) {
      expansionsObj[item.key.trim()] = item.value.trim();
    }
  });

  return Object.keys(expansionsObj).length > 0 ? expansionsObj : undefined;
};

const lifecycleToForm = (
  bucket?: Maybe<BucketConfig>,
): BucketLifecycleFormState => ({
  expirationDays: bucket?.expirationDays ?? 0,
  transitionToIADays: bucket?.transitionToIADays ?? 0,
  transitionToGlacierDays: bucket?.transitionToGlacierDays ?? 0,
  lifecycleLastSyncedAt: bucket?.lifecycleLastSyncedAt
    ? new Date(bucket.lifecycleLastSyncedAt).toISOString()
    : "",
  lifecycleSyncError: bucket?.lifecycleSyncError ?? "",
});

export const gqlToForm = ((data) => {
  if (!data) return null;
  const {
    buckets,
    configDir,
    cost,
    debugSpawnHosts,
    diagnostics,
    domainName,
    expansions,
    githubCheckRun,
    githubOrgs,
    githubPRCreatorOrg,
    githubRecoveryApp,
    githubWebhookSecret,
    hostJasper,
    jiraNotifications,
    logPath,
    oktaServiceConfig,
    oldestAllowedCLIVersion,
    pprofPort,
    projectCreation,
    releaseMode,
    shutdownWaitSeconds,
    singleTaskDistro,
    sleepSchedule,
    spawnhost,
    ssh,
    tracer,
  } = data;

  return {
    other: {
      miscSettings: {
        configDir: configDir ?? "",
        domainName: domainName ?? "",
        githubOrgs: githubOrgs ?? [],
        githubPRCreatorOrg: githubPRCreatorOrg ?? "",
        githubWebhookSecret: githubWebhookSecret ?? "",
        logPath: logPath ?? "",
        oldestAllowedCLIVersion: oldestAllowedCLIVersion ?? "",
        pprofPort: pprofPort ?? "",
        shutdownWaitSeconds: shutdownWaitSeconds ?? 0,
        releaseMode: {
          distroMaxHostsFactor: releaseMode?.distroMaxHostsFactor ?? 0,
          targetTimeSecondsOverride:
            releaseMode?.targetTimeSecondsOverride ?? 0,
          idleTimeSecondsOverride: releaseMode?.idleTimeSecondsOverride ?? 0,
          mergeQueueTargetTimeSecondsOverride:
            releaseMode?.mergeQueueTargetTimeSecondsOverride ?? 0,
        },
        cost: {
          ebsDiscount: cost?.ebsCost?.ebsDiscount ?? 0,
          financeFormula: cost?.financeFormula ?? 0,
          savingsPlanDiscount: cost?.savingsPlanDiscount ?? 0,
          onDemandDiscount: cost?.onDemandDiscount ?? 0,
          hiddenCostProjects: cost?.hiddenCostProjects ?? [],
          s3Cost: {
            archiveStorageCostDiscount:
              cost?.s3Cost?.storage?.archiveStorageCostDiscount ?? 0,
            artifactAwsAccountsWithoutLifecycleRules:
              cost?.s3Cost?.storage?.artifactAwsAccountsWithoutLifecycleRules ??
              [],
            defaultMaxArtifactExpirationDays:
              cost?.s3Cost?.storage?.defaultMaxArtifactExpirationDays || 1,
            devprodOwnedAwsAccountIds:
              cost?.s3Cost?.storage?.devprodOwnedAwsAccountIds ?? [],
            iAStorageCostDiscount:
              cost?.s3Cost?.storage?.iAStorageCostDiscount ?? 0,
            standardStorageCostDiscount:
              cost?.s3Cost?.storage?.standardStorageCostDiscount ?? 0,
            uploadCostDiscount: cost?.s3Cost?.upload?.uploadCostDiscount ?? 0,
          },
        },
      },

      oktaServiceConfig: {
        audience: oktaServiceConfig?.audience ?? "",
        clientId: oktaServiceConfig?.clientId ?? "",
        clientSecret: oktaServiceConfig?.clientSecret ?? "",
        issuer: oktaServiceConfig?.issuer ?? "",
        scopes: oktaServiceConfig?.scopes ?? [],
      },

      singleTaskDistro: {
        projectTasksPairs:
          singleTaskDistro?.projectTasksPairs?.map((pair) => ({
            projectId: pair.projectId ?? "",
            isRegex: pair.isRegex ?? false,
            allowedTasks: pair.allowedTasks ?? [],
            allowedBVs: pair.allowedBVs ?? [],
          })) ?? [],
      },

      bucketConfig: {
        logBucket: {
          name: buckets?.logBucket?.name ?? "",
          ...lifecycleToForm(buckets?.logBucket),
        },
        longRetention: {
          name: buckets?.logBucketLongRetention?.name ?? "",
          ...lifecycleToForm(buckets?.logBucketLongRetention),
          projects: buckets?.longRetentionProjects ?? [],
        },
        failedTasks: {
          name: buckets?.logBucketFailedTasks?.name ?? "",
          ...lifecycleToForm(buckets?.logBucketFailedTasks),
          retryFailedLogMoveLookbackDays:
            buckets?.retryFailedLogMoveLookbackDays ?? 0,
          retryFailedLogMoveMaxJobsPerRun:
            buckets?.retryFailedLogMoveMaxJobsPerRun ?? 0,
        },
        testResults: {
          name: buckets?.testResultsBucket?.name ?? "",
          prefix: buckets?.testResultsBucket?.testResultsPrefix ?? "",
          type: buckets?.testResultsBucket?.type ?? "",
          roleARN: buckets?.testResultsBucket?.roleARN ?? "",
        },
        githubFileCache: {
          name: buckets?.githubFileCacheBucket?.name ?? "",
          roleARN: buckets?.githubFileCacheBucket?.roleARN ?? "",
        },
        sourceCache: {
          name: buckets?.sourceCacheBucket?.name ?? "",
          roleARN: buckets?.sourceCacheBucket?.roleARN ?? "",
          optOutProjects: buckets?.sourceCacheOptOutProjects ?? [],
        },
        credentials: {
          key: buckets?.credentials?.key ?? "",
          secret: buckets?.credentials?.secret ?? "",
        },
      },

      sshPairs: {
        taskHostKey: {
          name: ssh?.taskHostKey?.name ?? "",
          secretARN: ssh?.taskHostKey?.secretARN ?? "",
        },
        spawnHostKey: {
          name: ssh?.spawnHostKey?.name ?? "",
          secretARN: ssh?.spawnHostKey?.secretARN ?? "",
        },
      },

      expansions: {
        expansionValues: expansions
          ? Object.entries(expansions).map(([key, value]) => ({
              key,
              value,
            }))
          : [],
      },

      hostJasper: {
        binaryName: hostJasper?.binaryName ?? "",
        downloadFileName: hostJasper?.downloadFileName ?? "",
        port: hostJasper?.port ?? 0,
        url: hostJasper?.url ?? "",
        version: hostJasper?.version ?? "",
      },

      jiraNotificationsFields: {
        customFields:
          jiraNotifications?.customFields?.map((field) => {
            const fieldsObject =
              field?.fields && typeof field.fields === "object"
                ? field.fields
                : {};
            const fieldsArray = Object.entries(fieldsObject).map(
              ([key, value]) => ({
                key: key || "",
                value: String(value || ""),
              }),
            );

            return {
              project: field?.project ?? "",
              fields: fieldsArray,
              components: Array.isArray(field?.components)
                ? field.components
                : [],
              labels: Array.isArray(field?.labels) ? field.labels : [],
            };
          }) ?? [],
      },

      spawnHost: {
        unexpirableHostsPerUser: spawnhost?.unexpirableHostsPerUser ?? 0,
        unexpirableVolumesPerUser: spawnhost?.unexpirableVolumesPerUser ?? 0,
        spawnHostsPerUser: spawnhost?.spawnHostsPerUser ?? 0,
      },

      debugSpawnHostsConfig: {
        setupScript: debugSpawnHosts?.setupScript ?? "",
      },

      sleepSchedule: {
        permanentlyExemptHosts: sleepSchedule?.permanentlyExemptHosts ?? [],
      },

      tracerConfiguration: {
        enabled: tracer?.enabled ?? false,
        collectorEndpoint: tracer?.collectorEndpoint ?? "",
        collectorInternalEndpoint: tracer?.collectorInternalEndpoint ?? "",
        collectorAPIKey: tracer?.collectorAPIKey ?? "",
        traceUrlTemplate: tracer?.traceUrlTemplate ?? "",
      },

      projectCreationSettings: {
        repoProjectLimit: projectCreation?.repoProjectLimit ?? 0,
        repoExceptions:
          projectCreation?.repoExceptions?.map((exception) => ({
            owner: exception.owner ?? "",
            repo: exception.repo ?? "",
          })) ?? [],
      },

      githubCheckRunConfigurations: {
        checkRunLimit: githubCheckRun?.checkRunLimit ?? 0,
      },

      githubRecoveryApp: {
        appId: githubRecoveryApp?.appId || null,
        privateKey: githubRecoveryApp?.privateKey ?? "",
      },

      diagnosticsConfig: {
        s3BucketName: diagnostics?.s3BucketName ?? "",
        s3Prefix: diagnostics?.s3Prefix ?? "",
      },
    },
  };
}) satisfies GqlToFormFunction<Tab>;

export const formToGql = ((form: OtherFormState) => {
  const { other } = form;

  const {
    bucketConfig,
    debugSpawnHostsConfig,
    diagnosticsConfig,
    expansions,
    githubCheckRunConfigurations,
    githubRecoveryApp,
    hostJasper,
    jiraNotificationsFields,
    miscSettings,
    oktaServiceConfig,
    projectCreationSettings,
    singleTaskDistro,
    sleepSchedule,
    spawnHost,
    sshPairs,
    tracerConfiguration,
  } = other;

  const { ...ssh } = sshPairs;

  return {
    configDir: miscSettings.configDir || undefined,
    domainName: miscSettings.domainName || undefined,
    githubOrgs:
      miscSettings.githubOrgs.length > 0 ? miscSettings.githubOrgs : undefined,
    githubPRCreatorOrg: miscSettings.githubPRCreatorOrg || undefined,
    githubWebhookSecret: miscSettings.githubWebhookSecret || undefined,
    logPath: miscSettings.logPath || undefined,
    oldestAllowedCLIVersion: miscSettings.oldestAllowedCLIVersion,
    pprofPort: miscSettings.pprofPort || undefined,
    shutdownWaitSeconds: miscSettings.shutdownWaitSeconds || undefined,

    releaseMode: {
      distroMaxHostsFactor:
        miscSettings.releaseMode.distroMaxHostsFactor || undefined,
      targetTimeSecondsOverride:
        miscSettings.releaseMode.targetTimeSecondsOverride || undefined,
      idleTimeSecondsOverride:
        miscSettings.releaseMode.idleTimeSecondsOverride || undefined,
      mergeQueueTargetTimeSecondsOverride:
        miscSettings.releaseMode.mergeQueueTargetTimeSecondsOverride ||
        undefined,
    },

    cost: {
      ebsCost: {
        ebsDiscount: miscSettings.cost.ebsDiscount || undefined,
      },
      financeFormula: miscSettings.cost.financeFormula || undefined,
      savingsPlanDiscount: miscSettings.cost.savingsPlanDiscount || undefined,
      onDemandDiscount: miscSettings.cost.onDemandDiscount || undefined,
      hiddenCostProjects: miscSettings.cost.hiddenCostProjects,
      s3Cost: {
        upload: {
          uploadCostDiscount:
            miscSettings.cost.s3Cost.uploadCostDiscount ?? undefined,
        },
        storage: {
          archiveStorageCostDiscount:
            miscSettings.cost.s3Cost.archiveStorageCostDiscount ?? undefined,
          artifactAwsAccountsWithoutLifecycleRules:
            miscSettings.cost.s3Cost.artifactAwsAccountsWithoutLifecycleRules,
          defaultMaxArtifactExpirationDays:
            miscSettings.cost.s3Cost.defaultMaxArtifactExpirationDays ||
            undefined,
          devprodOwnedAwsAccountIds:
            miscSettings.cost.s3Cost.devprodOwnedAwsAccountIds,
          iAStorageCostDiscount:
            miscSettings.cost.s3Cost.iAStorageCostDiscount ?? undefined,
          standardStorageCostDiscount:
            miscSettings.cost.s3Cost.standardStorageCostDiscount ?? undefined,
        },
      },
    },

    oktaServiceConfig: {
      audience: oktaServiceConfig.audience || undefined,
      clientId: oktaServiceConfig.clientId || undefined,
      clientSecret: oktaServiceConfig.clientSecret || undefined,
      issuer: oktaServiceConfig.issuer || undefined,
      scopes: oktaServiceConfig.scopes || undefined,
    },

    singleTaskDistro: {
      projectTasksPairs: singleTaskDistro.projectTasksPairs
        .filter((pair) => pair.projectId)
        .map((pair) => ({
          projectID: pair.projectId,
          isRegex: pair.isRegex ?? false,
          allowedTasks: pair.allowedTasks || [],
          allowedBVs: pair.allowedBVs || [],
        })),
    },

    buckets: {
      logBucket: {
        name: bucketConfig.logBucket.name || undefined,
      },
      logBucketLongRetention: {
        name: bucketConfig.longRetention.name || undefined,
      },
      logBucketFailedTasks: {
        name: bucketConfig.failedTasks.name || undefined,
      },
      longRetentionProjects: bucketConfig.longRetention.projects,
      sourceCacheOptOutProjects: bucketConfig.sourceCache.optOutProjects,
      testResultsBucket: {
        name: bucketConfig.testResults.name || undefined,
        testResultsPrefix: bucketConfig.testResults.prefix || undefined,
        roleARN: bucketConfig.testResults.roleARN || undefined,
        type: bucketConfig.testResults.type || undefined,
      },
      // These fields are always serialized, even when empty, so that clearing
      // them in the form persists. The backend merge skips omitted (nil) fields,
      // which would otherwise leave the previous values in place.
      sourceCacheBucket: {
        name: bucketConfig.sourceCache.name,
        roleARN: bucketConfig.sourceCache.roleARN,
      },
      githubFileCacheBucket: {
        name: bucketConfig.githubFileCache.name,
        roleARN: bucketConfig.githubFileCache.roleARN,
      },
      credentials: {
        key: bucketConfig.credentials.key || undefined,
        secret: bucketConfig.credentials.secret || undefined,
      },
      retryFailedLogMoveLookbackDays:
        bucketConfig.failedTasks.retryFailedLogMoveLookbackDays || undefined,
      retryFailedLogMoveMaxJobsPerRun:
        bucketConfig.failedTasks.retryFailedLogMoveMaxJobsPerRun || undefined,
    },

    ssh: {
      taskHostKey: {
        name: ssh.taskHostKey.name || undefined,
        secretARN: ssh.taskHostKey.secretARN || undefined,
      },
      spawnHostKey: {
        name: ssh.spawnHostKey.name || undefined,
        secretARN: ssh.spawnHostKey.secretARN || undefined,
      },
    },

    expansions: convertExpansionsToGql(expansions.expansionValues),

    hostJasper: {
      binaryName: hostJasper.binaryName || undefined,
      downloadFileName: hostJasper.downloadFileName || undefined,
      port: hostJasper.port || undefined,
      url: hostJasper.url || undefined,
      version: hostJasper.version || undefined,
    },

    jiraNotifications: {
      customFields: jiraNotificationsFields.customFields
        .filter((field) => field.project)
        .map((field) => {
          const fieldsObj: { [key: string]: string } = {};
          // Safely handle fields array
          if (Array.isArray(field.fields)) {
            field.fields.forEach((item) => {
              if (item.key && item.value) {
                fieldsObj[item.key.trim()] = item.value.trim();
              }
            });
          }

          return {
            project: field.project,
            fields: Object.keys(fieldsObj).length > 0 ? fieldsObj : {},
            components: Array.isArray(field.components) ? field.components : [],
            labels: Array.isArray(field.labels) ? field.labels : [],
          };
        }),
    },

    spawnhost: {
      unexpirableHostsPerUser: spawnHost.unexpirableHostsPerUser || undefined,
      unexpirableVolumesPerUser:
        spawnHost.unexpirableVolumesPerUser || undefined,
      spawnHostsPerUser: spawnHost.spawnHostsPerUser || undefined,
    },

    debugSpawnHosts: {
      setupScript: debugSpawnHostsConfig.setupScript || undefined,
    },

    sleepSchedule: {
      permanentlyExemptHosts: sleepSchedule.permanentlyExemptHosts || [],
    },

    tracer: {
      enabled: tracerConfiguration.enabled,
      collectorEndpoint: tracerConfiguration.collectorEndpoint || undefined,
      collectorInternalEndpoint:
        tracerConfiguration.collectorInternalEndpoint || undefined,
      collectorAPIKey: tracerConfiguration.collectorAPIKey || undefined,
      traceUrlTemplate: tracerConfiguration.traceUrlTemplate || undefined,
    },

    projectCreation: {
      repoProjectLimit: projectCreationSettings.repoProjectLimit || undefined,
      repoExceptions: projectCreationSettings.repoExceptions
        .filter((exception) => exception.owner && exception.repo)
        .map((exception) => ({
          owner: exception.owner,
          repo: exception.repo,
        })),
    },

    githubCheckRun: {
      checkRunLimit: githubCheckRunConfigurations.checkRunLimit || undefined,
    },

    // Always serialized so that clearing the app ID persists.
    githubRecoveryApp: {
      appId: githubRecoveryApp.appId ?? 0,
      privateKey: githubRecoveryApp.privateKey,
    },

    diagnostics: {
      s3BucketName: diagnosticsConfig.s3BucketName || undefined,
      s3Prefix: diagnosticsConfig.s3Prefix || undefined,
    },
  };
}) satisfies FormToGqlFunction<Tab>;
