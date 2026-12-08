import { LeadDetailsCard } from "@/features/crm/components/LeadDetailsCard";
import { LeadOpenItemsCard } from "@/features/crm/components/LeadOpenItemsCard";
import type { LeadDetailSidebarProps } from "@/features/crm/types/leadDetailComponents";

/** "Up next" (open work) above the lead's remaining details. */
export function LeadDetailSidebar({ lead, entries, canClose, onCloseEntry, onEdit }: LeadDetailSidebarProps) {
  return (
    <aside className="min-w-0 space-y-4">
      <LeadOpenItemsCard entries={entries} canClose={canClose} onCloseEntry={onCloseEntry} />
      <LeadDetailsCard lead={lead} onEdit={onEdit} />
    </aside>
  );
}
