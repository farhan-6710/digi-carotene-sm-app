import { useState } from "react";
import { Link } from "react-router";

import { FadeIn } from "@/components/shared/FadeIn";
import { PagedList } from "@/components/shared/PagedList";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { SectionCard } from "@/components/shared/SectionCard";
import { TabFadeIn } from "@/components/shared/TabFadeIn";
import { getPeriodRange } from "@/utils/shared/periodUtils";
import { toProjectRows } from "@/utils/team/teamMemberAssignmentUtils";

const PAGE_SIZE = 5;

// The projects a team member worked on in one month, also those that have ended.
// Someone who was on no project team does not have it
export function TeamMemberProjectHistory({ assignments }) {
  const [month, setMonth] = useState(() => ({
    mode: "month",
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1,
  }));
  if (assignments.length === 0) return null;

  const { from, to } = getPeriodRange(month);

  const rows = toProjectRows({
    managedProjects: [],
    assignments: assignments.filter(
      ({ started_at, ended_at }) => new Date(started_at) <= to && (ended_at === null || new Date(ended_at) >= from),
    ),
  });

  return (
    <FadeIn>
      <SectionCard
        title="Project history"
        aside={<PeriodPicker label="Month" value={month} onChange={setMonth} presets={[]} hasDates={false} />}
      >
        <TabFadeIn tab={`${month.year}-${month.month}`}>
          {rows.length === 0 ? (
            <p className="text-muted-foreground">They were on no project team in this month.</p>
          ) : (
            <PagedList
              rows={rows}
              pageSize={PAGE_SIZE}
              resetKey={`${month.year}-${month.month}`}
              renderRow={(row) => (
                <li key={row.key} className="py-2.5">
                  <Link to={row.to} className="font-medium wrap-anywhere hover:text-primary hover:underline">
                    {row.name}
                  </Link>
                  <p className="text-xs wrap-anywhere text-muted-foreground">{row.detail}</p>
                </li>
              )}
            />
          )}
        </TabFadeIn>
      </SectionCard>
    </FadeIn>
  );
}
