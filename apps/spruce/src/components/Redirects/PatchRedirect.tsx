import { skipToken, useQuery } from "@apollo/client/react";
import { Navigate, useParams } from "react-router-dom";
import { PatchAndTaskFullPageLoad } from "components/Loading/PatchAndTaskFullPageLoad";
import { getPatchRoute, getVersionRoute, slugs } from "constants/routes";
import {
  PatchVersionQuery,
  PatchVersionQueryVariables,
} from "gql/generated/types";
import { PATCH_VERSION } from "gql/queries";

export const PatchRedirect: React.FC = () => {
  const { [slugs.versionId]: versionId } = useParams();

  const { data, loading } = useQuery<
    PatchVersionQuery,
    PatchVersionQueryVariables
  >(PATCH_VERSION, versionId ? { variables: { id: versionId } } : skipToken);

  if (loading) {
    return <PatchAndTaskFullPageLoad />;
  }

  return data?.patch.version ? (
    <Navigate replace to={getVersionRoute(versionId ?? "")} />
  ) : (
    <Navigate
      replace
      to={getPatchRoute(versionId ?? "", { configure: true })}
    />
  );
};
