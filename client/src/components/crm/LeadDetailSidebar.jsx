import { LeadDetailsCard } from "@/components/crm/LeadDetailsCard";
import { LeadOpenItemsCard } from "@/components/crm/LeadOpenItemsCard";

/** "Up next" (open work) above the lead's remaining details. */
export function LeadDetailSidebar({ lead, entries, canClose, onCloseEntry, onEdit }) {
  return (
    <aside className="min-w-0 space-y-4">
      <LeadOpenItemsCard entries={entries} canClose={canClose} onCloseEntry={onCloseEntry} />
      <LeadDetailsCard lead={lead} onEdit={onEdit} />
    </aside>
  );
}
