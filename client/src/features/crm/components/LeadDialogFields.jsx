import { LeadDialogContactFields } from "@/features/crm/components/LeadDialogContactFields";
import { LeadDialogDetailFields } from "@/features/crm/components/LeadDialogDetailFields";
import { LeadDialogFollowUpField } from "@/features/crm/components/LeadDialogFollowUpField";
import { LeadDialogPipelineFields } from "@/features/crm/components/LeadDialogPipelineFields";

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
