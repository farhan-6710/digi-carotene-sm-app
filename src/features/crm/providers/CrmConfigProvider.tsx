import { useCallback, useMemo, type ReactNode } from "react";

import { DEFAULT_CRM_SETTINGS } from "@/features/crm/constants/crmSettings";
import { CrmConfigContext } from "@/features/crm/providers/crmConfigContext";
import type { CrmPicklistItem, CrmPicklistType, CrmSettings } from "@/features/crm/types/settingsTypes";
import type { LeadStage } from "@/features/crm/types/types";
import { resolveStageConfig } from "@/features/crm/utils/leadStageUtils";
import { fetchCrmSettings, fetchPicklists } from "@/services/crm/crmSettingsService";
import { useFetch } from "@/shared/hooks/useFetch";

type CrmConfigData = { picklists: CrmPicklistItem[]; settings: CrmSettings };

const EMPTY: CrmConfigData = { picklists: [], settings: DEFAULT_CRM_SETTINGS };

/** Loads CRM picklists + settings once for every CRM screen below it. */
export function CrmConfigProvider({ children }: { children: ReactNode }) {
  const load = useCallback(async (): Promise<CrmConfigData> => {
    const [picklists, settings] = await Promise.all([fetchPicklists(), fetchCrmSettings()]);
    return { picklists, settings: settings ?? DEFAULT_CRM_SETTINGS };
  }, []);
  const { data, isLoading, error, reload } = useFetch<CrmConfigData>(load, EMPTY);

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
      stageLabel: (stage: LeadStage) => labels.get(stage) ?? stage,
      picklistLabel: (type: CrmPicklistType, key: string | null | undefined) =>
        key ? (picklistMap.get(`${type}:${key}`) ?? key) : "",
      picklistOptions: (type: CrmPicklistType) =>
        data.picklists.filter((item) => item.type === type && item.active),
      isLoading,
      error,
      reload,
    };
  }, [data, isLoading, error, reload]);

  return <CrmConfigContext.Provider value={value}>{children}</CrmConfigContext.Provider>;
}
