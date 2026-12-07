import { createContext, useContext } from "react";

import type { CrmPicklistItem, CrmPicklistType, CrmSettings, StageConfigItem } from "@/features/crm/types/settingsTypes";
import type { LeadStage } from "@/features/crm/types/types";

export type CrmConfigContextValue = {
  picklists: CrmPicklistItem[];
  settings: CrmSettings;
  /** Stages in admin-defined order with admin labels (all 11, incl. hidden). */
  stages: StageConfigItem[];
  stageLabel: (stage: LeadStage) => string;
  /** Label for a stored picklist key; falls back to the key itself. */
  picklistLabel: (type: CrmPicklistType, key: string | null | undefined) => string;
  /** Active values only, for form dropdowns. */
  picklistOptions: (type: CrmPicklistType) => CrmPicklistItem[];
  isLoading: boolean;
  error: string | null;
  reload: () => Promise<void>;
};

export const CrmConfigContext = createContext<CrmConfigContextValue | null>(null);

export function useCrmConfig(): CrmConfigContextValue {
  const context = useContext(CrmConfigContext);
  if (!context) {
    throw new Error("useCrmConfig must be used within CrmConfigProvider.");
  }
  return context;
}
