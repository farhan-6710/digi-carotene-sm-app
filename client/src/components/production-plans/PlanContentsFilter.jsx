import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { APPROVALS } from "@/constants/production-plans/approvals";
import { countWaiting } from "@/utils/production-plans/productionPlanProgress";

// Whose turn it is, as a row of choices above the contents: first the person looking, then the others.
// A client sees only their own turn, and what the team still does. A choice without contents is left out, and so is the
// whole row when it would not make the list shorter
export function PlanContentsFilter({ contents, access, show, onShowChange }) {
  const counts = countWaiting(contents);
  const isOwn = ({ name }) => access.ownApprovals.includes(name);
  const ownChoices = APPROVALS.filter(isOwn).map(({ id }) => ({
    id,
    label: access.ownApprovals.length > 1 ? `You as ${id}` : "For you",
  }));
  const otherChoices = access.isClient
    ? [
        { id: "changes", label: "Change requested" },
        { id: "team", label: "With our team" },
      ]
    : [...APPROVALS.filter((approval) => !isOwn(approval)), { id: "rejected", label: "Rejected" }];

  const choices = [...ownChoices, ...otherChoices, { id: "ready", label: "Ready to shoot" }]
    .filter(({ id }) => counts[id] > 0 || id === show)
    .map(({ id, label }) => ({ id, label, count: counts[id] }));

  if (show === "all" && choices.every(({ count }) => count === contents.length)) return null;

  return (
    <div className="border-b px-4 py-3 sm:px-5">
      <ViewSwitch
        label="Waiting for"
        items={[{ id: "all", label: "All", count: contents.length }, ...choices]}
        value={show}
        onChange={onShowChange}
      />
    </div>
  );
}
