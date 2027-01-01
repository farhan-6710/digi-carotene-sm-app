import { useQuery } from "@tanstack/react-query";
import { Camera } from "lucide-react";

import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { NextShootRow } from "@/components/dashboard/NextShootRow";
import { CardLink } from "@/components/shared/CardLink";
import { NEXT_SHOOTS_DAYS } from "@/constants/dashboard/dashboard";
import { SHOOTS_PATH } from "@/constants/routes/shootsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePermission } from "@/hooks/shared/usePermission";
import { fetchTodaysPlans } from "@/services/dashboard/dashboardService";
import { getNextShoots } from "@/utils/dashboard/nextShoots";

// The shoots of the next days, and if their content is ready
export function NextShoots() {
  const canOpenShoots = usePermission().can("shoots.read");

  // Fetch the production plans, the same ones as for "Needs attention"
  const plans = useQuery({ queryKey: QUERY_KEYS.TODAYS_PLANS, queryFn: fetchTodaysPlans });

  return (
    <DashboardCard
      icon={Camera}
      title="Next shoots"
      link={canOpenShoots ? <CardLink to={SHOOTS_PATH}>All shoots</CardLink> : null}
      parts={[{ name: "production plans", query: plans }]}
      rows={getNextShoots(plans.data ?? [])}
      renderRow={(plan) => <NextShootRow key={plan.id} plan={plan} />}
      emptyPicture="no-shoots"
      empty={`No shoot in the next ${NEXT_SHOOTS_DAYS} days.`}
    />
  );
}
