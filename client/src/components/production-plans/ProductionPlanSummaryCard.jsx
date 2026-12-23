import { Link } from "react-router";

import { buildClientDetailPath } from "@/constants/routes/clientsRoutes";
import { formatPlanDeliverables } from "@/utils/production-plans/productionPlanFormUtils";
import { daysAwayText, formatShootDay } from "@/utils/production-plans/shootDay";

// The facts at the top of a production plan, for the team, the client and a guest: when the shoot is, how much is
// planned and who is on it. isTeamView: the client opens their page. shareButton: for those who may share the plan
export function ProductionPlanSummaryCard({ plan, isTeamView = false, shareButton }) {
  const clientName = plan.clients?.client_name ?? "—";
  const facts = [
    { label: "Shoot", value: plan.shoot_date ? formatShootDay(plan.shoot_date) : "—" },
    { label: "Planned", value: formatPlanDeliverables(plan) || "—" },
    { label: "Manager", value: plan.manager?.member_name ?? "—" },
    { label: "Shoot incharge", value: plan.shoot_incharge?.member_name ?? "—" },
    {
      label: "Client",
      value:
        isTeamView && plan.client_id ? (
          <Link to={buildClientDetailPath(plan.client_id)} className="text-primary hover:underline">
            {clientName}
          </Link>
        ) : (
          clientName
        ),
    },
    shareButton && { label: "Link for a guest", value: shareButton },
  ].filter(Boolean);

  return (
    <section className="rounded-xl border bg-card">
      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 px-4 py-4 sm:grid-cols-3 sm:px-5 xl:flex xl:flex-wrap xl:justify-between">
        {facts.map(({ label, value }) => (
          <div key={label} className="min-w-0">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-1 wrap-anywhere">{value}</dd>
            {label === "Shoot" && plan.shoot_date ? (
              <dd className="text-xs text-muted-foreground">{daysAwayText(plan.shoot_date)}</dd>
            ) : null}
          </div>
        ))}
      </dl>
      {plan.plan_description?.trim() ? (
        <p className="border-t px-4 py-3.5 whitespace-pre-wrap text-muted-foreground sm:px-5">{plan.plan_description}</p>
      ) : null}
    </section>
  );
}
