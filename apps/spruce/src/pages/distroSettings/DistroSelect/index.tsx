import { useMemo } from "react";
import { useQuery } from "@apollo/client/react";
import { Header } from "@via-ds/components";
import {
  Combobox,
  ComboboxItem,
  ComboboxSection,
} from "@via-ds/components/combobox";
import { Skeleton } from "@via-ds/components/skeleton";
import { Text } from "@via-ds/components/typography";
import { useNavigate } from "react-router-dom";
import { getDistroSettingsRoute } from "constants/routes";
import { DistrosQuery, DistrosQueryVariables } from "gql/generated/types";
import { DISTROS } from "gql/queries";

interface DistroSelectProps {
  selectedDistro: string;
}

export const DistroSelect: React.FC<DistroSelectProps> = ({
  selectedDistro,
}) => {
  const navigate = useNavigate();

  const { data: distrosData, loading } = useQuery<
    DistrosQuery,
    DistrosQueryVariables
  >(DISTROS, {
    variables: {
      onlySpawnable: false,
    },
  });

  const [adminOnly, nonAdminOnly] = useMemo(
    () => filterAdminOnlyDistros(distrosData?.distros ?? []),
    [distrosData?.distros],
  );

  const aliasesByName = useMemo(
    () =>
      new Map(
        (distrosData?.distros ?? []).map(({ aliases, name }) => [
          name,
          aliases,
        ]),
      ),
    [distrosData?.distros],
  );

  const matchesNameOrAlias = (name: string, input: string) => {
    const filter = input.toLowerCase();
    return (
      name.toLowerCase().includes(filter) ||
      (aliasesByName.get(name) ?? []).some((a) =>
        a.toLowerCase().includes(filter),
      )
    );
  };

  return (
    <Skeleton isLoading={loading}>
      <Combobox
        defaultFilter={matchesNameOrAlias}
        label="Distro"
        onChange={(key) => {
          if (key === null) {
            return;
          }
          navigate(getDistroSettingsRoute(String(key)));
        }}
        placeholder="Select distro"
        value={selectedDistro}
      >
        {nonAdminOnly.map(({ aliases, name }) => (
          <ComboboxItem key={name} id={name} textValue={name}>
            <Text>{name}</Text>
            {aliases.length > 0 && (
              <Text slot="description">Aliases: {aliases.join(", ")}</Text>
            )}
          </ComboboxItem>
        ))}
        {adminOnly.length > 0 && (
          <ComboboxSection id="admin-only">
            <Header>
              <Text slot="heading">Admin-Only</Text>
            </Header>
            {adminOnly.map(({ name }) => (
              <ComboboxItem key={name} id={name} textValue={name}>
                {name}
              </ComboboxItem>
            ))}
          </ComboboxSection>
        )}
      </Combobox>
    </Skeleton>
  );
};

// Returns an array of [adminOnlyDistros, nonAdminOnlyDistros]
const filterAdminOnlyDistros = (
  distros: DistrosQuery["distros"],
): Array<DistrosQuery["distros"]> =>
  distros.reduce(
    (accum, distro) => {
      const [adminOnly, nonAdminOnly] = accum;
      // @ts-expect-error: FIXME. This comment was added by an automated script.
      (distro.adminOnly ? adminOnly : nonAdminOnly).push(distro);
      return accum;
    },
    [[], []],
  );
