import { useState } from "react";

// The open page of a list that the server sends page by page. The first one is 0.
// listKey: what the list shows, such as its filters. When it changes, the first page opens
export function useServerPage(listKey) {
  const [opened, setOpened] = useState({ listKey, page: 0 });

  // Before anything is drawn or loaded, so the old page is never asked with the new filters
  if (opened.listKey !== listKey) setOpened({ listKey, page: 0 });

  return {
    page: opened.listKey === listKey ? opened.page : 0,
    setPage: (page) => setOpened({ listKey, page }),
  };
}
