import { Camera, CircleX, Hourglass } from "lucide-react";

import { StatsCards } from "@/components/shared/StatsCards";
import { APPROVALS, CONTENTS_SHOW_PARAM } from "@/constants/production-plans/approvals";
import { isAllApproved, isOpenContent } from "@/utils/production-plans/contentStatus";
import { countWaiting } from "@/utils/production-plans/planProgress";

// Whose turn it is: how many contents wait for each approval, how many are rejected and how many can be shot.
// A card shows its contents in the list below, a second click shows all again
export function PlanWaitingCards({ contents, access, show }) {
  const counts = countWaiting(contents);
  const hasSeveralRoles = access.ownApprovals.length > 1;
  const open = contents.filter(isOpenContent);
  if (!open.length) return null;

  // The approvals of the person looking come first
  const isOwnApproval = ({ name }) => access.ownApprovals.includes(name);
  const approvals = [...APPROVALS.filter(isOwnApproval), ...APPROVALS.filter((item) => !isOwnApproval(item))];

  const approvalCards = approvals.map(({ id, name, label }) => {
    const isOwn = access.ownApprovals.includes(name);
    const ownLabel = hasSeveralRoles ? `You as ${id}` : "Waiting for you";
    const approved = open.filter((content) => content[name] === "approved").length;
    return {
      id,
      icon: Hourglass,
      // Short enough for one line in a narrow card, so that all numbers stand at the same height
      label: isOwn ? ownLabel : label,
      value: <span className={isOwn && counts[id] > 0 ? "text-attention-text" : undefined}>{counts[id]}</span>,
      description: `waiting, ${approved} of ${open.length} approved`,
    };
  });

  const cards = [
    ...approvalCards,
    { id: "rejected", icon: CircleX, label: "Rejected", value: counts.rejected, description: "To change, then approve" },
    {
      id: "ready",
      icon: Camera,
      label: "Ready to shoot",
      value: counts.ready,
      description: open.every(isAllApproved) ? "Everything is approved" : `of ${open.length} not shot yet`,
    },
  ];

  return (
    <StatsCards
      cards={cards.map((card) => ({
        ...card,
        href: show === card.id ? { search: "" } : { search: `?${CONTENTS_SHOW_PARAM}=${card.id}` },
        isActive: show === card.id,
      }))}
    />
  );
}
