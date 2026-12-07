import { ArrowDownWideNarrow, ArrowUpNarrowWide } from "lucide-react";

import { LeadFilterSelect } from "@/features/crm/components/LeadFilterSelect";
import { LEAD_SORT_DEFAULT_DIR, LEAD_SORT_KEYS, LEAD_SORT_TEXT } from "@/features/crm/constants/leadList";
import type { LeadSortControlProps } from "@/features/crm/types/listComponents";
import { Button } from "@/shared/ui/button";

/** Sort field (resets direction to that field's default) and an asc / desc toggle. */
export function LeadSortControl({ filters, onChange }: LeadSortControlProps) {
  const ascending = filters.dir === "asc";
  return (
    <div className="flex items-center gap-1">
      <LeadFilterSelect
        label="Sort by"
        value={filters.sort}
        options={LEAD_SORT_KEYS}
        optionLabel={(key) => `Sort: ${LEAD_SORT_TEXT[key]}`}
        onChange={(sort) => onChange({ sort, dir: LEAD_SORT_DEFAULT_DIR[sort] })}
      />
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="size-9 rounded-full"
        aria-label={ascending ? "Ascending — switch to descending" : "Descending — switch to ascending"}
        onClick={() => onChange({ dir: ascending ? "desc" : "asc" })}
      >
        {ascending ? <ArrowUpNarrowWide className="size-4" /> : <ArrowDownWideNarrow className="size-4" />}
      </Button>
    </div>
  );
}
