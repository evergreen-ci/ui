import { KeyboardEvent, useId, useMemo, useRef, useState } from "react";
import { Option, Select } from "@leafygreen-ui/select";
import { InlineKeyCode } from "@leafygreen-ui/typography";
import { Button } from "@via-ds/components/button";
import {
  Tooltip,
  TooltipRoot,
  TooltipTrigger,
} from "@via-ds/components/tooltip";
import Plus from "@via-ds/icons/Plus";
import Warning from "@via-ds/icons/Warning";
import { TextInputWithGlyph } from "@evg-ui/lib/components/TextInputWithGlyph";
import { CharKey, ModifierKey } from "@evg-ui/lib/constants/keys";
import { useDebouncedCallback } from "@evg-ui/lib/hooks/useDebouncedCallback";
import { useKeyboardShortcut } from "@evg-ui/lib/hooks/useKeyboardShortcut";
import { cx } from "@evg-ui/lib/utils/css";
import { leaveBreadcrumb } from "@evg-ui/lib/utils/errorReporting";
import { SentryBreadcrumbTypes } from "@evg-ui/lib/utils/sentry/types";
import { useLogWindowAnalytics } from "analytics";
import { SearchBarActions } from "constants/enums";
import { DIRECTION } from "context/LogContext/types";
import styles from "./index.module.css";
import SearchPopover from "./SearchPopover";
import { SearchSuggestionGroup } from "./SearchPopover/types";

interface SearchBarProps {
  className?: string;
  disabled?: boolean;
  onChange?: (value: string) => void;
  onSubmit?: (selected: string, value: string) => void;
  paginate?: (dir: DIRECTION) => void;
  searchSuggestions?: SearchSuggestionGroup[];
  validator?: (value: string) => boolean;
  validatorMessage?: string;
}

const SearchBar: React.FC<SearchBarProps> = ({
  className,
  disabled = false,
  onChange = () => {},
  onSubmit = () => {},
  paginate = () => {},
  searchSuggestions = [],
  validator = () => true,
  validatorMessage = "Invalid input",
}) => {
  const { sendEvent } = useLogWindowAnalytics();
  const inputRef = useRef<HTMLInputElement>(null);
  const errorId = useId();
  const [input, setInput] = useState("");
  const [selected, setSelected] = useState(SearchBarActions.Filter);

  const autoCompletePlaceholder = useMemo(() => {
    if (input.length === 0) {
      return "";
    }
    // Find the first suggestion that starts with the input.
    for (const group of searchSuggestions) {
      for (const s of group.suggestions) {
        if (s.startsWith(input) && s !== input) {
          return s;
        }
      }
    }
    return "";
  }, [input, searchSuggestions]);

  const isValid = validator(input);
  const debounceSearch = useDebouncedCallback((value: string) => {
    onChange(value);
  }, 500);

  useKeyboardShortcut(
    { charKey: CharKey.F, modifierKeys: [ModifierKey.Control] },
    () => {
      inputRef.current?.focus();
      inputRef.current?.select();
    },
    { disabled, ignoreFocus: true },
  );

  useKeyboardShortcut(
    { charKey: CharKey.S, modifierKeys: [ModifierKey.Control] },
    () => {
      // Iterate through SearchBarActions and select the next one.
      const SearchBarActionValues = Object.values(SearchBarActions);
      const keyIndex =
        (SearchBarActionValues.indexOf(selected) + 1) %
        SearchBarActionValues.length;
      const nextKey = Object.keys(SearchBarActions)[
        keyIndex
      ] as keyof typeof SearchBarActions;
      setSelected(SearchBarActions[nextKey]);
    },
    { disabled, ignoreFocus: true },
  );

  const handleChangeSelect = (value: string) => {
    setSelected(value as SearchBarActions);
    leaveBreadcrumb("search-bar-select", { value }, SentryBreadcrumbTypes.User);
  };

  const handleOnSubmit = () => {
    debounceSearch.cancel(); // Cancel the debounce request to prevent delayed search.
    inputRef.current?.blur();
    setInput("");
    leaveBreadcrumb(
      "search-bar-submit",
      { input, selected },
      SentryBreadcrumbTypes.User,
    );
    onSubmit(selected, input);
  };

  const handleOnChange = (value: string) => {
    setInput(value);
    if (validator(value)) {
      debounceSearch(value);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    // If the user presses tab and there is a persistent placeholder, complete the suggestion
    if (e.key === CharKey.Tab && autoCompletePlaceholder.length > 0) {
      e.preventDefault();
      handleOnChange(autoCompletePlaceholder);
      sendEvent({
        name: "Used search suggestion",
        suggestion: autoCompletePlaceholder,
        tab_complete: true,
      });
    }
    const commandKey = e.ctrlKey || e.metaKey;
    if (e.key === CharKey.Enter && commandKey && isValid) {
      handleOnSubmit();
    } else if (e.key === CharKey.Enter && e.shiftKey) {
      paginate(DIRECTION.PREVIOUS);
      sendEvent({
        direction: DIRECTION.PREVIOUS,
        name: "Used search result pagination",
      });
    } else if (e.key === CharKey.Enter) {
      paginate(DIRECTION.NEXT);
      sendEvent({
        direction: DIRECTION.NEXT,
        name: "Used search result pagination",
      });
    }
  };

  return (
    <div className={cx(styles.container, className)}>
      <Select
        allowDeselect={false}
        aria-labelledby="searchbar-select"
        className={styles.mode}
        data-testid="searchbar-select"
        disabled={disabled}
        dropdownWidthBasis="option"
        onChange={handleChangeSelect}
        value={selected}
      >
        <Option
          key={SearchBarActions.Filter}
          data-testid="filter-option"
          value={SearchBarActions.Filter}
        >
          Filter
        </Option>
        <Option
          key={SearchBarActions.Highlight}
          data-testid="highlight-option"
          value={SearchBarActions.Highlight}
        >
          Highlight
        </Option>
        <Option
          key={SearchBarActions.Bookmark}
          data-testid="bookmark-option"
          value={SearchBarActions.Bookmark}
        >
          Bookmark
        </Option>
      </Select>
      <TextInputWithGlyph
        ref={inputRef}
        aria-describedby={isValid ? undefined : errorId}
        aria-label="Search logs"
        className={styles.input}
        isDisabled={disabled}
        isInvalid={!isValid}
        leading={
          <SearchPopover
            disabled={disabled}
            onClick={(suggestion) => {
              handleOnChange(suggestion);
              inputRef.current?.focus();
              sendEvent({
                name: "Used search suggestion",
                suggestion,
                tab_complete: false,
              });
              leaveBreadcrumb(
                "applied-search-suggestion",
                { suggestion },
                SentryBreadcrumbTypes.User,
              );
            }}
            searchSuggestions={searchSuggestions}
          />
        }
        onChange={handleOnChange}
        onKeyDown={handleKeyDown}
        persistentPlaceholder={
          autoCompletePlaceholder.length > 0 && (
            <span className={styles.placeholder}>
              {autoCompletePlaceholder.length > 30
                ? `${autoCompletePlaceholder.slice(0, 30)}…`
                : autoCompletePlaceholder}
              <span>
                <InlineKeyCode>Tab</InlineKeyCode> to complete
              </span>
            </span>
          )
        }
        placeholder="optional, regexp to search"
        spellCheck="false"
        trailing={
          <>
            {!isValid && (
              <>
                <TooltipRoot align="center">
                  <TooltipTrigger>
                    <span className={styles.warning}>
                      <Warning aria-hidden="true" />
                    </span>
                  </TooltipTrigger>
                  <Tooltip>{validatorMessage}</Tooltip>
                </TooltipRoot>
                <span hidden id={errorId}>
                  {validatorMessage}
                </span>
              </>
            )}
            <Button
              aria-label="Select plus"
              data-testid="searchbar-submit"
              isDisabled={disabled || input.length === 0 || !isValid}
              onPress={handleOnSubmit}
              variant="tertiary"
            >
              <Plus slot="icon" />
            </Button>
          </>
        }
        value={input}
      />
      <span className={styles.visuallyHidden} role="status">
        {autoCompletePlaceholder &&
          `Suggestion: ${autoCompletePlaceholder}. Press Tab to complete.`}
      </span>
    </div>
  );
};

export default SearchBar;
