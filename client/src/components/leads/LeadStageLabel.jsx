import { StatusLabel } from "@/components/shared/StatusLabel";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { getLeadBlocks } from "@/utils/leads/leadStageRules";

// The stage of a lead in words, with a bar that shows its win chance from the CRM settings. needsYou: the lead waits for the person who is looking
export function LeadStageLabel({ stage, needsYou }) {
  const { stages, stageLabel } = useCrmSettings();
  return <StatusLabel label={stageLabel(stage)} {...getLeadBlocks(stages, stage)} needsYou={needsYou} />;
}
