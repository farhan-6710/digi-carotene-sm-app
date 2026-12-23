import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useNavigate, useParams } from "react-router";

import { PageContent } from "@/components/layout/PageContent";
import { ContentFormSheet } from "@/components/production-plans/ContentFormSheet";
import { ProductionPlanActions } from "@/components/production-plans/ProductionPlanActions";
import { ProductionPlanContentsList } from "@/components/production-plans/ProductionPlanContentsList";
import { ProductionPlanFormSheet } from "@/components/production-plans/ProductionPlanFormSheet";
import { ProductionPlanSkeleton } from "@/components/production-plans/ProductionPlanSkeleton";
import { ProductionPlanSummaryCard } from "@/components/production-plans/ProductionPlanSummaryCard";
import { ShareLinkButton } from "@/components/share/ShareLinkButton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { PLANS_PATH } from "@/constants/routes/productionPlansRoutes";
import { buildSharedPlanPath } from "@/constants/routes/shareRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { fetchProductionPlan } from "@/services/production-plans/productionPlansService";
import { createPlanShareLink } from "@/services/share/shareService";
import { getTeamPlanAccess } from "@/utils/production-plans/planAccess";
import { goBack } from "@/utils/shared/goBack";
import { canGenerateShareLink } from "@/utils/share/shareAccess";

const back = { to: PLANS_PATH, label: "Back to plans" };

// A production plan: its facts, whose turn it is, and its contents
export function ProductionPlanDetailPage() {
  const { planId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { can } = usePermissions();
  const { teamRole, teamMemberId } = useAuth();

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

  if (planQuery.isPending) return <ProductionPlanSkeleton back={back} />;

  if (!plan) {
    return (
      <section className="space-y-4">
        <PageHeader heading="Production plan" back={back} />
        <ErrorBanner message={error ?? "Production plan not found."} onRetry={reload} />
      </section>
    );
  }

  return (
    <PageContent>
      <PageHeader
        heading={plan.plan_name}
        back={back}
        actions={
          <ProductionPlanActions
            plan={plan}
            onAddContent={() => setOpenForm("content")}
            onEdit={() => setOpenForm("plan")}
            onDeleted={() => goBack(navigate, location, PLANS_PATH)}
          />
        }
      />

      {error ? <ErrorBanner message={error} onRetry={reload} /> : null}

      <ProductionPlanSummaryCard
        plan={plan}
        isTeamView
        shareButton={
          canGenerateShareLink(teamRole, teamMemberId, plan.manager_id) ? (
            <ShareLinkButton
              canShare
              createShareLink={() => createPlanShareLink(plan.id)}
              buildPath={buildSharedPlanPath}
            />
          ) : null
        }
      />
      <ProductionPlanContentsList
        plan={plan}
        contents={plan.contents}
        access={getTeamPlanAccess({ role: teamRole, memberId: teamMemberId }, plan)}
        hasMove={can("posts.create")}
        emptyAction={{ label: "Add content", onClick: () => setOpenForm("content") }}
      />

      {openForm === "plan" ? <ProductionPlanFormSheet plan={plan} onClose={closeForm} /> : null}
      {openForm === "content" ? <ContentFormSheet plan={plan} content={null} onClose={closeForm} /> : null}
    </PageContent>
  );
}
