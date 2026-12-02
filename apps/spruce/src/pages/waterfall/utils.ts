import { getLocalStorageString } from "@evg-ui/lib/utils/localStorage";
import { toEscapedRegex } from "@evg-ui/lib/utils/string";
import { WaterfallOptions, WaterfallQuery } from "gql/generated/types";
import { BuildVariant, FilterType, GroupedVersion, Version } from "./types";

const listFormat = new Intl.ListFormat("en", { type: "conjunction" });

/**
 * Join selected filter values into a readable list ("A, B, and C"), swapping
 * each value for its display label. Values without a label (such as unknown
 * entries from the URL) are shown as-is.
 * @param values - Selected filter values, usually from the URL.
 * @param labels - Map of value to display label.
 * @returns The formatted list, or an empty string when nothing is selected.
 */
export const summarizeSelection = (
  values: string[],
  labels: Readonly<Record<string, string | undefined>>,
) =>
  listFormat.format(
    values.map((value) =>
      Object.hasOwn(labels, value) ? (labels[value] ?? value) : value,
    ),
  );

export const normalizeWaterfallFilters = (
  options: Partial<WaterfallOptions>,
) => ({
  projectIdentifier: options.projectIdentifier ?? "",
  requesters: options.requesters ?? [],
  statuses: options.statuses ?? [],
  tasks: options.tasks ?? [],
  taskTags: options.taskTags ?? [],
  variants: options.variants ?? [],
  variantTags: options.variantTags ?? [],
  includeAllBuildsAndTasks: options.includeAllBuildsAndTasks ?? true,
  omitInactiveBuilds: options.omitInactiveBuilds ?? false,
});

export const getFilterType = (key: string): FilterType => {
  const defaultFilterType = FilterType.Exact;
  const savedFilter = getLocalStorageString(key);

  if (!savedFilter) {
    return defaultFilterType;
  } else if (Object.values<string>(FilterType).includes(savedFilter)) {
    return savedFilter as FilterType;
  }
  return defaultFilterType;
};

export const makeExactFilter = (filter: string) =>
  `^${toEscapedRegex(filter)}$`;

export const groupInactiveVersions = (
  versions: Version[],
  versionHasActiveBuild: (version: Version) => boolean,
  limit?: number,
) => {
  const filteredVersions: GroupedVersion[] = [];
  let activeVersionsCount = 0;

  const pushInactive = (v: Version) => {
    if (!filteredVersions?.[filteredVersions.length - 1]?.inactiveVersions) {
      filteredVersions.push({ version: null, inactiveVersions: [] });
    }
    filteredVersions[filteredVersions.length - 1].inactiveVersions?.push(v);
  };

  const pushActive = (v: Version) => {
    activeVersionsCount += 1;
    filteredVersions.push({
      inactiveVersions: null,
      version: v,
    });
  };

  versions.forEach((version) => {
    if (limit && activeVersionsCount >= limit) {
      return;
    }
    if (version.activated && versionHasActiveBuild(version)) {
      pushActive(version);
    } else {
      pushInactive(version);
    }
  });

  return filteredVersions;
};

export const groupBuildVariants = (
  versions: WaterfallQuery["waterfall"]["versions"],
): BuildVariant[] => {
  const bvs: Map<string, BuildVariant> = new Map();
  versions.forEach(({ activated, id, waterfallBuilds }) => {
    if (!activated) {
      return;
    }
    waterfallBuilds?.forEach(
      ({
        activated: buildActivated,
        buildVariant,
        displayName,
        id: buildId,
        tasks,
      }) => {
        if (!bvs.has(buildVariant)) {
          bvs.set(buildVariant, {
            id: buildVariant,
            displayName,
            builds: [],
          });
        }

        const bv = bvs.get(buildVariant);
        bv?.builds?.push({
          activated: buildActivated,
          id: buildId,
          version: id,
          tasks: tasks ?? [],
        });
      },
    );
  });

  // Although each version's build variants are sorted, we need to make sure the whole list is sorted once combined.
  const arr: BuildVariant[] = Array.from(bvs.values()).sort((a, b) => {
    if (a.displayName < b.displayName) {
      return -1;
    }
    if (a.displayName > b.displayName) {
      return 1;
    }
    return 0;
  });

  return arr;
};
