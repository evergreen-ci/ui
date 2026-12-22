import { MockedProvider } from "@evg-ui/lib/test_utils";
import { ApolloMock } from "@evg-ui/lib/test_utils/types";
import {
  ParsleyConfigQuery,
  ParsleyConfigQueryVariables,
} from "gql/generated/types";
import { PARSLEY_CONFIG } from "gql/queries";
import { LogContextProvider } from "..";

const parsleyConfigMock: ApolloMock<
  ParsleyConfigQuery,
  ParsleyConfigQueryVariables
> = {
  request: { query: PARSLEY_CONFIG, variables: {} },
  result: {
    data: {
      spruceConfig: {
        __typename: "SpruceConfig",
        ui: {
          __typename: "UIConfig",
          logUrl: "https://log-backend.example.com",
        },
      },
    },
  },
};

export const logContextWrapper = (logs: string[] = []) => {
  const renderContent = ({ children }: { children: React.ReactNode }) => (
    <MockedProvider mocks={[parsleyConfigMock]}>
      <LogContextProvider initialLogLines={logs}>{children}</LogContextProvider>
    </MockedProvider>
  );
  return renderContent;
};
