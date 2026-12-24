import { Camera, CircleX, Hourglass, MessageSquareWarning, UsersRound } from "lucide-react";

import { StatsCards } from "@/components/shared/StatsCards";
import { APPROVALS, CONTENTS_SHOW_PARAM, CONTENTS_SHOW_VALUES } from "@/constants/production-plans/approvals";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { isAllApproved, isOpenContent } from "@/utils/production-plans/contentStatus";
import { countWaiting } from "@/utils/production-plans/planProgress";

// Whose turn it is: how many contents wait for each approval, how many are rejected and how many can be shot.
// A client sees only their own approval, and one card for all that the team still does.
// A card shows its contents in the list below, a second click shows all again
export function PlanWaitingCards({ contents, access }) {
  const [show] = useUrlParam(CONTENTS_SHOW_PARAM, "all", CONTENTS_SHOW_VALUES);
  const counts = countWaiting(contents);
  const hasSeveralRoles = access.ownApprovals.length > 1;
  const open = contents.filter(isOpenContent);
  if (!open.length) return null;

  // The approvals of the person looking come first
  const isOwnApproval = ({ name }) => access.ownApprovals.includes(name);
  const otherApprovals = access.isClient ? [] : APPROVALS.filter((item) => !isOwnApproval(item));
  const approvals = [...APPROVALS.filter(isOwnApproval), ...otherApprovals];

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

  const changeCards = access.isClient
    ? [
        { id: "changes", icon: MessageSquareWarning, label: "Change asked", value: counts.changes, description: "by you, we work on it" },
        { id: "team", icon: UsersRound, label: "With our team", value: counts.team, description: "you approved, we finish it" },
      ]
    : [{ id: "rejected", icon: CircleX, label: "Rejected", value: counts.rejected, description: "To change, then approve" }];

  const cards = [
    ...approvalCards,
    ...changeCards,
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
