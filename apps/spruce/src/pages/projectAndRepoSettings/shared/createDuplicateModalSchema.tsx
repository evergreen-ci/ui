import { Banner, Variant } from "@leafygreen-ui/banner";
import { Field } from "@rjsf/utils";
import { Link } from "@via-ds/components/typography";
import { backstageS3BucketUrl } from "constants/externalResources";

export const projectName = {
  schema: {
    type: "string" as const,
    title: "Project Name",
    minLength: 1,
    format: "noSpecialCharacters",
  },
  uiSchema: {
    "ui:data-testid": "project-name-input",
  },
};

const enablePerformanceTooling = {
  schema: {
    type: "boolean" as const,
    title: "Enable performance tooling",
    default: false,
  },
  uiSchema: {
    "ui:data-testid": "enable-performance-tooling",
  },
};

const PerformanceToolingBanner: Field = () => (
  <Banner
    data-testid="performance-tooling-banner"
    style={{ marginBottom: "20px" }}
    variant="warning"
  >
    Please confirm these preferences before creating your project. You will not
    be able to configure the project for performance tooling at a later date.
  </Banner>
);

export const performanceTooling = {
  schema: {
    enablePerformanceTooling: enablePerformanceTooling.schema,
    performanceToolingBanner: {
      type: "null" as const,
    },
  },
  uiSchema: {
    enablePerformanceTooling: enablePerformanceTooling.uiSchema,
    performanceToolingBanner: {
      "ui:field": PerformanceToolingBanner,
      "ui:label": false,
    },
  },
};

const S3BucketInfoBanner: Field = () => (
  <Banner
    data-testid="s3-bucket-info-banner"
    style={{ marginBottom: "20px" }}
    variant={Variant.Info}
  >
    If you need an S3 bucket, you can set it up in{" "}
    <Link
      href={backstageS3BucketUrl}
      isStandalone={false}
      linkStyle="internal"
      target="_blank"
    >
      Backstage
    </Link>
    .
  </Banner>
);

export const s3BucketInfo = {
  schema: {
    type: "null" as const,
  },
  uiSchema: {
    "ui:field": S3BucketInfoBanner,
    "ui:label": false,
  },
};
