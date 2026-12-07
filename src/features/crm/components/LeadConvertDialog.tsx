import { LeadConvertFields } from "@/features/crm/components/LeadConvertFields";
import { useClientMatches } from "@/features/crm/hooks/useClientMatches";
import { useCrmMembers } from "@/features/crm/hooks/useCrmMembers";
import { useLeadConvert } from "@/features/crm/hooks/useLeadConvert";
import type { LeadConvertDialogProps } from "@/features/crm/types/dialogComponents";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";

/** Prefills a client from a won lead, with a duplicate-client guard (E3-S1). */
export function LeadConvertDialog({ lead, open, onOpenChange, onConverted }: LeadConvertDialogProps) {
  const { memberOptions } = useCrmMembers();
  const matches = useClientMatches(open, lead);
  const { values, onFieldChange, existingId, setExistingId, isSaving, save } = useLeadConvert({
    lead,
    onOpenChange,
    onConverted,
  });

  return (
    <Dialog open={open} onOpenChange={(next) => !isSaving && onOpenChange(next)}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Convert to client</DialogTitle>
          <DialogDescription>Creates the client from this won lead, in one step.</DialogDescription>
        </DialogHeader>
        {matches.length > 0 ? (
          <div className="space-y-2 rounded-lg border border-border p-3 text-sm">
            <p>A client with a similar name or contact already exists.</p>
            {matches.map((match) => (
              <Button
                key={match.id}
                type="button"
                size="sm"
                variant={existingId === match.id ? "secondary" : "outline"}
                onClick={() => setExistingId(existingId === match.id ? null : match.id)}
              >
                Link to {match.client_name}
              </Button>
            ))}
          </div>
        ) : null}
        <LeadConvertFields values={values} onFieldChange={onFieldChange} memberOptions={memberOptions} />
        <DialogFooter>
          <Button type="button" variant="outline" disabled={isSaving} onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button type="button" disabled={isSaving || !values.name.trim()} onClick={() => void save()}>
            {existingId ? "Link client" : "Create client"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
