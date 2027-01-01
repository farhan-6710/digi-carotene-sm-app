import { format } from "date-fns";
import { Link } from "react-router";

import { Progress } from "@/components/ui/progress";
import { buildProductionPlanDetailPath } from "@/constants/routes/productionPlansRoutes";
import { cn } from "@/lib/utils";
import { isReadyToShoot } from "@/utils/dashboard/waitingPlans";
import { daysAwayText } from "@/utils/production-plans/shootDay";
import { parseIsoDay } from "@/utils/shared/isoDay";

// One shoot: its day as a small calendar page, the plan and the client, and how much of its content is approved:
// green when all of it is, amber when somebody still has to say yes
export function NextShootRow({ plan }) {
  const date = parseIsoDay(plan.shoot_date);
  const ready = plan.contents.filter(isReadyToShoot).length;
  const isReady = ready === plan.contents.length;

  return (
    <li className="flex items-center gap-3 py-2.5">
      <span className="flex size-10 shrink-0 flex-col items-center justify-center gap-0.5 rounded-md bg-info/10 text-info">
        <span className="text-xs leading-none">{format(date, "MMM")}</span>
        <span className="leading-none font-semibold">{format(date, "d")}</span>
      </span>
      <div className="min-w-0 flex-1 wrap-anywhere">
        <Link to={buildProductionPlanDetailPath(plan.id)} className="line-clamp-2 font-semibold hover:underline">
          {plan.plan_name}
        </Link>
        <p className="text-xs text-muted-foreground first-letter:uppercase">
          {[daysAwayText(plan.shoot_date), plan.client_name].filter(Boolean).join(" · ")}
        </p>
      </div>
      {plan.contents.length > 0 ? (
        <div className="w-24 shrink-0 space-y-1.5 text-right text-xs">
          <p className={cn("font-semibold", isReady ? "text-success" : "text-warning")}>
            {ready} of {plan.contents.length} approved
          </p>
          <Progress
            value={(ready / plan.contents.length) * 100}
            className={cn("h-1", isReady ? "*:bg-success" : "*:bg-warning")}
            aria-hidden="true"
          />
        </div>
      ) : (
        <p className="w-24 shrink-0 text-right text-xs text-muted-foreground">Nothing left to shoot</p>
      )}
    </li>
  );
}
