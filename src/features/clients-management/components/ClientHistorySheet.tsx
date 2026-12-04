import { useClientAuditHistory } from "@/features/clients-management/hooks/useClientAuditHistory";
import type { ClientHistorySheetProps } from "@/features/clients-management/types/components";
import { AuditLogRow } from "@/features/settings/components/audit/AuditLogRow";
import { useAuditValueLookups } from "@/features/settings/hooks/useAuditValueLookups";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { TableLoadingState } from "@/shared/components/LoadingSpinner";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/shared/ui/sheet";

/** ⋯ → History drawer on the client page (E7-S3). */
export function ClientHistorySheet({ clientId, open, onOpenChange }: ClientHistorySheetProps) {
  const history = useClientAuditHistory(clientId, open);
  const { lookups } = useAuditValueLookups();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b border-border pr-12">
          <SheetTitle>History</SheetTitle>
          <SheetDescription>
            Changes to owner, lifecycle, retainer, phone and email. Times in IST.
          </SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-4 pb-6">
          {history.isLoading ? <TableLoadingState minHeight={160} /> : null}
          {!history.isLoading && history.error ? (
            <div className="pt-4">
              <ErrorBanner message={history.error} onRetry={() => void history.reload()} />
            </div>
          ) : null}
          {!history.isLoading && !history.error && history.entries.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No recorded changes yet. Edits to account fields will show up here.
            </p>
          ) : null}
          {!history.isLoading && !history.error && history.entries.length > 0 ? (
            <ul className="divide-y divide-border">
              {history.entries.map((entry) => (
                <AuditLogRow key={entry.id} entry={entry} lookups={lookups} />
              ))}
            </ul>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}
