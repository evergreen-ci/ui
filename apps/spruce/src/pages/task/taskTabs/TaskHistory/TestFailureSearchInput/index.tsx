import { useEffect, useState } from "react";
import { SearchField } from "@via-ds/components/search-field";
import { useQueryParam } from "@evg-ui/lib/hooks";
import { useDebouncedCallback } from "@evg-ui/lib/hooks/useDebouncedCallback";
import { useTaskHistoryAnalytics } from "analytics";
import { filterInputDebounceTimeout } from "constants/timeouts";
import { walkthroughFailureSearchProps } from "../constants";
import { TaskHistoryOptions } from "../types";

interface TestFailureSearchInputProps {
  numMatchingResults: number;
}

export const TestFailureSearchInput: React.FC<TestFailureSearchInputProps> = ({
  numMatchingResults,
}) => {
  const { sendEvent } = useTaskHistoryAnalytics();
  const [failingTest, setFailingTest] = useQueryParam<string>(
    TaskHistoryOptions.FailingTest,
    "",
  );
  const [searchTerm, setSearchTerm] = useState(failingTest);

  const updateQueryParamWithDebounce = useDebouncedCallback(
    (str: string) => setFailingTest(str),
    filterInputDebounceTimeout,
  );

  const handleOnChange = (value: string) => {
    setSearchTerm(value);
    updateQueryParamWithDebounce(value);
    sendEvent({
      name: "Used test failure search",
      "test.name": value,
    });
  };

  // In the case that some other component has updated the failingTest param, we need to update
  // the internal state of searchTerm.
  useEffect(() => {
    if (failingTest !== searchTerm) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSearchTerm(failingTest);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [failingTest]);

  return (
    <>
      <div {...walkthroughFailureSearchProps}>
        <SearchField
          label="Search Test Failures"
          onChange={handleOnChange}
          placeholder="Search failed test"
          size="small"
          value={searchTerm}
        />
      </div>
      {numMatchingResults === 0 && failingTest && (
        <div>No results on this page</div>
      )}
    </>
  );
};
