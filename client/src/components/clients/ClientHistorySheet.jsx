import { useQuery } from "@tanstack/react-query";

import { AuditLogRow } from "@/components/settings/AuditLogRow";
import { useAuditValueLookups } from "@/hooks/settings/useAuditValueLookups";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PagedList } from "@/components/shared/PagedList";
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
      <SheetContent>
        <SheetHeader>
          <SheetTitle>History</SheetTitle>
          <SheetDescription>
            Who changed the owner, lifecycle, retainer, phone or email.
          </SheetDescription>
        </SheetHeader>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6">
          {history.isPending ? <RowsSkeleton rows={3} /> : null}
          {history.isError ? (
            <div className="pt-4">
              <ErrorBanner message={history.error.message} onRetry={() => void history.refetch()} />
            </div>
          ) : null}
          {history.data?.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Nothing has changed yet.
            </p>
          ) : null}
          {history.data?.length > 0 ? (
            <PagedList
              rows={history.data}
              renderRow={(entry) => <AuditLogRow key={entry.id} entry={entry} lookups={lookups} />}
            />
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}
