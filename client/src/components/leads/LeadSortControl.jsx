import { ArrowDownWideNarrow, ArrowUpNarrowWide } from "lucide-react";

import { FilterSelect } from "@/components/shared/FilterSelect";
import { Button } from "@/components/ui/button";
import { LEAD_SORT_DEFAULT_DIR, LEAD_SORT_KEYS, LEAD_SORT_TEXT } from "@/constants/leads/leadList";

const SORT_OPTIONS = LEAD_SORT_KEYS.map((key) => ({ value: key, label: LEAD_SORT_TEXT[key] }));

// What the leads are sorted by, with a button that turns the order around
export function LeadSortControl({ filters, onChange }) {
  const isAscending = filters.dir === "asc";

  return (
    <div className="flex items-center gap-2 *:data-[slot=select-trigger]:max-w-none *:data-[slot=select-trigger]:flex-1">
      <FilterSelect
        label="Sort by"
        value={filters.sort}
        options={SORT_OPTIONS}
        onChange={(sort) => onChange({ sort, dir: LEAD_SORT_DEFAULT_DIR[sort] })}
      />
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        aria-label={isAscending ? "Smallest or oldest first. Turn around" : "Largest or newest first. Turn around"}
        title={isAscending ? "Smallest or oldest first" : "Largest or newest first"}
        onClick={() => onChange({ dir: isAscending ? "desc" : "asc" })}
      >
        {isAscending ? <ArrowUpNarrowWide /> : <ArrowDownWideNarrow />}
      </Button>
    </div>
  );
}
