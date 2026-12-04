import { AuditLogRow } from "@/features/settings/components/audit/AuditLogRow";
import { useAuditValueLookups } from "@/features/settings/hooks/useAuditValueLookups";
import type { AuditLogEntry } from "@/features/crm/types/types";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/shared/ui/sheet";

/** ⋯ → History on a lead (E7-S3). Rows come from the detail query. */
export function LeadHistorySheet({
  open,
  onOpenChange,
  entries,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entries: AuditLogEntry[];
}) {
  const { lookups } = useAuditValueLookups();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b border-border pr-12">
          <SheetTitle>History</SheetTitle>
          <SheetDescription>Who changed this lead, and when (IST).</SheetDescription>
        </SheetHeader>
        <ul className="flex-1 divide-y divide-border overflow-y-auto px-4">
          {entries.length === 0 ? (
            <li className="py-8 text-center text-sm text-muted-foreground">No recorded changes yet.</li>
          ) : (
            entries.map((entry) => <AuditLogRow key={entry.id} entry={entry} lookups={lookups} />)
          )}
        </ul>
      </SheetContent>
    </Sheet>
  );
}
