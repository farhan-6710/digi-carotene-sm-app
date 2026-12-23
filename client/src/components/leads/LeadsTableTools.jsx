import { Trash2 } from "lucide-react";

import { LeadColumnsChooser } from "@/components/leads/LeadColumnsChooser";
import { LeadSavedViewsMenu } from "@/components/leads/LeadSavedViewsMenu";
import { LeadSortControl } from "@/components/leads/LeadSortControl";
import { Button } from "@/components/ui/button";
import { usePermissions } from "@/hooks/shared/usePermissions";

// How the list looks: its order, the saved views and the columns. list: what useLeadListFilters gives
export function LeadsTableTools({ list, columns, isLoadingColumns }) {
  const { canCrm } = usePermissions();

  return (
    <>
      <LeadSortControl filters={list.filters} onChange={list.setFilters} />
      <LeadSavedViewsMenu currentQuery={list.currentViewQuery} onApply={list.applyView} />
      <LeadColumnsChooser columns={columns} disabled={isLoadingColumns} />
      {canCrm("deleteLeads") ? (
        <Button type="button" size="sm" variant="ghost" className="text-muted-foreground" onClick={() => list.setShowDeleted(true)}>
          <Trash2 aria-hidden="true" />
          Deleted
        </Button>
      ) : null}
    </>
  );
}
