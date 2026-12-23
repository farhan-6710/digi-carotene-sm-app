import { useState } from "react";
import { Link } from "react-router";

import { FadeIn } from "@/components/shared/FadeIn";
import { PagedList } from "@/components/shared/PagedList";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { TabFadeIn } from "@/components/shared/TabFadeIn";
import { getPeriodRange } from "@/utils/shared/periodUtils";
import { toProjectRows } from "@/utils/team/teamMemberAssignmentUtils";

// The projects a team member worked on in one month, also those that have ended
export function TeamMemberProjectHistory({ assignments }) {
  const [month, setMonth] = useState(() => ({
    mode: "month",
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1,
  }));
  const { from, to } = getPeriodRange(month);

  const rows = toProjectRows({
    managedProjects: [],
    assignments: assignments.filter(
      ({ started_at, ended_at }) => new Date(started_at) <= to && (ended_at === null || new Date(ended_at) >= from),
    ),
  });

  return (
    <FadeIn as="section" className="raised-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-4 sm:px-5">
        <h2 className="section-title">Project history</h2>
        <PeriodPicker label="Month" value={month} onChange={setMonth} presets={[]} hasDates={false} />
      </div>

      <TabFadeIn tab={`${month.year}-${month.month}`}>
        {rows.length === 0 ? (
          <p className="px-4 py-6 text-muted-foreground sm:px-5">They were on no project team in this month.</p>
        ) : (
          <PagedList
            rows={rows}
            resetKey={`${month.year}-${month.month}`}
            renderRow={(row) => (
              <li key={row.key} className="px-4 py-3 sm:px-5">
                <Link to={row.to} className="font-medium wrap-anywhere hover:text-primary hover:underline">
                  {row.name}
                </Link>
                <p className="text-xs wrap-anywhere text-muted-foreground">{row.detail}</p>
              </li>
            )}
          />
        )}
      </TabFadeIn>
    </FadeIn>
  );
}
