import { useMemo, useState } from "react";

import { getPeriodRange } from "@/utils/shared/periodUtils";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import {
  formatAssignmentPeriod,
  getAssignmentKindMeta,
  getAssignmentProjectName,
} from "@/utils/team/teamMemberAssignmentUtils";

// Every project a team member worked on, with the dates
export function TeamMemberProjectHistorySection({ assignments }) {
  const [month, setMonth] = useState(() => ({
    mode: "month",
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1,
  }));

  const filteredAssignments = useMemo(() => {
    const { from, to } = getPeriodRange(month);

    return assignments.filter((assignment) => {
      const startedAt = new Date(assignment.started_at);
      const endedAt = assignment.ended_at ? new Date(assignment.ended_at) : null;

      return (
        startedAt <= to &&
        (endedAt === null || endedAt >= from)
      );
    });
  }, [assignments, month]);

  return (
    <div className="rounded-2xl border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-6 py-5">
        <div>
          <div className="text-sm font-semibold">Project history</div>
          <p className="mt-1 text-xs text-muted-foreground">
            All projects this person has worked on, including current assignments.
          </p>
        </div>
        <PeriodPicker label="Month" value={month} onChange={setMonth} presets={[]} hasDates={false} />
      </div>

      {filteredAssignments.length === 0 ? (
        <div className="px-6 py-10 text-center text-sm text-muted-foreground">
          No project assignments for the selected month.
        </div>
      ) : (
        <div className="divide-y divide-border">
          {filteredAssignments.map((assignment) => (
            <div
              key={`${assignment.project_kind}-${assignment.id}`}
              className="flex flex-wrap items-center justify-between gap-3 px-6 py-4"
            >
              <div>
                <span className="text-sm font-medium text-foreground">
                  {getAssignmentProjectName(assignment)}
                </span>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {getAssignmentKindMeta(assignment)}
                </p>
              </div>
              <div className="text-xs text-muted-foreground">
                {formatAssignmentPeriod(
                  assignment.started_at,
                  assignment.ended_at,
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
