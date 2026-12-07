import { useEffect, useMemo, useRef } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { OWNER_ME } from "@/features/crm/constants/leadList";
import { useCrmMembers } from "@/features/crm/hooks/useCrmMembers";
import { useLeadListFilters } from "@/features/crm/hooks/useLeadListFilters";
import { useLeadListPreferences } from "@/features/crm/hooks/useLeadListPreferences";
import { useLeadSelection } from "@/features/crm/hooks/useLeadSelection";
import { useLeadsQuery } from "@/features/crm/hooks/useLeadsQuery";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { Lead } from "@/features/crm/types/types";
import type { LeadsViewMode } from "@/features/crm/types/settingsTypes";
import { filterLeads } from "@/features/crm/utils/leadListFilterUtils";
import { countActiveLeadFilters } from "@/features/crm/utils/leadListParams";
import { sortLeads } from "@/features/crm/utils/leadListSortUtils";
import { canLeaveStage } from "@/features/crm/utils/leadStageUtils";
import { DIRECTORY_PAGE_SIZE } from "@/shared/constants/directoryPagination";
import { useDirectoryPagination } from "@/shared/hooks/useDirectoryPagination";
import { usePermissions } from "@/shared/hooks/usePermissions";

/** Data, URL filters, view mode, list paging and selection for the leads page. */
export function useLeadsManagement() {
  const { teamMemberId } = useAuth();
  const { canCrm } = usePermissions();
  const { stages } = useCrmConfig();
  const url = useLeadListFilters();
  const prefs = useLeadListPreferences();
  const members = useCrmMembers();
  const showDeleted = url.showDeleted && canCrm("deleteLeads");
  const query = useLeadsQuery(showDeleted);

  const restoredView = useRef(false);
  useEffect(() => {
    if (restoredView.current || prefs.isLoading) return;
    restoredView.current = true;
    if (!url.hasViewParam && prefs.savedView === "board") url.setView("board");
  }, [prefs.isLoading, prefs.savedView, url]);

  const stageOrder = useMemo(() => stages.map((stage) => stage.key), [stages]);
  const filtered = useMemo(
    () => sortLeads(filterLeads(query.leads, url.filters, teamMemberId), url.filters.sort, url.filters.dir, stageOrder),
    [query.leads, url.filters, teamMemberId, stageOrder],
  );
  const filterKey = JSON.stringify(url.filters);
  const pagination = useDirectoryPagination({
    total: filtered.length,
    resetKey: filterKey,
    pageSize: DIRECTORY_PAGE_SIZE,
  });
  const pageLeads = useMemo(
    () => filtered.slice(pagination.start, pagination.end),
    [filtered, pagination.start, pagination.end],
  );
  const matchingIds = useMemo(() => filtered.map((lead) => lead.id), [filtered]);
  const pageIds = useMemo(() => pageLeads.map((lead) => lead.id), [pageLeads]);
  const selection = useLeadSelection(matchingIds, pageIds);
  const selectedLeads = useMemo(
    () => filtered.filter((lead) => selection.selectedSet.has(lead.id)),
    [filtered, selection.selectedSet],
  );

  const ownerOptions = useMemo(
    () => [
      { value: OWNER_ME, label: "Me" },
      ...members.ownerOptions.filter((option) => option.value !== teamMemberId),
    ],
    [members.ownerOptions, teamMemberId],
  );
  const activeCount = countActiveLeadFilters(url.filters);
  const canEditLead = (lead: Lead) => canCrm("viewAllLeads") || lead.owner_id === teamMemberId;

  return {
    ...url,
    setView: (view: LeadsViewMode) => {
      url.setView(view);
      void prefs.saveView(view);
    },
    showDeleted,
    query,
    columns: prefs.columns,
    saveColumns: prefs.saveColumns,
    members,
    ownerOptions,
    activeCount,
    filtered,
    pageLeads,
    pagination: {
      page: pagination.page,
      pageCount: pagination.pageCount,
      setPage: pagination.setPage,
      showPagination: pagination.showPagination,
    },
    selection,
    selectedLeads,
    canEditLead,
    canDrag: (lead: Lead) => canEditLead(lead) && canLeaveStage(lead),
    emptyMessage: showDeleted
      ? "No deleted leads. Deleted leads can be restored here for 30 days."
      : activeCount > 0 || url.filters.q
        ? "No leads match these filters. Clear filters to see all leads."
        : 'No leads yet. Click "Add lead" or import a CSV to get started.',
  };
}
