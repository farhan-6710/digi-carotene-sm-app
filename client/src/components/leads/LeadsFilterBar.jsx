import { X } from "lucide-react";

import { LeadSortControl } from "@/components/leads/LeadSortControl";
import { FilterMenu } from "@/components/shared/FilterMenu";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { Button } from "@/components/ui/button";
import {
  LEAD_DATE_PRESET_LABELS,
  LEAD_DATE_PRESETS,
  LEAD_FOLLOW_UP_FILTER_OPTIONS,
  LEAD_FOLLOW_UP_FILTER_TEXT,
  LEAD_NO_SOURCE,
  OWNER_ME,
} from "@/constants/crm/leadList";
import { useAuth } from "@/hooks/auth/useAuth";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { useCrmMembers } from "@/hooks/crm/useCrmMembers";
import { formatLeadDateFilter } from "@/utils/crm/leadDateRange";
import { countActiveLeadFilters } from "@/utils/crm/leadListParams";

const DATE_OPTIONS = LEAD_DATE_PRESETS.map((preset) => ({ value: preset, label: LEAD_DATE_PRESET_LABELS[preset] }));
const FOLLOW_UP_OPTIONS = LEAD_FOLLOW_UP_FILTER_OPTIONS.map((option) => ({
  value: option,
  label: LEAD_FOLLOW_UP_FILTER_TEXT[option],
}));

// The search, the filters and the order of the list and the board
export function LeadsFilterBar({ filters, onChange, onClear }) {
  const { teamMemberId } = useAuth();
  const { stages, picklistOptions } = useCrmConfig();
  const members = useCrmMembers();
  const activeCount = countActiveLeadFilters(filters);

  // "Me" comes first, so leave the user's own name out
  const others = members.ownerOptions.filter((option) => option.value !== teamMemberId);
  const ownerOptions = [{ value: OWNER_ME, label: "Me" }, ...others];
  // The exact dates of a link from the sales report are one more choice
  const createdOptions = LEAD_DATE_PRESETS.includes(filters.created)
    ? DATE_OPTIONS
    : [...DATE_OPTIONS, { value: filters.created, label: formatLeadDateFilter(filters.created) }];
  const options = (type) => picklistOptions(type).map((item) => ({ value: item.key, label: item.label }));

  return (
    <TableFilters
      activeCount={activeCount}
      search={<TableSearchInput value={filters.q} onChange={(q) => onChange({ q })} placeholder="Search leads" />}
    >
      <FilterMenu
        label="Stage"
        options={stages.map((stage) => ({ value: stage.key, label: stage.label }))}
        value={filters.stages}
        onChange={(value) => onChange({ stages: value })}
      />
      <FilterMenu
        label="Owner"
        options={ownerOptions}
        value={filters.owners}
        onChange={(owners) => onChange({ owners })}
        disabled={members.isLoading}
      />
      <FilterSelect
        label="Follow-up"
        value={filters.followUp}
        options={FOLLOW_UP_OPTIONS}
        isActive={filters.followUp !== "all"}
        onChange={(followUp) => onChange({ followUp })}
      />
      <FilterMenu
        label="Source"
        options={[...options("source"), { value: LEAD_NO_SOURCE, label: "No source" }]}
        value={filters.sources}
        onChange={(sources) => onChange({ sources })}
      />
      <FilterMenu label="Industry" options={options("industry")} value={filters.industries} onChange={(industries) => onChange({ industries })} />
      <FilterMenu label="Service" options={options("service")} value={filters.services} onChange={(services) => onChange({ services })} />
      <FilterSelect
        label="Created"
        value={filters.created}
        options={createdOptions}
        isActive={filters.created !== "all"}
        onChange={(created) => onChange({ created })}
      />
      <LeadSortControl filters={filters} onChange={onChange} />

      {/* Set by a link or a view, so it can only be taken away here */}
      {filters.moved !== "all" ? (
        <Button type="button" variant="outline" size="sm" className="border-primary" onClick={() => onChange({ moved: "all" })}>
          Stage changed: {formatLeadDateFilter(filters.moved)}
          <X aria-hidden="true" />
        </Button>
      ) : null}
      {activeCount > 0 || filters.q ? (
        <Button type="button" variant="ghost" size="sm" onClick={onClear}>
          Clear all
        </Button>
      ) : null}
    </TableFilters>
  );
}
