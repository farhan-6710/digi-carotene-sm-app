import { X } from "lucide-react";

import { LeadFilterMenu } from "@/features/crm/components/LeadFilterMenu";
import { LeadFilterSelect } from "@/features/crm/components/LeadFilterSelect";
import { LeadSortControl } from "@/features/crm/components/LeadSortControl";
import {
  LEAD_DATE_PRESET_LABELS,
  LEAD_DATE_PRESETS,
  LEAD_FOLLOW_UP_FILTER_OPTIONS,
  LEAD_FOLLOW_UP_FILTER_TEXT,
} from "@/features/crm/constants/leadList";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { LeadsFilterBarProps } from "@/features/crm/types/listComponents";
import type { CrmPicklistType } from "@/features/crm/types/settingsTypes";
import type { LeadStage } from "@/features/crm/types/types";
import { ListingFiltersChrome } from "@/shared/components/ListingFiltersChrome";
import { ListingSearchInput } from "@/shared/components/ListingSearchInput";
import { Phantom } from "@/shared/components/Phantom";
import { Button } from "@/shared/ui/button";

export function LeadsFilterBar({
  filters,
  onChange,
  onClear,
  ownerOptions,
  activeCount,
  trailing,
  showSort = true,
  isLoading = false,
}: LeadsFilterBarProps) {
  const { stages, picklistOptions, isLoading: isConfigLoading } = useCrmConfig();
  const options = (type: CrmPicklistType) =>
    picklistOptions(type).map((item) => ({ value: item.key, label: item.label }));

  const bar = (
    <div className="flex w-full min-w-0 flex-col gap-2 md:flex-row md:flex-wrap md:items-center">
      <ListingFiltersChrome
        title="Lead filters"
        activeCount={activeCount}
        filterCount={showSort ? 9 : 8}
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

        <LeadFilterSelect
          label="Created"
          value={filters.created}
          options={LEAD_DATE_PRESETS}
          optionLabel={(preset) => `Created: ${LEAD_DATE_PRESET_LABELS[preset]}`}
          onChange={(created) => onChange({ created })}
        />
        <LeadFilterSelect
          label="Follow-up"
          value={filters.followUp}
          options={LEAD_FOLLOW_UP_FILTER_OPTIONS}
          optionLabel={(option) => LEAD_FOLLOW_UP_FILTER_TEXT[option]}
          onChange={(followUp) => onChange({ followUp })}
        />
        {showSort ? <LeadSortControl filters={filters} onChange={onChange} /> : null}

        {filters.moved !== "all" ? (
          <Button type="button" variant="outline" size="sm" className="h-8 rounded-lg border-primary text-xs text-primary" onClick={() => onChange({ moved: "all" })}>
            Stage changed: {LEAD_DATE_PRESET_LABELS[filters.moved]}
            <X className="size-3.5" aria-hidden="true" />
          </Button>
        ) : null}

        {activeCount > 0 || filters.q ? (
          <Button type="button" variant="ghost" size="sm" className="h-8 text-xs" onClick={onClear}>
            Clear all
          </Button>
        ) : null}
      </ListingFiltersChrome>
      {trailing ? <div className="flex flex-wrap items-center gap-2">{trailing}</div> : null}
    </div>
  );

  // Dropdown options (owners, picklists) are still loading.
  return isLoading || isConfigLoading ? <Phantom>{bar}</Phantom> : bar;
}
