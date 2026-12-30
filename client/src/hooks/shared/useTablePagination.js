import { useEffect, useState } from "react";

import { TABLE_PAGE_SIZE } from "@/constants/shared/tablePagination";

// The open page of a table or list whose rows are all loaded already. start and end cut out its rows.
// resetKey: when it changes, such as with another filter, page 1 opens
export function useTablePagination({ total, resetKey, pageSize = TABLE_PAGE_SIZE }) {
  const [chosenPage, setPage] = useState(1);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- another list starts on page 1
    setPage(1);
  }, [resetKey]);

  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  // The list can get shorter, such as after a delete
  const page = Math.min(chosenPage, pageCount);
  const start = (page - 1) * pageSize;

  return { page, pageCount, setPage, start, end: start + pageSize };
}
