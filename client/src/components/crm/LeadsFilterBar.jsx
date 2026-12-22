import { X } from "lucide-react";

import { FilterMenu } from "@/components/shared/FilterMenu";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { LeadSortControl } from "@/components/crm/LeadSortControl";
import {
  LEAD_DATE_PRESET_LABELS,
  LEAD_DATE_PRESETS,
  LEAD_FOLLOW_UP_FILTER_OPTIONS,
  LEAD_FOLLOW_UP_FILTER_TEXT,
  OWNER_ME,
} from "@/constants/crm/leadList";
import { useAuth } from "@/hooks/auth/useAuth";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { useCrmMembers } from "@/hooks/crm/useCrmMembers";
import { countActiveLeadFilters } from "@/utils/crm/leadListParams";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { Button } from "@/components/ui/button";

// The search and the filters of the list and the board. The list shows the sorting elsewhere
export function LeadsFilterBar({ filters, onChange, onClear, showSort = true }) {
  const { teamMemberId } = useAuth();
  const { stages, picklistOptions, isLoading: isConfigLoading } = useCrmConfig();
  const members = useCrmMembers();
  const activeCount = countActiveLeadFilters(filters);

  // "Me" comes first, so leave the user's own name out
  const others = members.ownerOptions.filter((option) => option.value !== teamMemberId);
  const ownerOptions = [{ value: OWNER_ME, label: "Me" }, ...others];

  const options = (type) =>
    picklistOptions(type).map((item) => ({ value: item.key, label: item.label }));

  const bar = (
    <div className="flex w-full min-w-0 flex-col gap-2 md:flex-row md:flex-wrap md:items-center">
      <TableFilters
        title="Lead filters"
        activeCount={activeCount}
        filterCount={showSort ? 9 : 8}
        className="w-auto flex-wrap"
        search={
          <TableSearchInput value={filters.q} onChange={(q) => onChange({ q })} placeholder="Search leads" />
        }
      >
        <FilterMenu
          label="Stage"
          options={stages.map((stage) => ({ value: stage.key, label: stage.label }))}
          value={filters.stages}
          onChange={(value) => onChange({ stages: value })}
        />
        <FilterMenu label="Owner" options={ownerOptions} value={filters.owners} onChange={(owners) => onChange({ owners })} />
        <FilterMenu label="Source" options={options("source")} value={filters.sources} onChange={(sources) => onChange({ sources })} />
        <FilterMenu label="Industry" options={options("industry")} value={filters.industries} onChange={(industries) => onChange({ industries })} />
        <FilterMenu label="Service" options={options("service")} value={filters.services} onChange={(services) => onChange({ services })} />

        <FilterSelect
          label="Created"
          value={filters.created}
          options={LEAD_DATE_PRESETS}
          optionLabel={(preset) => `Created: ${LEAD_DATE_PRESET_LABELS[preset]}`}
          onChange={(created) => onChange({ created })}
        />
        <FilterSelect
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
      </TableFilters>
    </div>
  );

  // Dropdown options (owners, picklists) are still loading.
  return members.isLoading || isConfigLoading ? <LoadingSkeleton>{bar}</LoadingSkeleton> : bar;
}
