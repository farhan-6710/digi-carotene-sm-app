import { AuditLogRow } from "@/components/settings/AuditLogRow";
import { useAuditValueLookups } from "@/hooks/settings/useAuditValueLookups";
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
        <ul className="min-h-0 flex-1 divide-y overflow-y-auto px-5">
          {entries.length === 0 ? (
            <li className="py-8 text-center text-muted-foreground">No changes yet.</li>
          ) : (
            entries.map((entry) => <AuditLogRow key={entry.id} entry={entry} lookups={lookups} />)
          )}
        </ul>
      </SheetContent>
    </Sheet>
  );
}
