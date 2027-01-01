import { ChevronRight } from "lucide-react";
import { Link } from "react-router";

import { SCOPE_ALL } from "@/constants/follow-ups/followUps";
import { FOLLOW_UPS_PATH, LEADS_PATH } from "@/constants/routes/crmRoutes";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { goingCold, noNextStep } from "@/utils/follow-ups/followUps";

// The leads that nobody would see in the list of the day: those that go cold, and those without a next step.
// Shows nothing when there are none. leads: those of the chosen person
export function LeadsToCheck({ leads, scope }) {
  const { settings } = useCrmSettings();
  const links = [
    {
      count: goingCold(leads, settings.cold_after_days).length,
      text: `Going cold: nothing logged for ${settings.cold_after_days} days`,
      to: `${FOLLOW_UPS_PATH}?tab=activity&show=cold&owner=${scope}`,
    },
    {
      count: noNextStep(leads).length,
      text: "Open leads without a next step",
      to: `${LEADS_PATH}?followUp=none${scope === SCOPE_ALL ? "" : `&owner=${scope}`}`,
    },
  ].filter((link) => link.count > 0);

  if (links.length === 0) return null;

  return (
    <ul className="divide-y overflow-hidden card-surface lg:flex lg:divide-x lg:divide-y-0">
      {links.map(({ count, text, to }) => (
        <li key={text} className="lg:flex-1">
          <Link
            to={to}
            className="flex min-h-11 items-center gap-3 px-4 py-2.5 transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset sm:px-5"
          >
            <span className="font-semibold tabular-nums">{count}</span>
            <span className="min-w-0 flex-1 text-muted-foreground">{text}</span>
            <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
