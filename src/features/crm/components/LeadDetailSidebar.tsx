import { LeadContactActions } from "@/features/crm/components/LeadContactActions";
import { LeadInfoCard } from "@/features/crm/components/LeadInfoCard";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { LeadContactActionsProps } from "@/features/crm/types/leadDetailComponents";
import { buildContactRows, buildDealRows } from "@/features/crm/utils/leadDetailRowsUtils";

/** Contact card (with Call / WhatsApp / Email) and deal card. */
export function LeadDetailSidebar({ lead, onQuickAction }: LeadContactActionsProps) {
  const { picklistLabel } = useCrmConfig();
  const hasContact = Boolean(lead.phone_e164 || lead.email);

  return (
    <aside className="min-w-0 space-y-4">
      <LeadInfoCard title="Contact" rows={buildContactRows(lead, picklistLabel)}>
        <div className="flex flex-wrap gap-2 border-t border-border px-5 py-3 sm:px-6">
          {hasContact ? (
            <LeadContactActions lead={lead} onQuickAction={onQuickAction} />
          ) : (
            <p className="text-sm text-muted-foreground">No phone or email yet. Edit the lead to add one.</p>
          )}
        </div>
      </LeadInfoCard>
      <LeadInfoCard title="Deal" rows={buildDealRows(lead, picklistLabel)} />
    </aside>
  );
}
