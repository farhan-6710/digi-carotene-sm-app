import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { useLocation, useNavigate, useParams } from "react-router";

import { ClientComingUp } from "@/components/clients/ClientComingUp";
import { ClientDetailsCard } from "@/components/clients/ClientDetailsCard";
import { ClientFormSheet } from "@/components/clients/ClientFormSheet";
import { ClientHero } from "@/components/clients/ClientHero";
import { ClientSalesHistory } from "@/components/clients/ClientSalesHistory";
import { PageContent } from "@/components/layout/PageContent";
import { ClientProductionPlansSection } from "@/components/production-plans/ClientProductionPlansSection";
import { ClientProjectsSection } from "@/components/projects/ClientProjectsSection";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { DetailPageProblem } from "@/components/shared/DetailPageProblem";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { DetailColumns } from "@/components/shared/DetailColumns";
import { CLIENTS_PATH } from "@/constants/routes/clientsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useClientWork } from "@/hooks/clients/useClientWork";
import { usePermission } from "@/hooks/shared/usePermission";
import { fetchClient } from "@/services/clients/clientsService";
import { getClientNextStep } from "@/utils/clients/clientNextStep";
import { goBack } from "@/utils/shared/goBack";

const back = { to: CLIENTS_PATH, label: "Back to clients" };

// One client: how they stand, what comes next, their projects, plans and details
export function ClientDetailPage() {
  const { clientId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { can, getScope } = usePermission();
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Fetch the client, and what this person may see of their projects, production plans and posts
  const clientQuery = useQuery({ queryKey: QUERY_KEYS.CLIENT(clientId), queryFn: () => fetchClient(clientId) });
  const { projects, devProjects, otherProjects, plans, posts } = useClientWork(clientId);
  const client = clientQuery.data;

  // The page shows once everything has loaded. Posts that did not load leave out only their own parts
  const queries = [clientQuery, projects, devProjects, otherProjects, plans];
  const error = queries.find((query) => query.isError)?.error;
  const reload = () => queries.forEach((query) => query.isError && void query.refetch());

  if (clientQuery.isPending || posts.isLoading || queries.some((query) => query.isLoading)) {
    return <DetailPageSkeleton back={back} hasPicture />;
  }

  if (!client || queries.some((query) => query.isLoadingError)) {
    return (
      <PageContent>
        <PageHeader heading="Client" back={back} />
        <DetailPageProblem error={error} name="client" onRetry={reload} />
      </PageContent>
    );
  }

  const shownPosts = can("posts.read") ? posts.data : null;
  const shownPlans = plans.data ?? [];
  const nextStep = getClientNextStep({
    client,
    posts: shownPosts,
    plans: shownPlans,
    // Who can't see every project is not asked to add the first one
    hasProjects: getScope("projects.read") !== "all" || [projects, devProjects, otherProjects].some((query) => query.data.length > 0),
    smProject: projects.data?.find((project) => project.is_active),
  });
  const openForm = () => setIsFormOpen(true);

  return (
    <PageContent className="space-y-5">
      <ClientHero
        client={client}
        posts={shownPosts}
        plans={shownPlans}
        nextStep={nextStep}
        back={back}
        onEdit={openForm}
        onDeleted={() => goBack(navigate, location, CLIENTS_PATH)}
      />

      {error ? <ErrorBanner message={error.message} onRetry={reload} /> : null}

      <DetailColumns side={<ClientDetailsCard client={client} canEdit={can("clients.update", client)} onEdit={openForm} />}>
        <ClientComingUp clientId={client.id} postsQuery={posts} plans={shownPlans} />
        {can("projects.read") ? (
          <ClientProjectsSection projects={projects.data} devProjects={devProjects.data} otherProjects={otherProjects.data} />
        ) : null}
        {can("productionPlans.read") ? <ClientProductionPlansSection plans={plans.data} /> : null}
        {client.source_lead && can("leads.read") ? <ClientSalesHistory lead={client.source_lead} /> : null}
      </DetailColumns>

      <AnimatePresence>
        {isFormOpen ? <ClientFormSheet client={client} onClose={() => setIsFormOpen(false)} /> : null}
      </AnimatePresence>
    </PageContent>
  );
}
