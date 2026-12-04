import { ArrowDownWideNarrow, ArrowUpNarrowWide, X } from "lucide-react";

import { LeadFilterMenu } from "@/features/crm/components/LeadFilterMenu";
import {
  LEAD_DATE_PRESET_LABELS,
  LEAD_DATE_PRESETS,
  LEAD_FOLLOW_UP_FILTER_OPTIONS,
  LEAD_FOLLOW_UP_FILTER_TEXT,
  LEAD_SORT_DEFAULT_DIR,
  LEAD_SORT_KEYS,
  LEAD_SORT_TEXT,
} from "@/features/crm/constants/leadList";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { LeadsFilterBarProps } from "@/features/crm/types/components";
import type { CrmPicklistType, LeadStage } from "@/features/crm/types/types";
import { ListingFiltersChrome } from "@/shared/components/ListingFiltersChrome";
import { ListingSearchInput } from "@/shared/components/ListingSearchInput";
import { Button } from "@/shared/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";

const TRIGGER = "h-9 w-auto min-w-36 rounded-full";

export function LeadsFilterBar({
  filters,
  onChange,
  onClear,
  ownerOptions,
  activeCount,
  trailing,
}: LeadsFilterBarProps) {
  const { stages, picklistOptions } = useCrmConfig();
  const options = (type: CrmPicklistType) =>
    picklistOptions(type).map((item) => ({ value: item.key, label: item.label }));

  return (
    <div className="flex w-full min-w-0 flex-col gap-2 md:flex-row md:flex-wrap md:items-center">
    <ListingFiltersChrome
      title="Lead filters"
      activeCount={activeCount}
      filterCount={9}
      className="w-auto flex-wrap"
      search={
        <ListingSearchInput value={filters.q} onChange={(q) => onChange({ q })} placeholder="Search leads" />
      }
    >
      <LeadFilterMenu
        label="Stage"
        options={stages.map((stage) => ({ value: stage.key, label: stage.label }))}
        value={filters.stages}
        onChange={(value) => onChange({ stages: value as LeadStage[] })}
      />
      <LeadFilterMenu label="Owner" options={ownerOptions} value={filters.owners} onChange={(owners) => onChange({ owners })} />
      <LeadFilterMenu label="Source" options={options("source")} value={filters.sources} onChange={(sources) => onChange({ sources })} />
      <LeadFilterMenu label="Industry" options={options("industry")} value={filters.industries} onChange={(industries) => onChange({ industries })} />
      <LeadFilterMenu label="Service" options={options("service")} value={filters.services} onChange={(services) => onChange({ services })} />

      <Select value={filters.created} onValueChange={(value) => onChange({ created: value as typeof filters.created })}>
        <SelectTrigger className={TRIGGER} aria-label="Created">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {LEAD_DATE_PRESETS.map((preset) => (
            <SelectItem key={preset} value={preset}>
              Created: {LEAD_DATE_PRESET_LABELS[preset]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={filters.followUp} onValueChange={(value) => onChange({ followUp: value as typeof filters.followUp })}>
        <SelectTrigger className={TRIGGER} aria-label="Follow-up">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {LEAD_FOLLOW_UP_FILTER_OPTIONS.map((option) => (
            <SelectItem key={option} value={option}>
              {LEAD_FOLLOW_UP_FILTER_TEXT[option]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="flex items-center gap-1">
        <Select
          value={filters.sort}
          onValueChange={(value) => {
            const sort = value as typeof filters.sort;
            onChange({ sort, dir: LEAD_SORT_DEFAULT_DIR[sort] });
          }}
        >
          <SelectTrigger className={TRIGGER} aria-label="Sort by">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {LEAD_SORT_KEYS.map((key) => (
              <SelectItem key={key} value={key}>
                Sort: {LEAD_SORT_TEXT[key]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-9 rounded-full"
          aria-label={filters.dir === "asc" ? "Ascending — switch to descending" : "Descending — switch to ascending"}
          onClick={() => onChange({ dir: filters.dir === "asc" ? "desc" : "asc" })}
        >
          {filters.dir === "asc" ? <ArrowUpNarrowWide className="size-4" /> : <ArrowDownWideNarrow className="size-4" />}
        </Button>
      </div>

      {filters.moved !== "all" ? (
        <Button type="button" variant="outline" size="sm" className="h-9 rounded-full border-primary text-primary" onClick={() => onChange({ moved: "all" })}>
          Stage changed: {LEAD_DATE_PRESET_LABELS[filters.moved]}
          <X className="size-3.5" aria-hidden="true" />
        </Button>
      ) : null}

      {activeCount > 0 || filters.q ? (
        <Button type="button" variant="ghost" size="sm" className="h-9 rounded-full" onClick={onClear}>
          Clear all
        </Button>
      ) : null}
    </ListingFiltersChrome>
    {trailing ? <div className="flex flex-wrap items-center gap-2">{trailing}</div> : null}
    </div>
  );
}
