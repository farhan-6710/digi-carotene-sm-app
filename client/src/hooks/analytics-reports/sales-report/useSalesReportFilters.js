import { useMemo } from "react";
import { useSearchParams } from "react-router";

import { SALES_FILTER_PARAM } from "@/constants/analytics-reports/sales-report/salesReport";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePermission } from "@/hooks/shared/usePermission";

function readList(params, key) {
  return (params.get(key) ?? "").split(",").filter(Boolean);
}

// The owner and source filters of the CRM overview, kept in the address.
// Who may only read their own leads always gets their own numbers, whatever the address says
export function useSalesReportFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { teamMemberId } = useAuth();
  const canViewTeam = usePermission().getScope("leads.read") === "all";

  // The numbers are counted from these, so they stay the same until the address changes
  const filters = useMemo(
    () => ({
      ownerIds: canViewTeam
        ? readList(searchParams, SALES_FILTER_PARAM.OWNER)
        : [teamMemberId ?? "none"],
      sources: readList(searchParams, SALES_FILTER_PARAM.SOURCE),
    }),
    [canViewTeam, searchParams, teamMemberId],
  );

  const setList = (key, values) =>
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (values.length) next.set(key, values.join(","));
        else next.delete(key);
        return next;
      },
      { replace: true },
    );

  return {
    filters,
    canViewTeam,
    setOwnerIds: (ids) => setList(SALES_FILTER_PARAM.OWNER, ids),
    setSources: (keys) => setList(SALES_FILTER_PARAM.SOURCE, keys),
  };
}
