import { useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";

import { TeamNeedsAttentionRow } from "@/components/dashboard/TeamNeedsAttentionRow";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { NEEDS_ATTENTION_LIMIT, TEAM_DASHBOARD_LIST_MAX_HEIGHT } from "@/constants/dashboard/teamDashboard";
import { TASKS_MANAGEMENT_PATH } from "@/constants/routes/tasksRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { cn } from "@/lib/utils";
import { fetchNeedsAttention } from "@/services/tasks/tasksService";
import { toNeedsAttentionItems } from "@/utils/dashboard/needsAttentionUtils";

// The open tasks and subtasks of the signed-in member, highest priority first
export function TeamNeedsAttention() {
  const { teamMemberId } = useAuth();

  // Fetch the tasks using the tasks API. Again when the page becomes visible: a task may be deleted in another tab
  const tasks = useQuery({
    queryKey: QUERY_KEYS.NEEDS_ATTENTION,
    queryFn: fetchNeedsAttention,
    enabled: Boolean(teamMemberId),
    refetchOnWindowFocus: "always",
  });

  // TanStack Query only notices a hidden page, so also load again when the window gets the focus
  const { refetch } = tasks;
  useEffect(() => {
    if (!teamMemberId) return;
    const loadAgain = () => void refetch({ cancelRefetch: false });
    window.addEventListener("focus", loadAgain);
    return () => window.removeEventListener("focus", loadAgain);
  }, [teamMemberId, refetch]);

  const rows = useMemo(
    () => toNeedsAttentionItems(tasks.data ?? []).slice(0, NEEDS_ATTENTION_LIMIT),
    [tasks.data],
  );

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
      <div className="flex items-center justify-between">
        <div className="text-sm font-semibold text-foreground">Needs Attention</div>
        <Link to={TASKS_MANAGEMENT_PATH} className="text-sm font-medium text-primary hover:underline">
          View tasks <span aria-hidden="true">↗</span>
        </Link>
      </div>

      {tasks.error ? (
        <div className="mt-4">
          <ErrorBanner message={tasks.error.message} onRetry={() => void tasks.refetch()} />
        </div>
      ) : null}

      {tasks.isLoading ? (
        <RowsSkeleton rows={3} />
      ) : tasks.isLoadingError ? null : rows.length === 0 ? (
        <p className="mt-4 py-6 text-center text-sm text-muted-foreground">
          No open tasks or subtasks where you&apos;re assigned or listed as a dependency.
        </p>
      ) : (
        <div className={cn("mt-4 space-y-3 overflow-y-auto pr-1", TEAM_DASHBOARD_LIST_MAX_HEIGHT)}>
          {rows.map((row) => (
            <TeamNeedsAttentionRow key={`${row.kind}-${row.id}`} row={row} />
          ))}
        </div>
      )}
    </div>
  );
}
