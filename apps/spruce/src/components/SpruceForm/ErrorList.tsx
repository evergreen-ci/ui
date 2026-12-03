import { ErrorListProps } from "@rjsf/utils";
import { Banner } from "@via-ds/components/banner";

export const ErrorList: React.FC<ErrorListProps> = ({ errors }) => (
  <Banner variant="danger">
    Fix the following errors:
    <ul>
      {errors.map((error) => (
        <li key={error.stack}>{error.stack}</li>
      ))}
    </ul>
  </Banner>
);
