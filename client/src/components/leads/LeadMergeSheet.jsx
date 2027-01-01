import { useId, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check } from "lucide-react";

import { LeadMergeFieldRows } from "@/components/leads/LeadMergeFieldRows";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { FormSheet } from "@/components/shared/FormSheet";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { SlidingTabIndicator } from "@/components/shared/SlidingTabIndicator";
import { Input } from "@/components/ui/input";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchLeads, mergeLeads } from "@/services/leads/leadsService";
import { buildMergeFields, findMergeableLeads } from "@/utils/leads/leadMerge";
import { showToast } from "@/utils/shared/showToast";

// Merges another lead into this one: find it, then pick which values stay. Show it only while it is open
export function LeadMergeSheet({ lead, onClose }) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [other, setOther] = useState(null);
  const indicatorId = useId();
  const [picked, setPicked] = useState({});

  // Fetch the leads to search in using the leads API
  const leadsQuery = useQuery({ queryKey: QUERY_KEYS.LEADS_LIST, queryFn: fetchLeads });
  const matches = findMergeableLeads(leadsQuery.data ?? [], lead.id, search);

  // Merge the other lead into this one. The server deletes the other one
  const mergeMutation = useMutation({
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
    <FormSheet
      title="Merge with another lead"
      description={`The notes, calls and history of the other lead move to ${lead.name}. Then the other lead is deleted.`}
      hasUnsavedChanges={other !== null}
      isSaving={isSaving}
      canSave={other !== null}
      saveLabel="Merge"
      onSave={() => mergeMutation.mutate()}
      onClose={onClose}
    >
      <Input
        autoComplete="off"
        value={search}
        onChange={(event) => {
          setOther(null);
          setSearch(event.target.value);
        }}
        // Enter in the search must not merge: that deletes a lead
        onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
        placeholder="Search by name or company"
        aria-label="Find a lead to merge"
        disabled={isSaving}
      />
      {leadsQuery.isPending ? <RowsSkeleton rows={2} /> : null}
      {leadsQuery.isLoadingError ? (
        <ErrorBanner message={leadsQuery.error.message} onRetry={() => void leadsQuery.refetch()} />
      ) : null}
      {leadsQuery.isSuccess && matches.length === 0 ? (
        <p className="text-muted-foreground">No lead with this name or company.</p>
      ) : null}
      <ul className="max-h-60 divide-y overflow-y-auto rounded-xl border empty:hidden">
        {matches.map((match) => (
          <li key={match.id}>
            <button
              type="button"
              aria-pressed={other?.id === match.id}
              className="relative isolate flex min-h-11 w-full items-center gap-2 px-4 py-2 text-left hover:bg-muted aria-pressed:font-semibold"
              disabled={isSaving}
              onClick={() => setOther(match)}
            >
              {other?.id === match.id ? <SlidingTabIndicator id={indicatorId} radius={0} className="bg-chosen" /> : null}
              <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                {match.name}
                {match.company ? ` · ${match.company}` : ""}
              </span>
              {other?.id === match.id ? <Check className="size-4 shrink-0 text-primary" aria-hidden="true" /> : null}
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
    </FormSheet>
  );
}
