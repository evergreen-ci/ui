import { useMemo, useState } from "react";
import { useMutation } from "@apollo/client/react";
import { Button } from "@via-ds/components/button";
import { TableSlot, useTableDetails } from "@via-ds/components/table";
import { ToggleButton } from "@via-ds/components/toggle-button";
import InfoWithCircle from "@via-ds/icons/InfoWithCircle";
import Trash from "@via-ds/icons/Trash";
import {
  ColumnFiltersState,
  RowSelectionState,
  ViaBaseTable,
  ViaColumnDef,
  filterFns,
  getFacetedUniqueValues,
  getFilteredRowModel,
  useTable,
} from "@evg-ui/lib/components/Table";
import { useToastContext } from "@evg-ui/lib/context/toast";
import { SettingsCard, SettingsCardTitle } from "components/SettingsCard";
import { ShortenedRouterLink } from "components/styles";
import { getSubscriberText } from "constants/subscription";
import {
  resourceTypeToCopy,
  resourceTypeTreeData,
  triggerToCopy,
  triggerTreeData,
} from "constants/triggers";
import {
  DeleteSubscriptionsMutation,
  DeleteSubscriptionsMutationVariables,
  GeneralSubscription,
  Selector,
  SubscriberWrapper,
} from "gql/generated/types";
import { DELETE_SUBSCRIPTIONS } from "gql/mutations";
import { useSpruceConfig } from "hooks";
import {
  NotificationMethods,
  notificationMethodToCopy,
} from "types/subscription";
import { ResourceType } from "types/triggers";
import { jiraLinkify } from "utils/string";
import { ClearSubscriptions } from "./ClearSubscriptions";
import { renderSubscriptionDetails } from "./SubscriptionDetails";
import styles from "./UserSubscriptions.module.css";
import { useSubscriptionData } from "./useSubscriptionData";
import {
  getResourceRoute,
  getResourceSelector,
  getSubscriptionLabel,
} from "./utils";

export const UserSubscriptions: React.FC = () => {
  const subscriptions = useSubscriptionData();
  return (
    <>
      <SettingsCardTitle>Manage subscriptions</SettingsCardTitle>
      <SettingsCard>
        {!subscriptions?.length ? (
          "No subscriptions found."
        ) : (
          <SubscriptionsTable subscriptions={subscriptions} />
        )}
      </SettingsCard>
    </>
  );
};

const SubscriptionsTable: React.FC<{
  subscriptions: GeneralSubscription[];
}> = ({ subscriptions }) => {
  const dispatchToast = useToastContext();
  const spruceConfig = useSpruceConfig();
  const jiraHost = spruceConfig?.jira?.host;

  const [deleteSubscriptions] = useMutation<
    DeleteSubscriptionsMutation,
    DeleteSubscriptionsMutationVariables
  >(DELETE_SUBSCRIPTIONS, {
    refetchQueries: ["UserSubscriptions"],
    onCompleted: (result) => {
      dispatchToast.success(
        `Deleted ${result.deleteSubscriptions} subscription${
          result.deleteSubscriptions === 1 ? "" : "s"
        }.`,
      );
    },
    onError: (e) => {
      dispatchToast.error(
        `Error attempting to delete subscriptions: ${e.message}`,
      );
    },
  });
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  const columns = useMemo(() => getColumns(jiraHost ?? ""), [jiraHost]);

  const table = useTable<GeneralSubscription>({
    columns,
    data: subscriptions ?? [],
    defaultColumn: {
      enableColumnFilter: false,
    },
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFilteredRowModel: getFilteredRowModel(),
    allowsMultipleOpenRows: false,
    getRowId: ({ id }) => id,
    hasSelectableRows: true,
    onColumnFiltersChange: setColumnFilters,
    onRowSelectionChange: setRowSelection,
    state: {
      columnFilters,
      rowSelection,
    },
    withPagination: true,
  });

  useTableDetails(table, {
    id: "subscriptions",
    getRowLabel: ({ original }) => getSubscriptionLabel(original),
    render: renderSubscriptionDetails,
  });

  const onDeleteSubscriptions = () => {
    const subscriptionIds = table
      .getSelectedRowModel()
      .rows.map(({ original }) => original.id);

    deleteSubscriptions({ variables: { subscriptionIds } });

    table.resetRowSelection();
  };

  return (
    <>
      <Button
        className={styles.deleteButton}
        data-testid="delete-some-button"
        isDisabled={Object.entries(rowSelection).length === 0}
        onPress={onDeleteSubscriptions}
        size="small"
      >
        <Trash />
        Delete
        {Object.entries(rowSelection).length
          ? ` (${Object.entries(rowSelection).length})`
          : ""}
      </Button>
      <ViaBaseTable
        data-testid="subscriptions-table"
        numTotalItems={subscriptions.length}
        shouldAlternateRowColor
        table={table}
        usePagination
      />
      <div className={styles.tableFooter}>
        <ClearSubscriptions />
      </div>
    </>
  );
};

const getColumns = (jiraHost: string): ViaColumnDef<GeneralSubscription>[] => [
  {
    accessorKey: "resourceType",
    id: "resourceType",
    cell: ({ getValue }) => {
      const resourceType = getValue() as ResourceType;
      return resourceTypeToCopy[resourceType] ?? resourceType;
    },
    enableColumnFilter: true,
    filterFn: filterFns.arrIncludesSome,
    header: "Type",
    meta: {
      treeSelect: {
        "data-testid": "status-filter-popover",
        filterOptions: true,
        options: resourceTypeTreeData,
      },
    },
  },
  {
    header: "ID",
    accessorKey: "selectors",
    cell: ({
      getValue,
      row: {
        original: { resourceType },
      },
    }) => {
      const selectors = getValue() as Selector[];
      const resourceSelector = getResourceSelector(selectors);
      const { data: selectorId } = resourceSelector ?? {};
      const route = getResourceRoute(
        resourceType as ResourceType,
        resourceSelector,
      );

      return route ? (
        <ShortenedRouterLink to={route}>{selectorId}</ShortenedRouterLink>
      ) : (
        selectorId
      );
    },
  },
  {
    accessorKey: "trigger",
    header: "Event",
    enableColumnFilter: true,
    filterFn: filterFns.arrIncludesSome,
    meta: {
      treeSelect: {
        "data-testid": "trigger-filter-popover",
        filterOptions: true,
        options: triggerTreeData,
      },
    },
    cell: ({ getValue }) => {
      const trigger = getValue() as keyof typeof triggerToCopy;
      return triggerToCopy[trigger] ?? trigger;
    },
  },
  {
    header: "Notify by",
    accessorKey: "subscriber.type",
    cell: ({ getValue }) => {
      const subscriberType =
        getValue() as keyof typeof notificationMethodToCopy;
      return notificationMethodToCopy[subscriberType] ?? subscriberType;
    },
  },
  {
    header: "Target",
    accessorKey: "subscriber",
    cell: ({ getValue }) => {
      const subscriber = getValue() as SubscriberWrapper;
      const text = getSubscriberText(subscriber) ?? "";
      return subscriber.type === NotificationMethods.JIRA_COMMENT
        ? jiraLinkify(text, jiraHost)
        : text;
    },
  },
  {
    id: "details",
    header: "Details",
    cell: ({
      row: {
        original: { regexSelectors, triggerData },
      },
    }) =>
      (Object.keys(triggerData ?? {}).length > 0 ||
        regexSelectors.length > 0) && (
        <ToggleButton slot={TableSlot.PanelToggle}>
          <InfoWithCircle slot="icon" />
        </ToggleButton>
      ),
  },
];
