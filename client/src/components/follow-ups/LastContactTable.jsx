import { useState } from "react";

import { LeadNextFollowUp } from "@/components/leads/LeadNextFollowUp";
import { LeadStageLabel } from "@/components/leads/LeadStageLabel";
import { DataTable } from "@/components/shared/DataTable";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { EmptyCell } from "@/components/shared/EmptyCell";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { FOLLOW_UPS_SHOW_PARAM, LAST_CONTACT_SHOW_OPTIONS, LAST_CONTACT_TABLE } from "@/constants/follow-ups/followUps";
import { buildLeadDetailPath } from "@/constants/routes/crmRoutes";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { cn } from "@/lib/utils";
import { byLastContact, goingCold } from "@/utils/follow-ups/followUps";
import { formatIstDateTime } from "@/utils/leads/leadFormats";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

const SHOW_VALUES = LAST_CONTACT_SHOW_OPTIONS.map((option) => option.value);

// What the empty table shows, for each choice of "Show"
const EMPTY_TEXTS = {
  latest: { picture: "no-follow-ups", message: "Nothing logged yet. Log a call on a lead first." },
  cold: { picture: "all-caught-up", message: "No open lead has gone quiet." },
};

// The leads by when something was last logged: the latest first, or only those that go cold.
// leads: those of the chosen person, undefined until they are loaded
export function LastContactTable({ leads }) {
  const { settings } = useCrmSettings();
  const [show, setShow] = useUrlParam(FOLLOW_UPS_SHOW_PARAM, "latest", SHOW_VALUES);
  const [search, setSearch] = useState("");
  const { gridClass, columns } = LAST_CONTACT_TABLE;

  const isCold = show === "cold";
  const ordered = isCold ? goingCold(leads ?? [], settings.cold_after_days) : byLastContact(leads ?? []);
  const shownLeads = ordered.filter((lead) => matchesTableSearch(search, [lead.name, lead.company, lead.phone]));

  return (
    <DataTable
      title={isCold ? "Leads going cold" : "Leads by last contact"}
      description={
        isCold ? `No contact for ${settings.cold_after_days} days. The longest without contact come first.` : "The latest contact comes first."
      }
      count={leads ? shownLeads.length : undefined}
      actions={
        <TableFilters
          activeCount={isCold ? 1 : 0}
          search={<TableSearchInput value={search} onChange={setSearch} placeholder="Search leads" />}
        >
          <FilterSelect label="Show" value={show} options={LAST_CONTACT_SHOW_OPTIONS} onChange={setShow} isActive={isCold} />
        </TableFilters>
      }
      gridClass={gridClass}
      columns={columns}
      isLoading={!leads}
      isEmpty={shownLeads.length === 0}
      emptyPicture={search ? "nothing-found" : EMPTY_TEXTS[show].picture}
      emptyMessage={search ? "No leads match this search." : EMPTY_TEXTS[show].message}
    >
      {shownLeads.map((lead) => (
        <DataTableRow
          key={lead.id}
          to={buildLeadDetailPath(lead.id)}
          className={cn("grid items-center gap-4 px-4 py-3 sm:px-5", gridClass)}
        >
          <div>
            <span className="block font-semibold [overflow-wrap:anywhere]">{lead.name}</span>
            {lead.company ? <span className="block text-xs font-normal text-muted-foreground">{lead.company}</span> : null}
          </div>
          <div>
            <LeadStageLabel stage={lead.stage} />
          </div>
          <div>{formatIstDateTime(lead.last_activity_at) || "Never"}</div>
          <div>
            <LeadNextFollowUp lead={lead} />
          </div>
          <div>{lead.owner?.member_name ?? <EmptyCell />}</div>
        </DataTableRow>
      ))}
    </DataTable>
  );
}
