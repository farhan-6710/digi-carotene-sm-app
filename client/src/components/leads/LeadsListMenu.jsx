import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Bookmark, BookmarkPlus, Columns3, Download, Ellipsis, Trash2, Upload } from "lucide-react";

import { LeadColumnsSheet } from "@/components/leads/LeadColumnsSheet";
import { LeadImportSheet } from "@/components/leads/LeadImportSheet";
import { LeadSavedViewsSheet } from "@/components/leads/LeadSavedViewsSheet";
import { SaveLeadViewDialog } from "@/components/leads/SaveLeadViewDialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useExportLeads } from "@/hooks/crm/useExportLeads";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { countLeads } from "@/utils/crm/leadListFormatUtils";

// "More" above the list: the saved views, the columns, import, export and the deleted leads.
// list: what useLeadListFilters gives. leads: all of them. matchingLeads: those that match the filters
export function LeadsListMenu({ list, columns, leads, matchingLeads, isLoading }) {
  const { canCrm } = usePermissions();
  const exportMutation = useExportLeads();
  // What is open: "views", "saveView", "columns", "import" or null
  const [openPart, setOpenPart] = useState(null);
  const close = () => setOpenPart(null);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="outline" size="sm" aria-label="More" disabled={isLoading}>
            <Ellipsis aria-hidden="true" />
            <span className="hidden sm:inline">More</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56">
          <DropdownMenuItem onSelect={() => setOpenPart("views")}>
            <Bookmark aria-hidden="true" /> Saved views
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setOpenPart("saveView")}>
            <BookmarkPlus aria-hidden="true" /> Save this view
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setOpenPart("columns")}>
            <Columns3 aria-hidden="true" /> Choose columns
          </DropdownMenuItem>
          {canCrm("importExportLeads") ? (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => setOpenPart("import")}>
                <Upload aria-hidden="true" /> Import leads
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={exportMutation.isPending || matchingLeads.length === 0}
                onSelect={() => exportMutation.mutate(matchingLeads)}
              >
                <Download aria-hidden="true" /> Export {countLeads(matchingLeads.length)}
              </DropdownMenuItem>
            </>
          ) : null}
          {canCrm("deleteLeads") ? (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => list.setShowDeleted(true)}>
                <Trash2 aria-hidden="true" /> Deleted leads
              </DropdownMenuItem>
            </>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>

      <AnimatePresence>
        {openPart === "views" ? <LeadSavedViewsSheet onApply={list.applyView} onClose={close} /> : null}
      </AnimatePresence>
      <SaveLeadViewDialog
        query={list.currentViewQuery}
        open={openPart === "saveView"}
        onOpenChange={close}
      />
      <AnimatePresence>
        {openPart === "columns" ? <LeadColumnsSheet key="columns" columns={columns} onClose={close} /> : null}
        {openPart === "import" ? <LeadImportSheet key="import" existingLeads={leads} onClose={close} /> : null}
      </AnimatePresence>
    </>
  );
}
