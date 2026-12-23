import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";

import { LIST_LOAD_ERROR_TOAST } from "@/constants/shared/toastStyles";
import { showToast } from "@/utils/shared/showToast";

const NO_ITEMS = [];

// Loads the list that a picker chooses from. When it fails, a message says so and opening the picker tries again
export function usePickerOptions(queryKey, queryFn) {
  const { data, isPending, isError, isLoadingError, refetch } = useQuery({ queryKey, queryFn });

  // Several lists can fail at once. The id keeps it at one message
  useEffect(() => {
    if (isError) showToast("error", LIST_LOAD_ERROR_TOAST.message, { id: LIST_LOAD_ERROR_TOAST.id });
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
