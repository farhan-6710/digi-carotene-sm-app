import { useCallback, useLayoutEffect, useRef, useState } from "react";

import { LIST_LOAD_ERROR_TOAST } from "@/shared/constants/toastStyles";
import { showToast } from "@/shared/utils/showToast";

export function useLazyEntityList(
  fetcher,
  { preload = false } = {},
) {
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const hasLoadedRef = useRef(false);

  const loadItems = useCallback(() => {
    setIsLoading(true);
    fetcher()
      .then((data) => {
        setItems(data);
        hasLoadedRef.current = true;
      })
      .catch(() => {
        // Not marked loaded, so opening the list again retries.
        setItems([]);
        showToast("error", LIST_LOAD_ERROR_TOAST.message, { id: LIST_LOAD_ERROR_TOAST.id });
      })
      .finally(() => setIsLoading(false));
  }, [fetcher]);

  useLayoutEffect(() => {
    if (!preload) {
      hasLoadedRef.current = false;
      return;
    }

    if (!hasLoadedRef.current) {
      loadItems();
    }
  }, [loadItems, preload]);

  const handleOpenChange = useCallback(
    (open) => {
      if (open && !hasLoadedRef.current) {
        loadItems();
      }
    },
    [loadItems],
  );

  return {
    items,
    isLoading,
    loadItems,
    handleOpenChange,
  };
}
