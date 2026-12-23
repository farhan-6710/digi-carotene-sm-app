import { useCallback, useEffect, useMemo, useState } from "react";

import { TABLE_PAGE_SIZE } from "@/constants/shared/tablePagination";

// The open page of a table or list whose rows are all loaded already
export function useTablePagination({ total, resetKey, enabled = true, pageSize = TABLE_PAGE_SIZE }) {
  const [page, setPageState] = useState(1);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync page to new list identity
    setPageState(1);
  }, [resetKey]);

  const pageCount = useMemo(
    () => Math.max(1, Math.ceil(Math.max(total, 0) / pageSize)),
    [total, pageSize],
  );

  const pageSafe = enabled ? Math.min(Math.max(page, 1), pageCount) : 1;

  const setPage = useCallback(
    (next) => {
      setPageState(Math.min(Math.max(next, 1), pageCount));
    },
    [pageCount],
  );

  const start = enabled ? (pageSafe - 1) * pageSize : 0;
  const end = enabled ? start + pageSize : total;

  return {
    page: pageSafe,
    pageCount,
    setPage,
    start,
    end,
    showPagination: enabled && total > pageSize,
  };
}
