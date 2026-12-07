import { useState } from "react";

import {
  LEAD_MERGE_FIELD_LABELS,
  LEAD_MERGE_FIELDS,
} from "@/features/crm/constants/leadMergeFields";
import { useLeadMergeSearch } from "@/features/crm/hooks/useLeadMergeSearch";
import type { Lead } from "@/features/crm/types/types";
import { mergeLeads } from "@/services/crm/leadActionsService";
import { Button } from "@/shared/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { Input } from "@/shared/ui/input";
import { showToast } from "@/shared/utils/showToast";

/** Pick another lead and choose which value wins for each field (E5-S6). */
export function LeadMergeDialog({
  lead,
  open,
  onOpenChange,
  onMerged,
}: {
  lead: Lead;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onMerged: () => Promise<void>;
}) {
  const search = useLeadMergeSearch(open, lead.id);
  const [other, setOther] = useState<Lead | null>(null);
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  const save = async () => {
    if (!other) return;
    const fields: Record<string, string | null> = {};
    for (const field of LEAD_MERGE_FIELDS) {
      const choice = picked[field] === "other" ? other[field] : lead[field];
      fields[field] = typeof choice === "string" ? choice : null;
    }
    if (other.phone_e164 && picked.phone === "other") fields.phone_e164 = other.phone_e164;
    setIsSaving(true);
    try {
      await mergeLeads(lead.id, other.id, fields);
      showToast("success", `Merged ${other.name} into ${lead.name}.`);
      setOther(null);
      onOpenChange(false);
      await onMerged();
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Merge failed.");
    } finally {
      setIsSaving(false);
    }
  };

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
        {other
          ? LEAD_MERGE_FIELDS.map((field) => (
              <label key={field} className="flex items-center justify-between gap-3 text-sm">
                <span>{LEAD_MERGE_FIELD_LABELS[field]}</span>
                <Select
                  value={picked[field] ?? "keep"}
                  onValueChange={(value) => setPicked((current) => ({ ...current, [field]: value }))}
                >
                  <SelectTrigger
                    className="h-9 w-56"
                    aria-label={`Keep ${LEAD_MERGE_FIELD_LABELS[field]} from`}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="z-[90]">
                    <SelectItem value="keep">{lead[field] || "Keep current (empty)"}</SelectItem>
                    <SelectItem value="other">{other[field] || "Other is empty"}</SelectItem>
                  </SelectContent>
                </Select>
              </label>
            ))
          : null}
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
