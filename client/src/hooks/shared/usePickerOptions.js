import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";

import { showToast } from "@/utils/shared/showToast";

const NO_ITEMS = [];
const LOAD_ERROR = "Could not load the options. Close and open the list to try again.";

// Loads the list that a picker chooses from. When it fails, a message says so and opening the picker tries again
export function usePickerOptions(queryKey, queryFn) {
  const { data, isPending, isError, isLoadingError, refetch } = useQuery({ queryKey, queryFn });

  // Several lists can fail at once. The id keeps it at one message
  useEffect(() => {
    if (isError) showToast("error", LOAD_ERROR, { id: "list-load-error" });
  }, [isError]);

  return {
    items: data ?? NO_ITEMS,
    isLoading: isPending,
    isLoadingError,
    onOpenChange: (isOpen) => {
      if (isOpen && isError) void refetch();
    },
  };
}
