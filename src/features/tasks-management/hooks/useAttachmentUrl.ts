import { useCallback } from "react";

import { getAttachmentPreviewUrl } from "@/services/tasks/taskAttachmentsService";
import { useFetch } from "@/shared/hooks/useFetch";

/** A short-lived link to show a stored file. Stays null until `enabled`. */
export function useAttachmentUrl(storagePath: string, enabled: boolean) {
  const load = useCallback(
    () => (enabled ? getAttachmentPreviewUrl(storagePath) : Promise.resolve<string | null>(null)),
    [storagePath, enabled],
  );
  const { data, isLoading, error } = useFetch<string | null>(load, null);
  return { url: data, isLoading: enabled && isLoading, error };
}
