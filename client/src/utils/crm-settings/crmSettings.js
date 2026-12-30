import { DEFAULT_CRM_SETTINGS } from "@/constants/crm-settings/crmSettings";
import { completeStageList } from "@/utils/leads/leadStageRules";

// The CRM settings as the screens read them: the stages, the picklists and the label of each value
export function toCrmSettings({ settings, picklists }) {
  const stages = completeStageList(settings?.stage_config);
  const stageLabels = new Map(stages.map((stage) => [stage.key, stage.label]));
  const picklistLabels = new Map(picklists.map((item) => [`${item.type}:${item.key}`, item.label]));

  return {
    picklists,
    settings: settings ?? DEFAULT_CRM_SETTINGS,
    hasSettings: settings !== null,
    stages,
    stageLabel: (stage) => stageLabels.get(stage) ?? stage,
    picklistLabel: (type, key) => (key ? (picklistLabels.get(`${type}:${key}`) ?? key) : ""),
    // Values that are switched off keep their label, but nobody can pick them any more
    picklistOptions: (type) => picklists.filter((item) => item.type === type && item.active),
  };
}
