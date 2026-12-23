import { StatusLabel } from "@/components/shared/StatusLabel";
import { LEAD_STEPS } from "@/constants/crm/leadSteps";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";

// The stage of a lead in words, with a bar that shows how far it is. needsYou: the lead waits for the person who is looking
export function LeadStageLabel({ stage, needsYou }) {
  const { stageLabel } = useCrmConfig();
  return <StatusLabel label={stageLabel(stage)} {...LEAD_STEPS[stage]} needsYou={needsYou} />;
}
