import { useQuery } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchCrmSettings } from "@/services/crm-settings/crmSettingsService";
import { toCrmSettings } from "@/utils/crm-settings/crmSettings";

// Shown while the settings load: the default stages and empty picklists
const EMPTY_CRM_CONFIG = toCrmSettings({ settings: null, picklists: [] });

// Many small components read the settings, so opening each of them must not load the settings again
const ONE_MINUTE = 60_000;

// The stages, picklists and other CRM settings, for every screen that shows a lead
export function useCrmSettings() {
  // Fetch the settings and the picklists using the CRM settings API
  const query = useQuery({
    queryKey: QUERY_KEYS.CRM_SETTINGS,
    queryFn: fetchCrmSettings,
    select: toCrmSettings,
    staleTime: ONE_MINUTE,
  });
  const config = query.data ?? EMPTY_CRM_CONFIG;
  const isMissing = query.isSuccess && !config.hasSettings;

  return {
    ...config,
    isLoading: query.isPending,
    error: query.error?.message ?? (isMissing ? "The CRM settings are missing." : null),
    reload: query.refetch,
  };
}
