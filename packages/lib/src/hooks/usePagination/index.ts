import { useCallback } from "react";
import {
  PaginationQueryParams,
  RECENT_PAGE_SIZE_KEY,
} from "../../constants/pagination";
import { getDefaultPageSize } from "../../utils/pagination";
import { useQueryParam, useQueryParams } from "../useQueryParam";

/**
 * `usePagination` is a hook that manages the page and page size query params
 * It also saves the page size to local storage so that it can be remembered between sessions
 * Updating the page size will reset the page to 0
 * @returns - an object containing the current page, page size limit, and functions to update the page and page limit
 */
const usePagination = () => {
  const [, setQueryParams] = useQueryParams();
  const [page] = useQueryParam(PaginationQueryParams.Page, 0);
  const [limit] = useQueryParam(
    PaginationQueryParams.Limit,
    getDefaultPageSize(),
  );

  /**
   * `setLimit` updates the page size query param and saves the page size to local storage
   * @param pageSize - the new page size
   */
  const setLimit = useCallback(
    (pageSize: number) => {
      localStorage.setItem(RECENT_PAGE_SIZE_KEY, pageSize.toString());
      setQueryParams((current) => ({
        ...current,
        [PaginationQueryParams.Limit]: pageSize,
        [PaginationQueryParams.Page]: 0,
      }));
    },
    [setQueryParams],
  );

  // Shares setLimit's setter so a page change in the same event sees the new limit.
  const setPage = useCallback(
    (newPage: number) => {
      setQueryParams((current) => ({
        ...current,
        [PaginationQueryParams.Page]: newPage,
      }));
    },
    [setQueryParams],
  );

  return { page, limit, setLimit, setPage };
};

export default usePagination;
