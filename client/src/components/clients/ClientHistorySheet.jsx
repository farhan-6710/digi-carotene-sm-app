import { useQuery } from "@tanstack/react-query";

import { AuditLogRow } from "@/components/settings/AuditLogRow";
import { useAuditValueLookups } from "@/hooks/settings/useAuditValueLookups";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchClientHistory } from "@/services/clients/clientsService";

// The History panel of a client: who changed what, and when
export function ClientHistorySheet({ clientId, open, onOpenChange }) {
  // Fetch who changed what, each time the drawer opens
  const history = useQuery({
    queryKey: QUERY_KEYS.CLIENT_HISTORY(clientId),
    queryFn: () => fetchClientHistory(clientId),
    enabled: open,
  });
  const lookups = useAuditValueLookups();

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
          {history.isPending ? <RowsSkeleton rows={3} className="px-6" /> : null}
          {history.isError ? (
            <div className="pt-4">
              <ErrorBanner message={history.error.message} onRetry={() => void history.refetch()} />
            </div>
          ) : null}
          {history.data?.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No recorded changes yet. Edits to account fields will show up here.
            </p>
          ) : null}
          {history.data?.length > 0 ? (
            <ul className="divide-y divide-border">
              {history.data.map((entry) => (
                <AuditLogRow key={entry.id} entry={entry} lookups={lookups} />
              ))}
            </ul>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}
