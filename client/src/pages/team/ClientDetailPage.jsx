import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { useLocation, useNavigate, useParams } from "react-router";

import { ClientAccountCard } from "@/components/clients/ClientAccountCard";
import { ClientComingUp } from "@/components/clients/ClientComingUp";
import { ClientDetailActions } from "@/components/clients/ClientDetailActions";
import { ClientDetailsCard } from "@/components/clients/ClientDetailsCard";
import { ClientFormSheet } from "@/components/clients/ClientFormSheet";
import { ClientNumbers } from "@/components/clients/ClientNumbers";
import { ClientSalesHistory } from "@/components/clients/ClientSalesHistory";
import { PageContent } from "@/components/layout/PageContent";
import { ClientProductionPlansSection } from "@/components/production-plans/ClientProductionPlansSection";
import { ClientProjectsSection } from "@/components/projects/ClientProjectsSection";
import { ContactButtons } from "@/components/shared/ContactButtons";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { PersonAvatar } from "@/components/shared/PersonAvatar";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { CLIENTS_PATH } from "@/constants/routes/clientsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { fetchClient } from "@/services/clients/clientsService";
import { fetchProductionPlansByClientId } from "@/services/production-plans/productionPlansService";
import { fetchDevProjectsByClientId } from "@/services/projects/devProjectsService";
import { fetchOtherProjectsByClientId } from "@/services/projects/otherProjectsService";
import { fetchProjectsByClientId } from "@/services/projects/projectsService";
import { getClientStatus } from "@/utils/clients/clientAccountUtils";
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
  const client = clientQuery.data;

  // The page shows once everything has loaded
  const queries = [clientQuery, projects, devProjects, otherProjects, plans];
  const error = queries.find((query) => query.isError)?.error;
  const reload = () => queries.forEach((query) => void query.refetch());

  if (queries.some((query) => query.isPending)) return <DetailPageSkeleton back={back} hasFacts={false} hasPicture hasNumbers />;

  if (!client || queries.some((query) => query.isLoadingError)) {
    return (
      <section className="space-y-4">
        <PageHeader heading="Client" back={back} />
        <ErrorBanner message={error?.message ?? "Client not found."} onRetry={reload} />
      </section>
    );
  }

  return (
    <PageContent>
      <PageHeader
        picture={<PersonAvatar name={client.client_name} className="size-13 text-base" />}
        heading={client.client_name}
        description={<StatusLabel {...getClientStatus(client)} />}
        back={back}
        oneSmallAction
        actions={
          <ClientDetailActions
            client={client}
            onEdit={() => setIsFormOpen(true)}
            onDeleted={() => goBack(navigate, location, CLIENTS_PATH)}
          />
        }
      />

      {error ? <ErrorBanner message={error.message} onRetry={reload} /> : null}

      <ContactButtons phone={client.mobile_number} email={client.email} website={client.website_name?.trim()} />
      <ClientNumbers client={client} plans={plans.data} />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-6">
          <ClientComingUp clientId={client.id} plans={plans.data} />
          <ClientProjectsSection projects={projects.data} devProjects={devProjects.data} otherProjects={otherProjects.data} />
          <ClientProductionPlansSection plans={plans.data} />
          {client.source_lead ? <ClientSalesHistory lead={client.source_lead} /> : null}
        </div>
        <div className="min-w-0 space-y-6">
          <ClientAccountCard client={client} canEdit={can("clients.update")} onEdit={() => setIsFormOpen(true)} />
          <ClientDetailsCard client={client} />
        </div>
      </div>

      <AnimatePresence>
        {isFormOpen ? <ClientFormSheet client={client} onClose={() => setIsFormOpen(false)} /> : null}
      </AnimatePresence>
    </PageContent>
  );
}
