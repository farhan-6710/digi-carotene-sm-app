import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { LeadMergeFieldRows } from "@/components/leads/LeadMergeFieldRows";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { Button } from "@/components/ui/button";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { SAVE_FORM } from "@/constants/shared/mutationKeys";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchLeads, mergeLeads } from "@/services/crm/leadsService";
import { buildMergeFields, findMergeableLeads } from "@/utils/crm/leadMergeUtils";
import { showToast } from "@/utils/shared/showToast";

// The search, the choices and the buttons inside LeadMergeDialog
export function LeadMergeForm({ lead, onClose }) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [other, setOther] = useState(null);
  const [picked, setPicked] = useState({});

  // Fetch the leads to search in using the leads API
  const leadsQuery = useQuery({ queryKey: QUERY_KEYS.LEADS_LIST, queryFn: fetchLeads });
  const matches = findMergeableLeads(leadsQuery.data ?? [], lead.id, search);

  // Merge the other lead into this one. The server deletes the other one
  const mergeMutation = useMutation({
    mutationKey: SAVE_FORM,
    mutationFn: () =>
      mergeLeads({ survivor_id: lead.id, other_id: other.id, fields: buildMergeFields(lead, other, picked) }),
    onSuccess: () => {
      showToast("success", `Merged ${other.name} into ${lead.name}.`);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEADS });
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = mergeMutation.isPending;

  return (
    <>
      <DialogHeader>
        <DialogTitle>Merge with…</DialogTitle>
        <DialogDescription>
          The other lead is removed and its notes, calls and history move here.
        </DialogDescription>
      </DialogHeader>
      <Input
        value={search}
        onChange={(event) => {
          setOther(null);
          setSearch(event.target.value);
        }}
        placeholder="Search by name or company"
        aria-label="Find a lead to merge"
        disabled={isSaving}
      />
      {leadsQuery.isPending ? <RowsSkeleton rows={2} /> : null}
      {leadsQuery.isLoadingError ? (
        <ErrorBanner message={leadsQuery.error.message} onRetry={() => void leadsQuery.refetch()} />
      ) : null}
      <ul className="max-h-40 space-y-1 overflow-y-auto">
        {matches.map((match) => (
          <li key={match.id}>
            <button
              type="button"
              className="w-full rounded-md px-3 py-2 text-left text-sm hover:bg-muted"
              disabled={isSaving}
              onClick={() => setOther(match)}
            >
              {match.name}
              {match.company ? ` · ${match.company}` : ""}
              {other?.id === match.id ? " · selected" : ""}
            </button>
          </li>
        ))}
      </ul>
      {other ? (
        <LeadMergeFieldRows
          lead={lead}
          other={other}
          picked={picked}
          onPick={(field, value) => setPicked({ ...picked, [field]: value })}
        />
      ) : null}
      <DialogFooter>
        <Button type="button" variant="outline" disabled={isSaving} onClick={onClose}>
          Cancel
        </Button>
        <Button type="button" disabled={!other || isSaving} onClick={() => mergeMutation.mutate()}>
          {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
          Merge
        </Button>
      </DialogFooter>
    </>
  );
}
