import { WaterfallOptions } from "gql/generated/types";
import { buildVariants, groupedVersions, versions } from "./testData";
import { Version } from "./types";
import {
  groupBuildVariants,
  groupInactiveVersions,
  normalizeWaterfallFilters,
  summarizeSelection,
} from "./utils";

describe("normalizeWaterfallFilters", () => {
  const defaults: WaterfallOptions = {
    projectIdentifier: "spruce",
    requesters: [],
    statuses: [],
    tasks: [],
    taskTags: [],
    variants: [],
    variantTags: [],
    includeAllBuildsAndTasks: true,
    omitInactiveBuilds: false,
  };

  it.each([
    { projectIdentifier: "spruce" },
    defaults,
    {
      projectIdentifier: "spruce",
      requesters: null,
      statuses: null,
      tasks: null,
      taskTags: null,
      variants: null,
      variantTags: null,
      includeAllBuildsAndTasks: null,
      omitInactiveBuilds: null,
    },
  ])("normalizes default request options: %j", (options) => {
    expect(normalizeWaterfallFilters(options)).toEqual(defaults);
  });

  it("preserves explicitly selected filters and non-default flags", () => {
    const options: WaterfallOptions = {
      projectIdentifier: "another-project",
      requesters: ["git_tag_request"],
      statuses: ["success"],
      tasks: ["Task A"],
      taskTags: [],
      variants: ["variant"],
      variantTags: [],
      includeAllBuildsAndTasks: false,
      omitInactiveBuilds: true,
    };
    expect(normalizeWaterfallFilters(options)).toEqual(options);
  });
});

describe("groupInactiveVersions", () => {
  it("correctly groups inactive versions", () => {
    const res = groupInactiveVersions(versions, () => true);
    expect(res).toStrictEqual(groupedVersions);
  });

  it("correctly groups inactive versions when some do not appear in builds", () => {
    const res = groupInactiveVersions(versions, (v) => v.id !== "b");

    expect(res).toStrictEqual([
      {
        inactiveVersions: [versions[0], versions[1]],
        version: null,
      },
      {
        inactiveVersions: null,
        version: versions[2],
      },
      {
        inactiveVersions: [versions[3], versions[4]],
        version: null,
      },
      {
        inactiveVersions: null,
        version: versions[5],
      },
    ]);
  });
});

describe("groupBuildVariants", () => {
  it("correctly groups build variants from versions", () => {
    expect(groupBuildVariants(versions)).toStrictEqual(buildVariants);
  });

  it("sorts display names in an expected order", () => {
    const symbolVersions = [
      {
        activated: true,
        id: "version_1",
        waterfallBuilds: [
          {
            activated: true,
            id: "id_a",
            buildVariant: "bv_a",
            displayName: "a",
          },
          {
            activated: true,
            id: "id_b",
            buildVariant: "bv_b",
            displayName: "1",
          },
          {
            activated: true,
            id: "id_c",
            buildVariant: "bv_c",
            displayName: "!",
          },
          {
            activated: true,
            id: "id_d",
            buildVariant: "bv_d",
            displayName: "~",
          },
        ],
      },
    ] as Version[];
    expect(groupBuildVariants(symbolVersions)).toStrictEqual([
      {
        displayName: "!",
        id: "bv_c",
        builds: [
          {
            activated: true,
            id: "id_c",
            tasks: [],
            version: "version_1",
          },
        ],
      },
      {
        displayName: "1",
        id: "bv_b",
        builds: [
          {
            activated: true,
            id: "id_b",
            tasks: [],
            version: "version_1",
          },
        ],
      },
      {
        displayName: "a",
        id: "bv_a",
        builds: [
          {
            activated: true,
            id: "id_a",
            tasks: [],
            version: "version_1",
          },
        ],
      },
      {
        displayName: "~",
        id: "bv_d",
        builds: [
          {
            activated: true,
            id: "id_d",
            tasks: [],
            version: "version_1",
          },
        ],
      },
    ]);
  });
});

describe("summarizeSelection", () => {
  const labels = { failed: "Failed", success: "Succeeded" };

  it("returns an empty string when nothing is selected", () => {
    expect(summarizeSelection([], labels)).toBe("");
  });

  it("formats a single value using its label", () => {
    expect(summarizeSelection(["failed"], labels)).toBe("Failed");
  });

  it("joins multiple values into a conjunction list", () => {
    expect(summarizeSelection(["failed", "success"], labels)).toBe(
      "Failed and Succeeded",
    );
  });

  it("falls back to the raw value when there is no label", () => {
    expect(summarizeSelection(["failed", "mystery"], labels)).toBe(
      "Failed and mystery",
    );
  });

  it("does not resolve inherited object properties as labels", () => {
    expect(summarizeSelection(["toString"], labels)).toBe("toString");
  });
});
