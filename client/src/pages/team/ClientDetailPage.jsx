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
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { RecordColumns } from "@/components/shared/RecordColumns";
import { CLIENTS_PATH } from "@/constants/routes/clientsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { fetchClient } from "@/services/clients/clientsService";
import { fetchPostsByClientId } from "@/services/posts/postsService";
import { fetchProductionPlansByClientId } from "@/services/production-plans/productionPlansService";
import { fetchDevProjectsByClientId } from "@/services/projects/devProjectsService";
import { fetchOtherProjectsByClientId } from "@/services/projects/otherProjectsService";
import { fetchProjectsByClientId } from "@/services/projects/projectsService";
import { getClientNextStep } from "@/utils/clients/clientNextStep";
import { goBack } from "@/utils/shared/goBack";

const back = { to: CLIENTS_PATH, label: "Back to clients" };

// One client: how they stand, what comes next, their projects, plans and details
export function ClientDetailPage() {
  const { clientId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { can } = usePermissions();
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Fetch the client, and their projects of all three kinds and production plans
  const clientQuery = useQuery({ queryKey: QUERY_KEYS.CLIENT(clientId), queryFn: () => fetchClient(clientId) });
  const projects = useQuery({
    queryKey: QUERY_KEYS.CLIENT_SM_PROJECTS(clientId),
    queryFn: () => fetchProjectsByClientId(clientId),
  });
  const devProjects = useQuery({
    queryKey: QUERY_KEYS.CLIENT_DEV_PROJECTS(clientId),
    queryFn: () => fetchDevProjectsByClientId(clientId),
  });
  const otherProjects = useQuery({
    queryKey: QUERY_KEYS.CLIENT_OTHER_PROJECTS(clientId),
    queryFn: () => fetchOtherProjectsByClientId(clientId),
  });
  const plans = useQuery({
    queryKey: QUERY_KEYS.CLIENT_PRODUCTION_PLANS(clientId),
    queryFn: () => fetchProductionPlansByClientId(clientId),
  });
  const posts = useQuery({ queryKey: QUERY_KEYS.CLIENT_POSTS(clientId), queryFn: () => fetchPostsByClientId(clientId) });
  const client = clientQuery.data;

  // The page shows once everything has loaded. Posts that did not load leave out only their own parts
  const queries = [clientQuery, projects, devProjects, otherProjects, plans];
  const error = queries.find((query) => query.isError)?.error;
  const reload = () => queries.forEach((query) => void query.refetch());

  if (posts.isPending || queries.some((query) => query.isPending)) return <DetailPageSkeleton back={back} hasPicture />;

  if (!client || queries.some((query) => query.isLoadingError)) {
    return (
      <section className="space-y-4">
        <PageHeader heading="Client" back={back} />
        <ErrorBanner message={error?.message ?? "Client not found."} onRetry={reload} />
      </section>
    );
  }

  const nextStep = getClientNextStep({
    client,
    posts: posts.data,
    plans: plans.data,
    hasProjects: [projects, devProjects, otherProjects].some((query) => query.data.length > 0),
    smProject: projects.data.find((project) => project.is_active),
  });
  const openForm = () => setIsFormOpen(true);

  return (
    <PageContent className="space-y-5">
      <ClientHero
        client={client}
        posts={posts.data}
        plans={plans.data}
        nextStep={nextStep}
        back={back}
        onEdit={openForm}
        onDeleted={() => goBack(navigate, location, CLIENTS_PATH)}
      />

      {error ? <ErrorBanner message={error.message} onRetry={reload} /> : null}

      <RecordColumns side={<ClientDetailsCard client={client} canEdit={can("clients.update")} onEdit={openForm} />}>
        <ClientComingUp clientId={client.id} postsQuery={posts} plans={plans.data} />
        <ClientProjectsSection projects={projects.data} devProjects={devProjects.data} otherProjects={otherProjects.data} />
        <ClientProductionPlansSection plans={plans.data} />
        {client.source_lead ? <ClientSalesHistory lead={client.source_lead} /> : null}
      </RecordColumns>

      <AnimatePresence>
        {isFormOpen ? <ClientFormSheet client={client} onClose={() => setIsFormOpen(false)} /> : null}
      </AnimatePresence>
    </PageContent>
  );
}
