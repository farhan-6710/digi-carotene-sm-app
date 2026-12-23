import { AuditLogRow } from "@/components/settings/AuditLogRow";
import { useAuditValueLookups } from "@/hooks/settings/useAuditValueLookups";
import { DataTableEmpty } from "@/components/shared/DataTableEmpty";
import { PagedList } from "@/components/shared/PagedList";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

// Who changed what on a lead. Show it only while it is open
export function LeadHistorySheet({ entries, onClose }) {
  const lookups = useAuditValueLookups();

  return (
    <Sheet open onOpenChange={onClose}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>History</SheetTitle>
          <SheetDescription>Who changed this lead, and when (IST).</SheetDescription>
        </SheetHeader>
        <div className="min-h-0 flex-1 overflow-y-auto px-5">
          {entries.length === 0 ? (
            <DataTableEmpty picture="no-history" message="No changes yet." />
          ) : (
            <PagedList
              rows={entries}
              renderRow={(entry) => <AuditLogRow key={entry.id} entry={entry} lookups={lookups} />}
            />
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
