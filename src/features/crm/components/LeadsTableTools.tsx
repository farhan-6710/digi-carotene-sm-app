import { Trash2 } from "lucide-react";

import { LeadColumnsChooser } from "@/features/crm/components/LeadColumnsChooser";
import { LeadSavedViewsMenu } from "@/features/crm/components/LeadSavedViewsMenu";
import { LeadSortControl } from "@/features/crm/components/LeadSortControl";
import type { LeadsTableToolsProps } from "@/features/crm/types/leadsPageComponents";
import { usePermissions } from "@/shared/hooks/usePermissions";
import { Button } from "@/shared/ui/button";

/** How the list looks (sort, saved views, columns) — kept in the list header, apart from what it filters. */
export function LeadsTableTools({ page, views, onShowDeleted }: LeadsTableToolsProps) {
  const { canCrm } = usePermissions();
  if (page.showDeleted) return null;

  return (
    <>
      <LeadSortControl filters={page.filters} onChange={page.setFilters} />
      <LeadSavedViewsMenu
        views={views.views}
        isSaving={views.isSaving}
        onApply={page.applyView}
        onSave={(name) => views.saveView(name, page.currentViewQuery)}
        onDelete={views.deleteView}
      />
      <LeadColumnsChooser columns={page.columns} onChange={(columns) => void page.saveColumns(columns)} />
      {canCrm("deleteLeads") ? (
        <Button type="button" size="sm" variant="ghost" className="h-8 text-xs text-muted-foreground" onClick={onShowDeleted}>
          <Trash2 aria-hidden="true" />
          Deleted
        </Button>
      ) : null}
    </>
  );
}
