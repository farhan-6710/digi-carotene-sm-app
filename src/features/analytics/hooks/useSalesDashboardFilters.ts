import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router";

import { SALES_FILTER_PARAM } from "@/features/analytics/constants/salesDashboard";
import type { SalesFilters } from "@/features/analytics/types/types";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { usePermissions } from "@/shared/hooks/usePermissions";

function readList(params: URLSearchParams, key: string): string[] {
  return (params.get(key) ?? "").split(",").filter(Boolean);
}

/** Owner + Source filters in the URL. Sales Executives are always pinned to their own numbers. */
export function useSalesDashboardFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { teamMemberId } = useAuth();
  const canViewTeam = usePermissions().canCrm("viewTeamSalesNumbers");

  const filters = useMemo<SalesFilters>(
    () => ({
      ownerIds: canViewTeam
        ? readList(searchParams, SALES_FILTER_PARAM.OWNER)
        : [teamMemberId ?? "none"],
      sources: readList(searchParams, SALES_FILTER_PARAM.SOURCE),
    }),
    [canViewTeam, searchParams, teamMemberId],
  );

  const setList = useCallback(
    (key: string, values: string[]) => {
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
    setOwnerIds: (ids: string[]) => setList(SALES_FILTER_PARAM.OWNER, ids),
    setSources: (keys: string[]) => setList(SALES_FILTER_PARAM.SOURCE, keys),
  };
}
