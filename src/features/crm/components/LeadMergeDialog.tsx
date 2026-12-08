import { LeadMergeFieldRows } from "@/features/crm/components/LeadMergeFieldRows";
import { RowsSkeleton } from "@/shared/components/skeletons/RowsSkeleton";
import { useLeadMerge } from "@/features/crm/hooks/useLeadMerge";
import type { LeadMergeDialogProps } from "@/features/crm/types/dialogComponents";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { Input } from "@/shared/ui/input";

/** Pick another lead and choose which value wins for each field (E5-S6). */
export function LeadMergeDialog(props: LeadMergeDialogProps) {
  const { lead, open, onOpenChange } = props;
  const { search, other, setOther, picked, pick, isSaving, save } = useLeadMerge(props);

  return (
    <Dialog open={open} onOpenChange={(next) => !isSaving && onOpenChange(next)}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Merge with…</DialogTitle>
          <DialogDescription>
            The other lead is removed and its notes, calls and history move here.
          </DialogDescription>
        </DialogHeader>
        <Input
          value={search.query}
          onChange={(event) => {
            setOther(null);
            search.setQuery(event.target.value);
          }}
          placeholder="Search by name or company"
          aria-label="Find a lead to merge"
        />
        {search.isLoading ? <RowsSkeleton rows={2} /> : null}
        <ul className="max-h-40 space-y-1 overflow-y-auto">
          {search.matches.map((match) => (
            <li key={match.id}>
              <button
                type="button"
                className="w-full rounded-md px-3 py-2 text-left text-sm hover:bg-muted"
                onClick={() => setOther(match)}
              >
                {match.name}
                {match.company ? ` · ${match.company}` : ""}
                {other?.id === match.id ? " · selected" : ""}
              </button>
            </li>
          ))}
        </ul>
        {other ? <LeadMergeFieldRows lead={lead} other={other} picked={picked} onPick={pick} /> : null}
        <DialogFooter>
          <Button type="button" variant="outline" disabled={isSaving} onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" disabled={!other || isSaving} onClick={() => void save()}>
            Merge
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
