import { LeadDialogContactFields } from "@/components/crm/LeadDialogContactFields";
import { LeadDialogDetailFields } from "@/components/crm/LeadDialogDetailFields";
import { LeadDialogFollowUpField } from "@/components/crm/LeadDialogFollowUpField";
import { LeadDialogPipelineFields } from "@/components/crm/LeadDialogPipelineFields";

/** Field order from spec E6-S1. */
export function LeadDialogFields(props) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <LeadDialogContactFields {...props} />
      <LeadDialogPipelineFields {...props} />
      <LeadDialogFollowUpField {...props} />
      <LeadDialogDetailFields {...props} />
    </div>
  );
}
