import { Combobox, ComboboxItem } from "@via-ds/components/combobox";
import { useQueryParam } from "@evg-ui/lib/hooks";
import { useWaterfallAnalytics } from "analytics";
import { mainlineRequesters, requesterToTitle } from "constants/requesters";
import { WaterfallFilterOptions } from "../types";

const listFormat = new Intl.ListFormat("en", { type: "conjunction" });

export const RequesterFilter = () => {
  const { sendEvent } = useWaterfallAnalytics();
  const [requesters, setRequesters] = useQueryParam<string[]>(
    WaterfallFilterOptions.Requesters,
    [],
  );

  const handleChange = (keys: React.Key[]) => {
    const value = keys.map(String);
    setRequesters(value);
    sendEvent({ name: "Filtered by requester", requesters: value });
  };

  // Via keeps the input placeholder while focused or open, so mirror the
  // selection summary there too or "All" shows next to an active filter.
  const summarize = () =>
    listFormat.format(
      requesters.map((r) =>
        Object.hasOwn(requesterToTitle, r)
          ? (requesterToTitle[r as keyof typeof requesterToTitle] ?? r)
          : r,
      ),
    );

  return (
    <Combobox<object, "multiple">
      data-testid="requester-filter"
      dropdownWidthBasis="option"
      formatSelectionCount={summarize}
      label="Requesters"
      menuTriggerAriaLabel="Requesters"
      onChange={handleChange}
      placeholder={requesters.length ? summarize() : "All"}
      selectionMode="multiple"
      showChips={false}
      value={requesters}
    >
      {mainlineRequesters.map((requester) => (
        <ComboboxItem
          key={`${requester}-option`}
          data-testid={`${requester}-option`}
          id={requester}
          textValue={requesterToTitle[requester]}
        >
          {requesterToTitle[requester]}
        </ComboboxItem>
      ))}
    </Combobox>
  );
};
