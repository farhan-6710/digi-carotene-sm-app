import { useCallback, useMemo } from "react";

import { DEFAULT_CRM_SETTINGS, EMPTY_CRM_CONFIG } from "@/constants/crm/crmSettings";
import { CrmConfigContext } from "@/providers/crmConfigContext";
import { resolveStageConfig } from "@/utils/crm/leadStageUtils";
import { fetchCrmSettings, fetchPicklists } from "@/services/crm/crmSettingsService";
import { useFetch } from "@/hooks/shared/useFetch";

/** Loads CRM picklists + settings once for every CRM screen below it. */
export function CrmConfigProvider({ children }) {
  const load = useCallback(async () => {
    const [picklists, settings] = await Promise.all([fetchPicklists(), fetchCrmSettings()]);
    return { picklists, settings: settings ?? DEFAULT_CRM_SETTINGS };
  }, []);
  const { data, isLoading, error, reload } = useFetch(load, EMPTY_CRM_CONFIG);

  const value = useMemo(() => {
    const stages = resolveStageConfig(data.settings.stage_config);
    const labels = new Map(stages.map((item) => [item.key, item.label]));
    const picklistMap = new Map(
      data.picklists.map((item) => [`${item.type}:${item.key}`, item.label]),
    );
    return {
      picklists: data.picklists,
      settings: data.settings,
      stages,
      stageLabel: (stage) => labels.get(stage) ?? stage,
      picklistLabel: (type, key) =>
        key ? (picklistMap.get(`${type}:${key}`) ?? key) : "",
      picklistOptions: (type) =>
        data.picklists.filter((item) => item.type === type && item.active),
      isLoading,
      error,
      reload,
    };
  }, [data, isLoading, error, reload]);

  return <CrmConfigContext.Provider value={value}>{children}</CrmConfigContext.Provider>;
}
