import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router";

import { SALES_FILTER_PARAM } from "@/features/crm/constants/salesDashboard";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { usePermissions } from "@/shared/hooks/usePermissions";

function readList(params, key) {
  return (params.get(key) ?? "").split(",").filter(Boolean);
}

/** Owner + Source filters in the URL. Sales Executives are always pinned to their own numbers. */
export function useSalesDashboardFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { teamMemberId } = useAuth();
  const canViewTeam = usePermissions().canCrm("viewTeamSalesNumbers");

  const filters = useMemo(
    () => ({
      ownerIds: canViewTeam
        ? readList(searchParams, SALES_FILTER_PARAM.OWNER)
        : [teamMemberId ?? "none"],
      sources: readList(searchParams, SALES_FILTER_PARAM.SOURCE),
    }),
    [canViewTeam, searchParams, teamMemberId],
  );

  const setList = useCallback(
    (key, values) => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          if (values.length) next.set(key, values.join(","));
          else next.delete(key);
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  return {
    filters,
    canViewTeam,
    setOwnerIds: (ids) => setList(SALES_FILTER_PARAM.OWNER, ids),
    setSources: (keys) => setList(SALES_FILTER_PARAM.SOURCE, keys),
  };
}
