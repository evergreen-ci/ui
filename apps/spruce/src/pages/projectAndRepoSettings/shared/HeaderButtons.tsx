import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { Button, ButtonVariant } from "@via-ds/components/button";
import {
  AlertDialog,
  AlertDialogVariant,
  DialogRoot,
} from "@via-ds/components/dialog";
import { Content } from "@via-ds/components/structure";
import { Text } from "@via-ds/components/typography";
import { useNavigate, useParams } from "react-router-dom";
import { useToastContext } from "@evg-ui/lib/context/toast";
import { useProjectSettingsAnalytics } from "analytics";
import {
  ProjectSettingsTabRoutes,
  getProjectSettingsRoute,
  slugs,
} from "constants/routes";
import {
  ProjectSettingsInput,
  ProjectSettingsSection,
  RepoSettingsInput,
  SaveProjectSettingsForSectionMutation,
  SaveProjectSettingsForSectionMutationVariables,
  SaveRepoSettingsForSectionMutation,
  SaveRepoSettingsForSectionMutationVariables,
} from "gql/generated/types";
import {
  SAVE_PROJECT_SETTINGS_FOR_SECTION,
  SAVE_REPO_SETTINGS_FOR_SECTION,
} from "gql/mutations";
import { useHasProjectOrRepoEditPermission } from "hooks";
import { useProjectSettingsContext } from "./Context";
import { DefaultSectionToRepoModal } from "./DefaultSectionToRepoModal";
import { getDiffRenderConfig } from "./DiffConfig";
import { getTabTitle } from "./getTabTitle";
import styles from "./HeaderButtons.module.css";
import { SaveChangesModal } from "./SaveChangesModal";
import { AppSettingsFormState } from "./tabs/GithubAppSettingsTab/types";
import { formToGqlMap } from "./tabs/transformers";
import { FormToGqlFunction, WritableProjectSettingsType } from "./tabs/types";
import { ProjectType } from "./tabs/utils";

const defaultToRepoDisabled: Set<WritableProjectSettingsType> = new Set([
  ProjectSettingsTabRoutes.Notifications,
  ProjectSettingsTabRoutes.Plugins,
  ProjectSettingsTabRoutes.ViewsAndFilters,
  ProjectSettingsTabRoutes.GithubPermissionGroups,
]);

interface Props<T extends WritableProjectSettingsType> {
  id: string;
  projectType: ProjectType;
  tab: T;
}

export const HeaderButtons = <T extends WritableProjectSettingsType>({
  id,
  projectType,
  tab,
}: Props<T>) => {
  const { sendEvent } = useProjectSettingsAnalytics();
  const dispatchToast = useToastContext();

  const isRepo = projectType === ProjectType.Repo;
  const { getTab, saveTab } = useProjectSettingsContext();
  const { formData, hasChanges, hasError, initialData } = getTab(tab);
  const navigate = useNavigate();
  const { [slugs.projectIdentifier]: identifier } = useParams();

  const [defaultModalOpen, setDefaultModalOpen] = useState(false);
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [savePayload, setSavePayload] = useState<
    ProjectSettingsInput | RepoSettingsInput | null
  >(null);
  const [debugSpawnHostsModalOpen, setDebugSpawnHostsModalOpen] =
    useState(false);

  const { canEdit } = useHasProjectOrRepoEditPermission(id);

  const [saveProjectSection] = useMutation<
    SaveProjectSettingsForSectionMutation,
    SaveProjectSettingsForSectionMutationVariables
  >(SAVE_PROJECT_SETTINGS_FOR_SECTION, {
    onCompleted: (data) => {
      const newIdentifier =
        data?.saveProjectSettingsForSection?.projectRef?.identifier;
      saveTab(tab);
      dispatchToast.success("Successfully updated project");

      if (newIdentifier && identifier !== newIdentifier) {
        setTimeout(() => {
          navigate(getProjectSettingsRoute(newIdentifier, tab), {
            replace: true,
          });
        }, 500);
      }
    },
    onError: (err) => {
      dispatchToast.error(
        `There was an error saving the project: ${err.message}`,
      );
    },
    refetchQueries: (result) => {
      const newIdentifier =
        result.data?.saveProjectSettingsForSection?.projectRef?.identifier;
      return identifier === newIdentifier
        ? ["ProjectSettings", "ViewableProjectRefs", "ProjectBanner"]
        : [];
    },
  });

  const [saveRepoSection] = useMutation<
    SaveRepoSettingsForSectionMutation,
    SaveRepoSettingsForSectionMutationVariables
  >(SAVE_REPO_SETTINGS_FOR_SECTION, {
    onCompleted() {
      saveTab(tab);
      dispatchToast.success("Successfully updated repo");
    },
    onError(err) {
      dispatchToast.error(`There was an error saving the repo: ${err.message}`);
    },
    refetchQueries: ["RepoSettings", "ViewableProjectRefs"],
  });

  const performSave = (newData: ProjectSettingsInput | RepoSettingsInput) => {
    // @ts-expect-error: FIXME. This comment was added by an automated script.
    const save = (update, section) =>
      isRepo
        ? saveRepoSection({
            variables: {
              section,
              repoSettings: update,
            },
          })
        : saveProjectSection({
            variables: {
              section,
              projectSettings: update,
            },
          });

    const section = mapRouteToSection[tab];
    save(newData, section);
    setSavePayload(null);
    sendEvent({
      section,
      name: isRepo ? "Saved repo settings" : "Saved project settings",
    });
  };

  const isDisablingDebugSpawnHosts = () => {
    if (tab !== ProjectSettingsTabRoutes.General) {
      return false;
    }
    const formToGql: FormToGqlFunction<typeof tab> = formToGqlMap[tab];
    const newData = formToGql(formData, isRepo, id);
    const wasDisabled =
      initialData?.projectRef?.debugSpawnHostsDisabled === true;
    const willBeDisabled =
      newData?.projectRef?.debugSpawnHostsDisabled === true;
    return !wasDisabled && willBeDisabled;
  };

  const onSaveConfirm = () => {
    setSaveModalOpen(false);
    if (!savePayload) {
      return;
    }
    if (isDisablingDebugSpawnHosts()) {
      setDebugSpawnHostsModalOpen(true);
    } else {
      performSave(savePayload);
    }
  };

  const onClick = () => {
    const formToGql = formToGqlMap[tab];
    const newData = formToGql(formData, isRepo, id);
    setSavePayload(newData);
    setSaveModalOpen(true);
  };

  let diffPayload: {
    after: ProjectSettingsInput | RepoSettingsInput;
    before: ProjectSettingsInput | RepoSettingsInput | null;
  } | null = null;
  if (savePayload) {
    // Normalize beforeData to match afterData's shape.
    let beforeData: ProjectSettingsInput | RepoSettingsInput | null = null;
    if (initialData) {
      if (isRepo) {
        const repoInitial = initialData as RepoSettingsInput;
        beforeData = {
          ...repoInitial,
          repoId: id,
          projectRef: { ...repoInitial.projectRef, id },
        };
      } else {
        const projectInitial = initialData as ProjectSettingsInput;
        beforeData = {
          ...projectInitial,
          projectId: id,
          projectRef: { ...projectInitial.projectRef, id },
        };
      }
    }
    diffPayload = {
      after: savePayload,
      before: beforeData,
    };
  }

  // Prevent users from defaulting to repo if their project has a Github App
  // but the repo does not, which would result in losing credentials entirely.
  // If the repo has credentials, defaulting to repo is safe.
  let disableDefaultToRepo = false;
  if (tab === ProjectSettingsTabRoutes.GithubAppSettings) {
    const appFormData = formData as AppSettingsFormState;
    const projectAppId = appFormData?.appCredentials?.githubAppAuth?.appId ?? 0;
    const repoAppId =
      appFormData?.repoData?.appCredentials?.githubAppAuth?.appId ?? 0;
    disableDefaultToRepo = projectAppId > 0 && !(repoAppId > 0);
  }

  const canDefaultToRepo =
    !defaultToRepoDisabled.has(tab) && !disableDefaultToRepo;

  return (
    <div className={styles.buttonRow}>
      <Button
        data-testid="save-settings-button"
        isDisabled={hasError || !hasChanges}
        onPress={onClick}
        variant={ButtonVariant.Primary}
      >
        Save changes on page
      </Button>
      {diffPayload && (
        <SaveChangesModal
          after={diffPayload.after}
          before={diffPayload.before}
          customKeyValueRenderConfig={getDiffRenderConfig(tab)}
          onCancel={() => {
            setSaveModalOpen(false);
            setSavePayload(null);
          }}
          onConfirm={onSaveConfirm}
          open={saveModalOpen}
          tabTitle={getTabTitle(tab).title}
        />
      )}
      {projectType === ProjectType.AttachedProject && canDefaultToRepo && (
        <>
          <Button
            isDisabled={!canEdit}
            onPress={() => setDefaultModalOpen(true)}
          >
            Default to repo on page
          </Button>
          <DefaultSectionToRepoModal
            handleClose={() => setDefaultModalOpen(false)}
            open={defaultModalOpen}
            projectId={id}
            section={mapRouteToSection[tab]}
          />
        </>
      )}
      <DialogRoot
        isOpen={debugSpawnHostsModalOpen}
        onOpenChange={setDebugSpawnHostsModalOpen}
      >
        <AlertDialog variant={AlertDialogVariant.Danger}>
          <Text slot="title">Disable Debug Spawn Hosts?</Text>
          <Content>
            <Text>
              Are you sure you want to disable debug spawn hosts? Any existing
              debug spawn hosts will be terminated.
            </Text>
          </Content>
          <Button slot="cancel">Cancel</Button>
          <Button
            onPress={() => {
              setDebugSpawnHostsModalOpen(false);
              if (savePayload) {
                performSave(savePayload);
              }
            }}
            slot="action"
          >
            Yes, save
          </Button>
        </AlertDialog>
      </DialogRoot>
    </div>
  );
};

const mapRouteToSection: Record<
  WritableProjectSettingsType,
  ProjectSettingsSection
> = {
  [ProjectSettingsTabRoutes.General]: ProjectSettingsSection.General,
  [ProjectSettingsTabRoutes.Access]: ProjectSettingsSection.Access,
  [ProjectSettingsTabRoutes.Variables]: ProjectSettingsSection.Variables,
  [ProjectSettingsTabRoutes.Notifications]:
    ProjectSettingsSection.Notifications,
  [ProjectSettingsTabRoutes.PatchAliases]: ProjectSettingsSection.PatchAliases,
  [ProjectSettingsTabRoutes.VirtualWorkstation]:
    ProjectSettingsSection.Workstation,
  [ProjectSettingsTabRoutes.ProjectTriggers]: ProjectSettingsSection.Triggers,
  [ProjectSettingsTabRoutes.PeriodicBuilds]:
    ProjectSettingsSection.PeriodicBuilds,
  [ProjectSettingsTabRoutes.Plugins]: ProjectSettingsSection.Plugins,
  [ProjectSettingsTabRoutes.ViewsAndFilters]:
    ProjectSettingsSection.ViewsAndFilters,
  [ProjectSettingsTabRoutes.PullRequests]: ProjectSettingsSection.PullRequests,
  [ProjectSettingsTabRoutes.CommitChecks]: ProjectSettingsSection.CommitChecks,
  [ProjectSettingsTabRoutes.MergeQueue]: ProjectSettingsSection.MergeQueue,
  [ProjectSettingsTabRoutes.GitTags]: ProjectSettingsSection.GitTags,
  [ProjectSettingsTabRoutes.GithubAppSettings]:
    ProjectSettingsSection.GithubAppSettings,
  [ProjectSettingsTabRoutes.GithubPermissionGroups]:
    ProjectSettingsSection.GithubPermissions,
  [ProjectSettingsTabRoutes.TestSelection]:
    ProjectSettingsSection.TestSelection,
  [ProjectSettingsTabRoutes.TaskOwnershipAndFoliage]:
    ProjectSettingsSection.TaskOwnershipAndFoliage,
};
