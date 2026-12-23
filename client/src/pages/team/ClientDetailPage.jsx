import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useNavigate, useParams } from "react-router";

import { ClientAccountCard } from "@/components/clients/ClientAccountCard";
import { ClientDetailActions } from "@/components/clients/ClientDetailActions";
import { ClientFormDialog } from "@/components/clients/ClientFormDialog";
import { ClientHistorySheet } from "@/components/clients/ClientHistorySheet";
import { ClientProfileCard } from "@/components/clients/ClientProfileCard";
import { ClientSalesHistoryPanel } from "@/components/clients/ClientSalesHistoryPanel";
import { PageContent } from "@/components/layout/PageContent";
import { ClientProductionPlansSection } from "@/components/production-plans/ClientProductionPlansSection";
import { ClientProjectsSection } from "@/components/projects/ClientProjectsSection";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { CLIENTS_MANAGEMENT_PATH } from "@/constants/routes/clientsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { fetchClient } from "@/services/clients/clientsService";
import { fetchProductionPlansByClientId } from "@/services/production-plans/productionPlansService";
import { fetchDevProjectsByClientId } from "@/services/projects/devProjectsService";
import { fetchOtherProjectsByClientId } from "@/services/projects/otherProjectsService";
import { fetchProjectsByClientId } from "@/services/projects/projectsService";
import { goBack } from "@/utils/shared/goBack";

const back = { to: CLIENTS_MANAGEMENT_PATH, label: "Back to clients" };

// One client: profile, account, sales history, projects and production plans
export function ClientDetailPage() {
  const { clientId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { can } = usePermissions();
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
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

  if (queries.some((query) => query.isPending)) return <DetailPageSkeleton back={back} />;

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
        heading={client.client_name}
        back={back}
        actions={
          <ClientDetailActions
            client={client}
            canEdit={can("clients.update")}
            onEdit={() => setIsFormOpen(true)}
            onOpenHistory={() => setIsHistoryOpen(true)}
          />
        }
      />

      {error ? <ErrorBanner message={error.message} onRetry={reload} /> : null}

      <div className="grid gap-6 xl:grid-cols-2">
        <ClientProfileCard client={client} />
        <ClientAccountCard client={client} />
      </div>

      {client.source_lead ? <ClientSalesHistoryPanel lead={client.source_lead} /> : null}

      <ClientProjectsSection
        projects={projects.data}
        devProjects={devProjects.data}
        otherProjects={otherProjects.data}
      />

      <ClientProductionPlansSection plans={plans.data} />

      {can("clients.update") ? (
        <ClientFormDialog
          client={client}
          open={isFormOpen}
          onOpenChange={setIsFormOpen}
          onDeleted={() => goBack(navigate, location, CLIENTS_MANAGEMENT_PATH)}
        />
      ) : null}
      <ClientHistorySheet clientId={client.id} open={isHistoryOpen} onOpenChange={setIsHistoryOpen} />
    </PageContent>
  );
}
