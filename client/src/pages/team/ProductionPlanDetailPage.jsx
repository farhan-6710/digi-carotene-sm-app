import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { useLocation, useNavigate, useParams } from "react-router";

import { ClientNameLink } from "@/components/clients/ClientNameLink";
import { PageContent } from "@/components/layout/PageContent";
import { PlanContentFormSheet } from "@/components/production-plans/PlanContentFormSheet";
import { ProductionPlanDetail } from "@/components/production-plans/ProductionPlanDetail";
import { ProductionPlanActions } from "@/components/production-plans/ProductionPlanActions";
import { ProductionPlanFormSheet } from "@/components/production-plans/ProductionPlanFormSheet";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ShareLinkButton } from "@/components/share/ShareLinkButton";
import { DetailPageProblem } from "@/components/shared/DetailPageProblem";
import { PageHeader } from "@/components/shared/PageHeader";
import { PLANS_PATH } from "@/constants/routes/productionPlansRoutes";
import { buildSharedPlanPath } from "@/constants/routes/shareRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePlanPerson } from "@/hooks/production-plans/usePlanPerson";
import { usePermission } from "@/hooks/shared/usePermission";
import { fetchProductionPlan } from "@/services/production-plans/productionPlansService";
import { createPlanShareLink } from "@/services/share/shareService";
import { getTeamPlanAccess } from "@/utils/production-plans/productionPlanAccess";
import { goBack } from "@/utils/shared/goBack";
import { canCreateShareLink } from "@/utils/share/shareAccess";

const back = { to: PLANS_PATH, label: "Back to plans" };

// A production plan for the team: when the shoot is, what still needs an approval and from whom, and its contents
export function ProductionPlanDetailPage() {
  const { planId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { teamMemberId } = useAuth();
  const { isAdmin } = usePermission();
  const person = usePlanPerson();

  // The open form: "plan", "content" (a new one) or null
  const [openForm, setOpenForm] = useState(null);
  const closeForm = () => setOpenForm(null);

  // Fetch the plan with its contents
  const planQuery = useQuery({
    queryKey: QUERY_KEYS.PRODUCTION_PLAN(planId),
    queryFn: () => fetchProductionPlan(planId),
  });
  const plan = planQuery.data;
  const error = planQuery.error?.message;
  const reload = () => void planQuery.refetch();

  if (planQuery.isPending) return <DetailPageSkeleton back={back} hasPicture />;

  if (!plan) {
    return (
      <PageContent>
        <PageHeader heading="Production plan" back={back} />
        <DetailPageProblem error={planQuery.error} name="production plan" onRetry={reload} />
      </PageContent>
    );
  }

  const access = getTeamPlanAccess(person, plan);

  return (
    <PageContent className="space-y-5">
      <ProductionPlanDetail
        plan={plan}
        contents={plan.contents}
        access={access}
        back={back}
        error={error}
        onRetry={reload}
        eyebrow={<ClientNameLink clientId={plan.client_id} name={plan.clients?.client_name} />}
        onAddContent={access.canEditContents ? () => setOpenForm("content") : undefined}
        actions={
          <ProductionPlanActions
            plan={plan}
            shareButton={
              <ShareLinkButton
                canShare={canCreateShareLink(isAdmin, teamMemberId, plan.manager_id)}
                createShareLink={() => createPlanShareLink(plan.id)}
                buildPath={buildSharedPlanPath}
              />
            }
            onEdit={() => setOpenForm("plan")}
            onDeleted={() => goBack(navigate, location, PLANS_PATH)}
          />
        }
      />

      <AnimatePresence>
        {openForm === "plan" ? <ProductionPlanFormSheet key="plan" plan={plan} onClose={closeForm} /> : null}
        {openForm === "content" ? <PlanContentFormSheet key="content" plan={plan} content={null} onClose={closeForm} /> : null}
      </AnimatePresence>
    </PageContent>
  );
}
