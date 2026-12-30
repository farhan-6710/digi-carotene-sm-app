import { EmptyCell } from "@/components/shared/EmptyCell";
import { APPROVALS } from "@/constants/production-plans/approvals";
import { waitsForPerson } from "@/utils/production-plans/planContentStatus";
import { countWaiting } from "@/utils/production-plans/productionPlanProgress";

// Who has to act on a plan, with the number of contents: first the person looking, then the others
export function ProductionPlanWaitsFor({ contents, access }) {
  const counts = countWaiting(contents);
  const ownCount = contents.filter((content) => waitsForPerson(content, access)).length;
  // A name and its number stay on one line: \u00a0 is a space that does not break
  const others = [
    ...APPROVALS.filter(({ id, name }) => counts[id] > 0 && !access.ownApprovals.includes(name)).map(
      ({ id, label }) => `${label.replace(" ", "\u00a0")}:\u00a0${counts[id]}`,
    ),
    counts.rejected > 0 && `Rejected:\u00a0${counts.rejected}`,
  ].filter(Boolean);

  if (!ownCount && !others.length) return <EmptyCell />;
  return (
    <>
      {ownCount > 0 ? <p className="font-semibold text-attention-text">You: {ownCount}</p> : null}
      {others.length > 0 ? <p className="text-xs text-muted-foreground">{others.join(" · ")}</p> : null}
    </>
  );
}
